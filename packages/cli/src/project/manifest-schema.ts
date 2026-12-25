import semver from "semver";
import { isValidSha256Integrity } from "../registry/schema.js";
import { verifyRegistryFileIntegrity } from "../registry/loader.js";

export interface InstalledEntry {
  version: string;
  files: Record<string, string>;
  styleImports?: Record<string, { block: string; integrity: string }>;
}

export interface Manifest {
  schemaVersion: 1;
  installed: Record<string, InstalledEntry>;
}

export class ManifestSchemaError extends Error {
  constructor(path: string, message: string) {
    super(`${path}: ${message}`);
    this.name = "ManifestSchemaError";
  }
}

const registryIdPattern =
  /^fakroun-ui:(?:component|resource)\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*)*$/;
const invalidPathCharacterPattern = /[<>:"|?*\u0000-\u001f]/;
const reservedWindowsNamePattern =
  /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireRecord(
  value: unknown,
  path: string
): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new ManifestSchemaError(path, "expected an object");
  }
  return value;
}

function rejectUnknownProperties(
  record: Record<string, unknown>,
  allowed: readonly string[],
  path: string
): void {
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) {
      throw new ManifestSchemaError(`${path}.${key}`, "unknown property");
    }
  }
}

function requireString(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ManifestSchemaError(path, "expected a non-empty string");
  }
  return value;
}

function requireSafeRelativePath(value: string, path: string): string {
  const segments = value.split("/");
  if (
    value.startsWith("/") ||
    value.includes("\\") ||
    invalidPathCharacterPattern.test(value) ||
    segments.some(
      (segment) =>
        segment === "" ||
        segment === "." ||
        segment === ".." ||
        segment.endsWith(".") ||
        segment.endsWith(" ") ||
        reservedWindowsNamePattern.test(segment)
    )
  ) {
    throw new ManifestSchemaError(path, "expected a safe relative POSIX path");
  }
  return value;
}

function parseFiles(value: unknown, path: string): Record<string, string> {
  const record = requireRecord(value, path);
  const files: Array<[string, string]> = [];
  for (const [rawPath, rawIntegrity] of Object.entries(record)) {
    const filePath = requireSafeRelativePath(rawPath, `${path}.${rawPath}`);
    if (!isValidSha256Integrity(rawIntegrity)) {
      throw new ManifestSchemaError(
        `${path}.${filePath}`,
        "expected canonical SHA-256 SRI integrity"
      );
    }
    files.push([filePath, rawIntegrity]);
  }
  if (files.length === 0) {
    throw new ManifestSchemaError(path, "expected at least one tracked file");
  }
  return Object.fromEntries(files);
}

function parseStyleImports(
  value: unknown,
  path: string
): NonNullable<InstalledEntry["styleImports"]> {
  const record = requireRecord(value, path);
  const styleImports: Array<
    [string, { block: string; integrity: string }]
  > = [];
  for (const [rawPath, rawImport] of Object.entries(record)) {
    const cssEntry = requireSafeRelativePath(rawPath, `${path}.${rawPath}`);
    const importRecord = requireRecord(rawImport, `${path}.${cssEntry}`);
    rejectUnknownProperties(
      importRecord,
      ["block", "integrity"],
      `${path}.${cssEntry}`
    );
    const block = requireString(
      importRecord.block,
      `${path}.${cssEntry}.block`
    );
    const integrity = importRecord.integrity;
    if (!isValidSha256Integrity(integrity)) {
      throw new ManifestSchemaError(
        `${path}.${cssEntry}.integrity`,
        "expected canonical SHA-256 SRI integrity"
      );
    }
    if (!verifyRegistryFileIntegrity(Buffer.from(block), integrity)) {
      throw new ManifestSchemaError(
        `${path}.${cssEntry}.integrity`,
        "does not match the managed import block"
      );
    }
    styleImports.push([cssEntry, { block, integrity }]);
  }
  return Object.fromEntries(styleImports);
}

function parseInstalledEntry(value: unknown, path: string): InstalledEntry {
  const record = requireRecord(value, path);
  rejectUnknownProperties(record, ["version", "files", "styleImports"], path);
  const version = requireString(record.version, `${path}.version`);
  if (semver.valid(version) === null) {
    throw new ManifestSchemaError(`${path}.version`, "expected a semantic version");
  }

  const files = parseFiles(record.files, `${path}.files`);
  const styleImports =
    record.styleImports === undefined
      ? undefined
      : parseStyleImports(record.styleImports, `${path}.styleImports`);
  return {
    version,
    files,
    ...(styleImports === undefined ? {} : { styleImports }),
  };
}

export function parseManifest(value: unknown): Manifest {
  const record = requireRecord(value, "manifest");
  rejectUnknownProperties(record, ["schemaVersion", "installed"], "manifest");
  if (record.schemaVersion !== 1) {
    throw new ManifestSchemaError(
      "manifest.schemaVersion",
      "unsupported schema version; expected 1"
    );
  }

  const rawInstalled = requireRecord(record.installed, "manifest.installed");
  const installed: Record<string, InstalledEntry> = {};
  for (const [id, entry] of Object.entries(rawInstalled)) {
    if (!registryIdPattern.test(id)) {
      throw new ManifestSchemaError(
        `manifest.installed.${id}`,
        "expected a namespaced component or resource ID"
      );
    }
    installed[id] = parseInstalledEntry(entry, `manifest.installed.${id}`);
  }

  return { schemaVersion: 1, installed };
}
