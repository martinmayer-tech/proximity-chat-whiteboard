/**
 * Compares two versions of the contract, and says how large the change is (ADR-0108).
 * It calls a change that it doesn't know `major`, so nothing breaking passes by accident.
 */
import { isDeepStrictEqual } from "node:util";

export type Level = "none" | "minor" | "major";
export interface Change {
  level: "minor" | "major";
  where: string;
  what: string;
}

/** The parsed files of the contract folder. */
export interface Contract {
  openapi: unknown;
  frames: unknown;
  limits: unknown;
  guarantees: unknown;
  sdk: unknown;
}

/** `in` goes from an app to the service, so it may only grow looser. `out` comes back, so it may only grow richer. */
type Direction = "in" | "out";
type Tree = Record<string, unknown>;

const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"];
/** Text for people. It binds nobody. */
const NOTES = new Set(["description", "summary", "operationId", "example", "examples", "title"]);
const LOWER_BOUNDS = ["minimum", "minLength", "minItems"];
const UPPER_BOUNDS = ["maximum", "maxLength", "maxItems"];
/** The types of the SDK that an app fills in. Point goes both ways. */
const SDK_INPUTS = new Set(["JoinOptions", "Point"]);
/** A longer window lets fewer messages through. Every other limit is better when it is higher. */
const BETTER_LOWER = new Set(["messageWindowSeconds"]);

const isTree = (value: unknown): value is Tree => typeof value === "object" && value !== null && !Array.isArray(value);
const tree = (value: unknown): Tree => (isTree(value) ? value : {});
const texts = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

