import { createServer } from "node:http";
import { startVoiceServices } from "../e2e-voice/services.ts";
import { CONTROL_PORT, PAGE_ORIGIN, SERVICE_PORTS } from "./ports.ts";

// Runs LiveKit and proximity-server for the sign-in suite, against the real Keycloak (ADR-0103).
// The tests ask the control address for the network of their engine, and for the output after a failure.
const issuer = process.env.OIDC_ISSUER;
if (!issuer) throw new Error("OIDC_ISSUER must hold the address of the realm");

const voice = await startVoiceServices({ browser: "chromium", ports: SERVICE_PORTS, origins: [PAGE_ORIGIN], issuer });

const control = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://control");
  const answer = async (): Promise<string> => {
    if (url.pathname === "/output") return voice.output();
    if (url.pathname === "/serve") await voice.serve(url.searchParams.get("browser") ?? "");
    return "ok";
  };
  answer().then(
    (text) => response.end(text),
    (error: unknown) => response.writeHead(500).end(String(error)),
  );
}).listen(CONTROL_PORT, "127.0.0.1");

const stop = () => {
  control.close();
  control.closeAllConnections();
  void voice.stop().finally(() => process.exit(0));
};
process.once("SIGTERM", stop);
process.once("SIGINT", stop);
