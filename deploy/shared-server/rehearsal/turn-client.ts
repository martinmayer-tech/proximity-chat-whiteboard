import { createHash, createHmac, randomBytes } from "node:crypto";
import dgram from "node:dgram";
import net from "node:net";

// A minimal TURN client (RFC 8656) for the check of refused peers (ADR-0104). It sends Allocate and CreatePermission only.

const MAGIC = 0x2112a442;
const ATTR = {
  USERNAME: 0x0006,
  MESSAGE_INTEGRITY: 0x0008,
  ERROR_CODE: 0x0009,
  XOR_PEER_ADDRESS: 0x0012,
  REALM: 0x0014,
  NONCE: 0x0015,
  REQUESTED_TRANSPORT: 0x0019,
} as const;
const ALLOCATE = 0x0003;
const CREATE_PERMISSION = 0x0008;
const REPLY_WAIT_MS = 10_000;
const RESEND_MS = 500;

type Attr = [type: number, value: Buffer];

/** A decoded reply. `error` holds the TURN error code, or `undefined` on success. */
export interface Reply {
  txid: Buffer;
  attrs: Map<number, Buffer>;
  error: number | undefined;
}

interface Transport {
  request(message: Buffer, txid: Buffer): Promise<Reply>;
  close(): void;
}

function attrBytes([type, value]: Attr): Buffer {
  const out = Buffer.alloc(4 + value.length + ((4 - (value.length % 4)) % 4));
  out.writeUInt16BE(type, 0);
  out.writeUInt16BE(value.length, 2);
  value.copy(out, 4);
  return out;
}

function header(method: number, length: number, txid: Buffer): Buffer {
  const out = Buffer.alloc(20);
  out.writeUInt16BE(method, 0);
  out.writeUInt16BE(length, 2);
  out.writeUInt32BE(MAGIC, 4);
  txid.copy(out, 8);
  return out;
}

/** Encodes a request. With a key, it ends with MESSAGE-INTEGRITY over the header and attributes. */
export function encode(method: number, txid: Buffer, attrs: Attr[], key?: Buffer): Buffer {
  const body = Buffer.concat(attrs.map(attrBytes));
  if (!key) return Buffer.concat([header(method, body.length, txid), body]);
  const head = header(method, body.length + 24, txid);
  const mac = createHmac("sha1", key).update(Buffer.concat([head, body])).digest();
  return Buffer.concat([head, body, attrBytes([ATTR.MESSAGE_INTEGRITY, mac])]);
}

/** Decodes one whole STUN message. */
export function decode(message: Buffer): Reply {
  const length = message.readUInt16BE(2);
  const attrs = new Map<number, Buffer>();
  for (let at = 20; at + 4 <= 20 + length; ) {
    const type = message.readUInt16BE(at);
    const size = message.readUInt16BE(at + 2);
    attrs.set(type, message.subarray(at + 4, at + 4 + size));
    at += 4 + size + ((4 - (size % 4)) % 4);
  }
  const code = attrs.get(ATTR.ERROR_CODE);
  return { txid: message.subarray(8, 20), attrs, error: code ? (code.readUInt8(2) & 0x7) * 100 + code.readUInt8(3) : undefined };
}

/** XOR-PEER-ADDRESS for an IPv4 address. */
export function xorPeer(ip: string, port = 0): Buffer {
  const address = Buffer.from(ip.split(".").map(Number)).readUInt32BE(0);
  const out = Buffer.alloc(8);
  out[1] = 0x01;
  out.writeUInt16BE(port ^ (MAGIC >>> 16), 2);
  out.writeUInt32BE((address ^ MAGIC) >>> 0, 4);
  return out;
}

function waitFor(waiting: Map<string, (reply: Reply) => void>, txid: Buffer, send: () => void, resend: boolean): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const id = txid.toString("hex");
    const again = resend ? setInterval(send, RESEND_MS) : undefined;
    const fail = setTimeout(() => {
      clearInterval(again);
      waiting.delete(id);
      reject(new Error("the relay sent no reply"));
    }, REPLY_WAIT_MS);
    waiting.set(id, (reply) => {
      clearInterval(again);
      clearTimeout(fail);
      waiting.delete(id);
      resolve(reply);
    });
    send();
  });
}