/** Puts each `$ref` in place, and drops the notes. No schema of the contract holds itself. */
function resolved(root: unknown, value: unknown = root, named = false): unknown {
  if (Array.isArray(value)) return value.map((entry) => resolved(root, entry));
  if (!isTree(value)) return value;
  if (typeof value.$ref === "string") {
    let target = root;
    for (const part of value.$ref.replace(/^#\//, "").split("/")) target = tree(target)[part];
    if (target === undefined) throw new Error(`nothing at ${value.$ref}`);
    return resolved(root, target);
  }
  // Under `properties`, a key is a name, so a field called `description` stays.
  const entries = Object.entries(value).filter(([key, entry]) => named || !NOTES.has(key) || isTree(entry));
  return Object.fromEntries(entries.map(([key, entry]) => [key, resolved(root, entry, !named && key === "properties")]));
}

export function compareContracts(before: Contract, after: Contract): Change[] {
  const changes: Change[] = [];
  const note = (level: Change["level"], where: string, what: string) => void changes.push({ level, where, what });

  /** Compares two maps by name. Each name that stays goes on to `both`. A field reads as `where.name`, and all else as `where name`. */
  const names = (old: Tree, now: Tree, where: string, both: (name: string, old: unknown, now: unknown) => void, added: (name: string) => Change["level"] = () => "minor", joint = " ") => {
    for (const name of Object.keys(old)) {
      if (name in now) both(name, old[name], now[name]);
      else note("major", `${where}${joint}${name}`, "removed");
    }
    for (const name of Object.keys(now)) if (!(name in old)) note(added(name), `${where}${joint}${name}`, "added");
  };

  const choices = (old: string[], now: string[], where: string, added: Change["level"]) => {
    for (const choice of old) if (!now.includes(choice)) note("major", where, `"${choice}" removed`);
    for (const choice of now) if (!old.includes(choice)) note(added, where, `"${choice}" added`);
  };

  const bound = (key: string, old: unknown, now: unknown, where: string, direction: Direction) => {
    if (old === now) return;
    const none = LOWER_BOUNDS.includes(key) ? -Infinity : Infinity;
    const [from, to] = [Number(old ?? none), Number(now ?? none)];
    const was = (value: unknown) => (typeof value === "number" ? String(value) : "none");
    const looser = LOWER_BOUNDS.includes(key) ? to < from : to > from;
    note(looser === (direction === "in") ? "minor" : "major", where, `${key} from ${was(old)} to ${was(now)}`);
  };

  const schema = (oldValue: unknown, nowValue: unknown, where: string, direction: Direction): void => {
    if (isDeepStrictEqual(oldValue, nowValue)) return;
    const [old, now] = [tree(oldValue), tree(nowValue)];
    const required = { old: texts(old.required), now: texts(now.required) };
    for (const key of new Set([...Object.keys(old), ...Object.keys(now)])) {
      const [was, is] = [old[key], now[key]];
      if (isDeepStrictEqual(was, is)) continue;
      if (key === "properties") {
        const added = (name: string) => (direction === "in" && required.now.includes(name) ? "major" : "minor");
        names(tree(was), tree(is), where, (name, a, b) => schema(a, b, `${where}.${name}`, direction), added, ".");
      } else if (key === "required") {
        // A new field has its own line already.
        const kept = (name: string) => name in tree(old.properties) && name in tree(now.properties);
        for (const name of required.now) {
          if (!required.old.includes(name) && kept(name)) note(direction === "in" ? "major" : "minor", `${where}.${name}`, "now required");
        }
        for (const name of required.old) {
          if (!required.now.includes(name) && kept(name)) note(direction === "in" ? "minor" : "major", `${where}.${name}`, "no longer required");
        }
      } else if (key === "items" && was !== undefined && is !== undefined) schema(was, is, `${where}[]`, direction);
      else if (key === "x-extensible-enum" && was !== undefined && is !== undefined) choices(texts(was), texts(is), where, "minor");
      else if (key === "enum" && was !== undefined && is !== undefined) choices(texts(was), texts(is), where, direction === "in" ? "minor" : "major");
      else if (LOWER_BOUNDS.includes(key) || UPPER_BOUNDS.includes(key)) bound(key, was, is, where, direction);
      else if (key === "additionalProperties" && direction === "in" && was === false && is === undefined) note("minor", where, "takes unknown fields");
      else note("major", where, `${key} changed`);
    }
  };

  const content = (old: unknown, now: unknown, where: string, direction: Direction) =>
    names(tree(old), tree(now), where, (type, a, b) => {
      schema(tree(a).schema, tree(b).schema, `${where} ${type}`, direction);
    });

  const operation = (old: Tree, now: Tree, where: string, security: { old: unknown; now: unknown }) => {
    if (!isDeepStrictEqual(old.security ?? security.old, now.security ?? security.now)) note("major", where, "security changed");
    const parameters = (from: Tree) => Object.fromEntries((Array.isArray(from.parameters) ? from.parameters : []).map(tree).map((entry) => [`${String(entry.in)} ${String(entry.name)}`, entry]));
    const params = { old: parameters(old), now: parameters(now) };
    const compareParameter = (name: string, a: unknown, b: unknown) => {
      const [was, is] = [tree(a), tree(b)];
      if (!was.required && is.required) note("major", `${where} ${name}`, "now required");
      if (was.required && !is.required) note("minor", `${where} ${name}`, "no longer required");
      schema(was.schema, is.schema, `${where} ${name}`, "in");
    };
    names(params.old, params.now, where, compareParameter, (name) => (tree(params.now[name]).required ? "major" : "minor"));
    const body = { old: tree(old.requestBody), now: tree(now.requestBody) };
    if (!body.old.required && body.now.required) note("major", `${where} body`, "now required");
    if (body.old.required && !body.now.required) note("minor", `${where} body`, "no longer required");
    content(body.old.content, body.now.content, `${where} body`, "in");
    names(tree(old.responses), tree(now.responses), where, (status, a, b) => content(tree(a).content, tree(b).content, `${where} ${status}`, "out"));
  };

  /** Every route that an app may call, as `GET /path`, with the parameters of its path. */
  const operations = (document: Tree): Tree => {
    const found: Tree = {};
    for (const [path, entry] of Object.entries(tree(document.paths))) {
      const { parameters = [], ...item } = tree(entry);
      if (item["x-internal"]) continue;
      for (const method of METHODS) {
        if (!isTree(item[method])) continue;
        const own = item[method].parameters ?? [];
        found[`${method.toUpperCase()} ${path}`] = { ...item[method], parameters: [...(parameters as unknown[]), ...(own as unknown[])] };
      }
    }
    return found;
  };

  const routes = { old: tree(resolved(before.openapi)), now: tree(resolved(after.openapi)) };
  const security = { old: routes.old.security, now: routes.now.security };
  names(operations(routes.old), operations(routes.now), "route", (name, a, b) => operation(tree(a), tree(b), name, security));

  const frames = { old: tree(resolved(before.frames)), now: tree(resolved(after.frames)) };
  for (const [section, direction] of [["fromPage", "in"], ["fromService", "out"]] as const) {
    names(tree(frames.old[section]), tree(frames.now[section]), section, (name, a, b) => schema(a, b, `${section} ${name}`, direction));
  }
  names(tree(frames.old.closeCodes), tree(frames.now.closeCodes), "close code", (code, a, b) => choices(texts(a), texts(b), `close code ${code}`, "minor"));

  names(tree(before.limits), tree(after.limits), "limits", (section, a, b) => {
    names(tree(a), tree(b), section, (name, was, is) => {
      if (was === is) return;
      const better = BETTER_LOWER.has(name) ? Number(is) < Number(was) : Number(is) > Number(was);
      note(better ? "minor" : "major", `${section} ${name}`, `from ${String(was)} to ${String(is)}`);
    });
  });

  names(tree(before.guarantees), tree(after.guarantees), "guarantee", (name, was, is) => {
    // Only a person can tell whether new words promise less.
    if (was !== is) note("minor", `guarantee ${name}`, "reworded. Read both, and choose a major version if it promises less");
  });

  names(tree(before.sdk), tree(after.sdk), "SDK", (name, a, b) => {
    const [was, is, where] = [tree(a), tree(b), `SDK ${name}`];
    if (isDeepStrictEqual(was, is)) return;
    if (was.choices && is.choices) return choices(texts(was.choices), texts(is.choices), where, "minor");
    if (!was.members || !is.members) return note("major", where, "type changed");
    const input = SDK_INPUTS.has(name);
    const compareMember = (member: string, x: unknown, y: unknown) => {
      const [old, now] = [tree(x), tree(y)];
      if (old.type !== now.type) note("major", `${where}.${member}`, "type changed");
      if (old.optional && !now.optional) note(input ? "major" : "minor", `${where}.${member}`, "now always there");
      if (!old.optional && now.optional) note(input ? "minor" : "major", `${where}.${member}`, "now optional");
    };
    names(tree(was.members), tree(is.members), where, compareMember, (member) => (input && !tree(tree(is.members)[member]).optional ? "major" : "minor"), ".");
  });

  return changes;
}

export function levelOf(changes: readonly Change[]): Level {
  if (changes.some(({ level }) => level === "major")) return "major";
  return changes.length > 0 ? "minor" : "none";
}

function parts(version: string): [number, number, number] {
  const found = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!found) throw new Error(`"${version}" is no version such as 1.0.0`);
  return [Number(found[1]), Number(found[2]), Number(found[3])];
}

/** Says what is wrong with the new version for a change of this size, or gives `undefined`. */
export function versionProblem(level: Level, before: string, after: string): string | undefined {
  const [[major, minor, patch], [newMajor, newMinor, newPatch]] = [parts(before), parts(after)];
  const lower = newMajor - major || newMinor - minor || newPatch - patch;
  if (lower < 0) return `The contract version went back from ${before} to ${after}.`;
  if (level === "major" && newMajor === major) return `A breaking change needs contract version ${major + 1}.0.0. It is ${after}.`;
  if (level === "minor" && newMajor === major && newMinor === minor) return `This change needs contract version ${major}.${minor + 1}.0. It is ${after}.`;
  return undefined;
}
