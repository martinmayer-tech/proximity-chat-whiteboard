/** Writes what the SDK exports to `contract/sdk.json`, so a change to it shows up in a review (ADR-0108). */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

export const SURFACE_FILE = fileURLToPath(new URL("../../../contract/sdk.json", import.meta.url));
const ENTRY = fileURLToPath(new URL("../src/index.ts", import.meta.url));

/** A member of an interface or a class. */
export interface Member {
  type: string;
  optional?: true;
}

/** An export has members, the choices of a union of texts, or a type as text. */
export type Export = { members: Record<string, Member> } | { choices: string[] } | { type: string };

const FORMAT = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope | ts.TypeFormatFlags.WriteArrowStyleSignature;

/** The compiler orders a union by when it met each choice, so a change elsewhere could reorder one. This gives one order. */
const ordered = (type: string): string => type.replace(/"[^"]*"(?: \| "[^"]*")+/g, (union) => union.split(" | ").sort().join(" | "));

/** Lists each exported name with its types. The names and members come in a fixed order. */
export function sdkSurface(entry = ENTRY): Record<string, Export> {
  const program = ts.createProgram([entry], {
    strict: true,
    exactOptionalPropertyTypes: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    allowImportingTsExtensions: true,
    noEmit: true,
    types: [],
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  const module = source && checker.getSymbolAtLocation(source);
  if (!module) throw new Error(`${entry} exports nothing`);

  const membersOf = (type: ts.Type, at: ts.Node): Record<string, Member> => {
    const members = checker
      .getPropertiesOfType(type)
      // The members of Error belong to the language, not to the SDK.
      .filter((member) => !member.declarations?.every((declaration) => program.isSourceFileDefaultLibrary(declaration.getSourceFile())))
      .map((member): [string, Member] => {
        const optional = (member.flags & ts.SymbolFlags.Optional) !== 0;
        return [member.name, { type: ordered(checker.typeToString(checker.getTypeOfSymbolAtLocation(member, at), at, FORMAT)), ...(optional ? { optional } : {}) }];
      });
    return Object.fromEntries(members.sort(([a], [b]) => (a < b ? -1 : 1)));
  };

  const describe = (symbol: ts.Symbol): Export => {
    const at = symbol.declarations?.[0] ?? source;
    if (symbol.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.Class)) return { members: membersOf(checker.getDeclaredTypeOfSymbol(symbol), at) };
    if (symbol.flags & ts.SymbolFlags.TypeAlias) {
      const type = checker.getDeclaredTypeOfSymbol(symbol);
      if (type.isUnion() && type.types.every((choice) => choice.isStringLiteral())) return { choices: type.types.map((choice) => choice.value).sort() };
      return { type: ordered(checker.typeToString(type, at, FORMAT | ts.TypeFormatFlags.InTypeAlias)) };
    }
    return { type: ordered(checker.typeToString(checker.getTypeOfSymbolAtLocation(symbol, at), at, FORMAT)) };
  };

  const exports = checker.getExportsOfModule(module).map((symbol): [string, Export] => {
    return [symbol.name, describe(symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol)];
  });
  return Object.fromEntries(exports.sort(([a], [b]) => (a < b ? -1 : 1)));
}

export const surfaceText = (): string => `${JSON.stringify(sdkSurface(), null, 2)}\n`;
export const recordedSurface = (): string => readFileSync(SURFACE_FILE, "utf8");

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) writeFileSync(SURFACE_FILE, surfaceText());
