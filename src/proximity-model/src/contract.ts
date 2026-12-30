/**
 * The version of the contract between the service, the SDK, and the apps in other repositories (ADR-0108).
 * `contract/README.md` says when it changes. It is not the version of the product.
 */
export const CONTRACT_VERSION: string = "1.0.0";

/** The major version, or `undefined` for text that is no version. */
export function contractMajor(version: string): number | undefined {
  const major = /^(\d+)\.\d+\.\d+$/.exec(version)?.[1];
  return major === undefined ? undefined : Number(major);
}