/** TURN over UDP, with resends until a reply comes. */
export function udpTransport(host: string, port: number): Transport {
  const socket = dgram.createSocket("udp4");
  const waiting = new Map<string, (reply: Reply) => void>();
  socket.on("message", (message) => {
    const reply = decode(message);
    waiting.get(reply.txid.toString("hex"))?.(reply);
  });
  return {
    request: (message, txid) => waitFor(waiting, txid, () => socket.send(message, port, host), true),
    close: () => socket.close(),
  };
}

/** TURN over TCP. STUN messages carry their own length, so the stream needs no other framing. */
export async function tcpTransport(host: string, port: number): Promise<Transport> {
  const socket = net.connect(port, host);
  await new Promise<void>((resolve, reject) => socket.once("connect", resolve).once("error", reject));
  const waiting = new Map<string, (reply: Reply) => void>();
  let pending = Buffer.alloc(0);
  socket.on("data", (chunk: Buffer) => {
    pending = Buffer.concat([pending, chunk]);
    while (pending.length >= 20 && pending.length >= 20 + pending.readUInt16BE(2)) {
      const size = 20 + pending.readUInt16BE(2);
      const reply = decode(pending.subarray(0, size));
      pending = pending.subarray(size);
      waiting.get(reply.txid.toString("hex"))?.(reply);
    }
  });
  return {
    request: (message, txid) => waitFor(waiting, txid, () => socket.write(message), false),
    close: () => socket.destroy(),
  };
}

/** Short-lived credentials in the shape that LiveKit gives to browsers. */
export function restCredential(secret: string, user: string, ttlSeconds = 600): { username: string; password: string } {
  const username = `${Math.floor(Date.now() / 1000) + ttlSeconds}:${user}`;
  return { username, password: createHmac("sha1", secret).update(username).digest("base64") };
}

/** One TURN client. It answers the first 401 with long-term credentials and signs every later request. */
export class TurnSession {
  private realm: Buffer | undefined;
  private nonce: Buffer | undefined;
  private key: Buffer | undefined;

  constructor(
    private readonly transport: Transport,
    private readonly username: string,
    private readonly password: string,
  ) {}

  private attempt(method: number, attrs: Attr[]): Promise<Reply> {
    const txid = randomBytes(12);
    const auth: Attr[] =
      this.key && this.realm && this.nonce
        ? [
            [ATTR.USERNAME, Buffer.from(this.username)],
            [ATTR.REALM, this.realm],
            [ATTR.NONCE, this.nonce],
          ]
        : [];
    return this.transport.request(encode(method, txid, [...attrs, ...auth], this.key), txid);
  }

  private async send(method: number, attrs: Attr[]): Promise<Reply> {
    const reply = await this.attempt(method, attrs);
    if (reply.error !== 401 && reply.error !== 438) return reply;
    this.realm = reply.attrs.get(ATTR.REALM) ?? this.realm;
    this.nonce = reply.attrs.get(ATTR.NONCE);
    this.key = createHash("md5").update(`${this.username}:${String(this.realm)}:${this.password}`).digest();
    return this.attempt(method, attrs);
  }

  /** Asks for a relay allocation. Protocol 17 is UDP and 6 is TCP. */
  allocate(protocol = 17): Promise<Reply> {
    const value = Buffer.alloc(4);
    value[0] = protocol;
    return this.send(ALLOCATE, [[ATTR.REQUESTED_TRANSPORT, value]]);
  }

  /** Asks the relay to accept traffic to and from one peer address. */
  permit(ip: string): Promise<Reply> {
    return this.send(CREATE_PERMISSION, [[ATTR.XOR_PEER_ADDRESS, xorPeer(ip)]]);
  }

  close(): void {
    this.transport.close();
  }
}
