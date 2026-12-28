import { createHash, X509Certificate } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const folder = process.env.REHEARSAL_DIR;
if (!folder) throw new Error("set REHEARSAL_DIR to the folder of prepare.sh");

function read(file: string): Record<string, string> {
  const lines = readFileSync(join(folder!, file), "utf8").matchAll(/^(\w+)=(.*)$/gm);
  return Object.fromEntries([...lines].map(([, name, value]) => [name!, value!]));
}

/** The settings of both stacks. Ours win, as in compose.sh. */
const all = { ...read("other.env"), ...read("own.env") };

function need(name: string): string {
  const value = all[name];
  if (!value) throw new Error(`the settings lack ${name}`);
  return value;
}

export const settings = {
  DOMAIN: need("DOMAIN"),
  OIDC_ISSUER: need("OIDC_ISSUER"),
  PUBLIC_IP: need("PUBLIC_IP"),
  LIVEKIT_PRIVATE_IP: need("LIVEKIT_PRIVATE_IP"),
  TURN_SECRET: need("TURN_SECRET"),
  PEOPLE_PASSWORD: need("PEOPLE_PASSWORD"),
};

/** The secret that setup-keycloak.sh gave the backend's client. Only a test of the backend reads it. */
export const backendSecret = (): string => readFileSync(join(folder, "backend-secret"), "utf8").trim();

/** The root certificate of the stand-in Caddy. */
export const authority = (): Buffer => readFileSync(join(folder, "root.crt"));

/** What Chromium compares with each key of a chain. Caddy sends the intermediate certificate and not the root. */
export function authorityHash(): string {
  const { publicKey } = new X509Certificate(readFileSync(join(folder!, "intermediate.crt")));
  return createHash("sha256").update(publicKey.export({ type: "spki", format: "der" })).digest("base64");
}
