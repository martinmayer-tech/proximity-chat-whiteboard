/**
 * The one version of the service, the SDK, and the contract between them (ADR-0111).
 * `contract/README.md` says when it changes, and `pnpm run set-version` writes it.
 */
export const CONTRACT_VERSION: string = "1.1.1";

/** The major version, or `undefined` for text that is no version. */
export function contractMajor(version: string): number | undefined {
  const major = /^(\d+)\.\d+\.\d+$/.exec(version)?.[1];
  return major === undefined ? undefined : Number(major);
}
