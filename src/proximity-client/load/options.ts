import { parseArgs } from "node:util";

export interface Options {
  people: number;
  seconds: number;
  /** One person gets a browser alone, with the whole sound of the SDK. */
  fullPage: boolean;
}

function whole(name: string, text: string, least: number, most: number): number {
  const value = /^\d{1,3}$/.test(text) ? Number(text) : NaN;
  if (!(value >= least && value <= most)) throw new Error(`--${name} must be a whole number from ${least} to ${most}`);
  return value;
}

export function readOptions(args: string[]): Options {
  const { values } = parseArgs({
    args,
    options: { people: { type: "string", default: "20" }, seconds: { type: "string", default: "60" }, "full-page": { type: "boolean", default: false } },
  });
  return { people: whole("people", values.people, 4, 20), seconds: whole("seconds", values.seconds, 20, 60), fullPage: values["full-page"] };
}
