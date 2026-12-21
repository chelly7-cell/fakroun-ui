export const CONFIG_SCHEMA_VERSION = 1 as const;

const componentNamePattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const pathSegmentPattern = /^[A-Za-z0-9_$#@~-][A-Za-z0-9_$#@~.-]*$/;
const invalidPathCharacterPattern = /[<>:"|?*\u0000-\u001f]/;
const reservedWindowsNamePattern =
  /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?$/i;

export type ProjectLanguage = "typescript" | "javascript";
export type ProjectFramework = "nextjs" | "react";

/**
 * A slash-separated module-specifier prefix, optionally ending in one `/*`
 * wildcard. Examples: `@/components/*`, `@components/*`, `@scope/ui/*`,
 * `~/*`, `$lib/*`, and `src/*`. Relative paths and `.`/`..` segments are
 * rejected. This is not a filesystem path or a tsconfig target.
 */
export type ModuleAlias = string;

export interface FakrounConfig {
  $schema?: string;
  schemaVersion: typeof CONFIG_SCHEMA_VERSION;
  registry: "bundled";
  language: ProjectLanguage;
  framework: ProjectFramework;
  paths: {
    components: string;
    ui: string;
    styles: string;
    cssEntry?: string;
  };
  aliases?: {
    components?: ModuleAlias;
    ui?: ModuleAlias;
  };
}

export class ConfigSchemaError extends Error {
  constructor(path: string, message: string) {
    super(`${path}: ${message}`);
    this.name = "ConfigSchemaError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireRecord(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new ConfigSchemaError(path, "expected an object");
  }

  return value;
}

/**
 * Configuration objects reject unknown keys so misspellings fail immediately
 * instead of being silently ignored.
 */
function rejectUnknownProperties(
  record: Record<string, unknown>,
  allowed: readonly string[],
  path: string
): void {
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) {
      throw new ConfigSchemaError(`${path}.${key}`, "unknown property");
    }
  }
}

function requireString(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ConfigSchemaError(path, "expected a non-empty string");
  }

  return value;
}

/**
 * Checks only the lexical form of a project-relative POSIX path. Filesystem
 * containment and symlink checks must be performed by the file-writing layer.
 */
function requireRelativePath(value: unknown, path: string): string {
  const result = requireString(value, path);
  const segments = result.split("/");

  if (
    result.startsWith("/") ||
    result.includes("\\") ||
    invalidPathCharacterPattern.test(result) ||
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
    throw new ConfigSchemaError(path, "expected a safe relative POSIX path");
  }

  return result;
}

function isModuleAlias(value: string): boolean {
  if (
    value !== value.trim() ||
    value.includes("\\") ||
    value.includes(":") ||
    value.includes("\u0000")
  ) {
    return false;
  }

  const hasWildcard = value.endsWith("*");
  if (
    (value.includes("*") && (!hasWildcard || !value.endsWith("/*")))
  ) {
    return false;
  }

  const base = hasWildcard ? value.slice(0, -1) : value;
  const segments = base.split("/");

  if (hasWildcard) {
    if (segments[segments.length - 1] !== "") return false;
    segments.pop();
  } else if (segments.some((segment) => segment === "")) {
    return false;
  }

  return (
    segments.length > 0 &&
    segments.every(
      (segment) =>
        segment !== "." &&
        segment !== ".." &&
        pathSegmentPattern.test(segment)
    )
  ) &&
    (segments[0] !== "@" || hasWildcard || segments.length > 1) &&
    (!segments[0].startsWith("@") ||
      hasWildcard ||
      segments.length > 1);
}

function parseOptionalAlias(
  value: unknown,
  path: string
): ModuleAlias | undefined {
  if (value === undefined) return undefined;

  const alias = requireString(value, path);
  if (!isModuleAlias(alias)) {
    throw new ConfigSchemaError(
      path,
      'expected a module alias such as "@/components/*" or "src/components/*"'
    );
  }

  return alias;
}

function requireSchemaVersion(
  value: unknown
): typeof CONFIG_SCHEMA_VERSION {
  if (value !== CONFIG_SCHEMA_VERSION) {
    throw new ConfigSchemaError(
      "config.schemaVersion",
      `unsupported schema version; expected ${CONFIG_SCHEMA_VERSION}`
    );
  }

  return CONFIG_SCHEMA_VERSION;
}

export function parseFakrounConfig(value: unknown): FakrounConfig {
  const record = requireRecord(value, "config");
  rejectUnknownProperties(
    record,
    [
      "$schema",
      "schemaVersion",
      "registry",
      "language",
      "framework",
      "paths",
      "aliases",
    ],
    "config"
  );

  const schemaVersion = requireSchemaVersion(record.schemaVersion);
  const registry = record.registry;
  if (registry !== "bundled") {
    throw new ConfigSchemaError("config.registry", 'expected "bundled"');
  }

  const language = record.language;
  if (language !== "typescript" && language !== "javascript") {
    throw new ConfigSchemaError(
      "config.language",
      'expected "typescript" or "javascript"'
    );
  }

  const framework = record.framework;
  if (framework !== "nextjs" && framework !== "react") {
    throw new ConfigSchemaError(
      "config.framework",
      'expected "nextjs" or "react"'
    );
  }

  const rawPaths = requireRecord(record.paths, "config.paths");
  rejectUnknownProperties(
    rawPaths,
    ["components", "ui", "styles", "cssEntry"],
    "config.paths"
  );

  const rawAliases =
    record.aliases === undefined
      ? undefined
      : requireRecord(record.aliases, "config.aliases");
  if (rawAliases) {
    rejectUnknownProperties(
      rawAliases,
      ["components", "ui"],
      "config.aliases"
    );
  }

  const componentsAlias = parseOptionalAlias(
    rawAliases?.components,
    "config.aliases.components"
  );
  const uiAlias = parseOptionalAlias(rawAliases?.ui, "config.aliases.ui");
  const schema =
    record.$schema === undefined
      ? undefined
      : requireString(record.$schema, "config.$schema");
  const cssEntry =
    rawPaths.cssEntry === undefined
      ? undefined
      : requireRelativePath(rawPaths.cssEntry, "config.paths.cssEntry");

  return {
    ...(schema ? { $schema: schema } : {}),
    schemaVersion,
    registry,
    language,
    framework,
    paths: {
      components: requireRelativePath(
        rawPaths.components,
        "config.paths.components"
      ),
      ui: requireRelativePath(rawPaths.ui, "config.paths.ui"),
      styles: requireRelativePath(rawPaths.styles, "config.paths.styles"),
      ...(cssEntry ? { cssEntry } : {}),
    },
    ...(componentsAlias || uiAlias
      ? {
          aliases: {
            ...(componentsAlias ? { components: componentsAlias } : {}),
            ...(uiAlias ? { ui: uiAlias } : {}),
          },
        }
      : {}),
  };
}

export function isComponentName(value: string): boolean {
  return componentNamePattern.test(value);
}
