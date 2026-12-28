import { createServer } from "node:net";

export interface Mailbox {
  /** The first link in the newest mail to the address, once it arrives. */
  linkFor(address: string): Promise<string>;
  close(): void;
}

const quotedPrintable = (text: string) => text.replace(/=\r\n/g, "").replace(/=3D/g, "=");

/**
 * Catches the mail that Keycloak sends to port 1025, the default of the realm file (ADR-0094).
 * In CI, Keycloak runs in a container, so SMTP_BIND opens the port to the Docker bridge.
 */
export function openMailbox(port = 1025): Promise<Mailbox> {
  const mails: string[] = [];
  const server = createServer((socket) => {
    let buffer = "";
    let inMail = false;
    socket.setEncoding("utf8");
    socket.on("error", () => socket.destroy());
    socket.write("220 mailbox\r\n");
    socket.on("data", (chunk: string) => {
      buffer += chunk;
      for (;;) {
        const mark = inMail ? "\r\n.\r\n" : "\r\n";
        const end = buffer.indexOf(mark);
        if (end < 0) return;
        const part = buffer.slice(0, end);
        buffer = buffer.slice(end + mark.length);
        if (inMail) mails.push(quotedPrintable(part));
        const command = inMail ? "" : part.toUpperCase();
        inMail = command === "DATA";
        socket.write(inMail ? "354 go on\r\n" : command === "QUIT" ? "221 bye\r\n" : "250 ok\r\n");
      }
    });
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, process.env.SMTP_BIND ?? "127.0.0.1", () =>
      resolve({
        async linkFor(address) {
          for (let tries = 0; tries < 100; tries += 1) {
            const mail = mails.filter((text) => text.includes(`To: ${address}`)).at(-1);
            const link = mail && /http:\/\/\S+action-token\S+/.exec(mail)?.[0];
            if (link) return link;
            await new Promise((next) => setTimeout(next, 100));
          }
          throw new Error(`no mail for ${address}`);
        },
        close: () => server.close(),
      }),
    );
  });
}
