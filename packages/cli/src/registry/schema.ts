import semver from "semver";

export const REGISTRY_SCHEMA_VERSION = 2 as const;
export const REACT_COMPATIBILITY_RANGE = ">=18.0.0 <20.0.0" as const;

const componentNamePattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const packageNamePattern =
  /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const registryIdPattern =
  /^fakroun-ui:(component|resource)\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*)*$/;
const integrityPattern = /^[A-Za-z0-9+/]{43}=?$/;
const invalidPathCharacterPattern = /[<>:"|?*\u0000-\u001f]/;
const reservedWindowsNamePattern =
  /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?$/i;

export type RegistryEntryKind = "component" | "resource";
export type ComponentLanguage = "typescript" | "javascript" | "shared";
export type RegistryFileKind = "source" | "stylesheet" | "asset";

/**
 * Registry policy does not prove consumer installation compatibility. Phase 6
 * project detection must verify installed React and React DOM majors match.
 */
export interface RegistryCompatibilityPolicy {
  react: typeof REACT_COMPATIBILITY_RANGE;
  reactDomMajorMustMatchReact: true;
}

export interface RegistryIndex {
  schemaVersion: typeof REGISTRY_SCHEMA_VERSION;
  version: string;
  compatibility: RegistryCompatibilityPolicy;
  entries: Record<string, string>;
}

export interface RegistryFile {
  source: string;
  target: string;
  kind: RegistryFileKind;
  language: ComponentLanguage;
  integrity: string;
}

export interface RegistryComponentDescriptor {
  schemaVersion: typeof REGISTRY_SCHEMA_VERSION;
  id: string;
  kind: "component";
  name: string;
  version: string;
  description: string;
  clientComponent: boolean;
  dependencies: Record<string, string>;
  peerDependencies: Record<string, string>;
  registryDependencies: string[];
  resources: string[];
  files: RegistryFile[];
}

export interface RegistryResourceDescriptor {
  schemaVersion: typeof REGISTRY_SCHEMA_VERSION;
  id: string;
  kind: "resource";
  name: string;
  version: string;
  description: string;
  resourceDependencies: string[];
  files: RegistryFile[];
}

export type RegistryEntry =
  | RegistryComponentDescriptor
  | RegistryResourceDescriptor;

export class RegistrySchemaError extends Error {
  constructor(path: string, message: string) {
    super(`${path}: ${message}`);
    this.name = "RegistrySchemaError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireRecord(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new RegistrySchemaError(path, "expected an object");
  }

  return value;
}

/**
 * Registry objects reject unknown keys so misspellings fail rather than being
 * silently ignored by a consumer.
 */
function rejectUnknownProperties(
  record: Record<string, unknown>,
  allowed: readonly string[],
  path: string
): void {
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) {
      throw new RegistrySchemaError(`${path}.${key}`, "unknown property");
    }
  }
}

function requireString(
  value: unknown,
  path: string,
  pattern?: RegExp,
  expected?: string
): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new RegistrySchemaError(path, "expected a non-empty string");
  }

  if (pattern && !pattern.test(value)) {
    throw new RegistrySchemaError(path, expected ?? "invalid value");
  }

  return value;
}

function requireVersion(value: unknown, path: string): string {
  const version = requireString(value, path);
  if (semver.valid(version) === null) {
    throw new RegistrySchemaError(path, "expected a semantic version");
  }

  return version;
}

function requireSemverRange(value: unknown, path: string): string {
  const range = requireString(value, path);
  if (semver.validRange(range) === null) {
    throw new RegistrySchemaError(
      path,
      "expected a valid semantic version range"
    );
  }

  return range;
}

export function isSupportedReactVersion(version: string): boolean {
  return (
    semver.valid(version) !== null &&
    semver.satisfies(version, REACT_COMPATIBILITY_RANGE)
  );
}

export function isValidSha256Integrity(value: unknown): value is string {
  if (typeof value !== "string" || !value.startsWith("sha256-")) return false;
  const encodedDigest = value.slice("sha256-".length);
  if (!integrityPattern.test(encodedDigest)) return false;

  const decodedDigest = Buffer.from(encodedDigest, "base64");
  const canonicalPadded = decodedDigest.toString("base64");
  return (
    decodedDigest.length === 32 &&
    (encodedDigest === canonicalPadded ||
      encodedDigest === canonicalPadded.replace(/=$/, ""))
  );
}

/**
 * Validates only the lexical form of a POSIX-style relative path. The file
 * writer must separately enforce filesystem containment and symlink safety.
 */
function requireSafeRelativePath(value: unknown, path: string): string {
  const result = requireString(value, path);
  const segments = result.split("/");

  if (
    result.startsWith("/") ||
    result.includes("\\") ||
    invalidPathCharacterPattern.test(result) ||
    result.endsWith("/") ||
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
    throw new RegistrySchemaError(path, "expected a safe relative POSIX path");
  }

  return result;
}

function pathsConflict(first: string, second: string): boolean {
  return (
    first === second ||
    first.startsWith(`${second}/`) ||
    second.startsWith(`${first}/`)
  );
}

function requireSchemaVersion(
  value: unknown,
  path: string
): typeof REGISTRY_SCHEMA_VERSION {
  if (value !== REGISTRY_SCHEMA_VERSION) {
    throw new RegistrySchemaError(
      path,
      `unsupported schema version; expected ${REGISTRY_SCHEMA_VERSION}`
    );
  }

  return REGISTRY_SCHEMA_VERSION;
}

function requireRegistryId(
  value: unknown,
  path: string,
  expectedKind?: RegistryEntryKind
): string {
  const id = requireString(value, path);
  const match = registryIdPattern.exec(id);

  if (!match) {
    throw new RegistrySchemaError(
      path,
      'expected a namespaced ID such as "fakroun-ui:component/button"'
    );
  }

  if (expectedKind && match[1] !== expectedKind) {
    throw new RegistrySchemaError(path, `expected a ${expectedKind} ID`);
  }

  return id;
}

function requireRegistryIdArray(
  value: unknown,
  path: string,
  expectedKind: RegistryEntryKind
): string[] {
  if (!Array.isArray(value)) {
    throw new RegistrySchemaError(path, "expected an array");
  }

  const items: unknown[] = value;
  const result = items.map((item, index) =>
    requireRegistryId(item, `${path}[${index}]`, expectedKind)
  );

  if (new Set(result).size !== result.length) {
    throw new RegistrySchemaError(path, "entries must be unique");
  }

  return result;
}

function requireIntegrity(value: unknown, path: string): string {
  // Registry hashes use Subresource Integrity's sha256-<base64> form.
  const integrity = requireString(value, path);
  const prefix = "sha256-";

  if (!integrity.startsWith(prefix)) {
    throw new RegistrySchemaError(
      path,
      'expected SRI format "sha256-<base64 SHA-256 digest>"'
    );
  }

  const encodedDigest = integrity.slice(prefix.length);
  if (!integrityPattern.test(encodedDigest)) {
    throw new RegistrySchemaError(
      path,
      "expected a Base64-encoded 32-byte SHA-256 digest"
    );
  }

  if (!isValidSha256Integrity(integrity)) {
    throw new RegistrySchemaError(
      path,
      "digest must be canonical Base64 for exactly 32 bytes"
    );
  }

  return integrity;
}

export function parseRegistryIndex(value: unknown): RegistryIndex {
  const record = requireRecord(value, "registry");
  rejectUnknownProperties(
    record,
    ["schemaVersion", "version", "compatibility", "entries"],
    "registry"
  );

  const schemaVersion = requireSchemaVersion(
    record.schemaVersion,
    "registry.schemaVersion"
  );
  const version = requireVersion(record.version, "registry.version");
  const compatibilityRecord = requireRecord(
    record.compatibility,
    "registry.compatibility"
  );
  rejectUnknownProperties(
    compatibilityRecord,
    ["react", "reactDomMajorMustMatchReact"],
    "registry.compatibility"
  );

  const reactRange = requireSemverRange(
    compatibilityRecord.react,
    "registry.compatibility.react"
  );
  if (reactRange !== REACT_COMPATIBILITY_RANGE) {
    throw new RegistrySchemaError(
      "registry.compatibility.react",
      `expected the supported range "${REACT_COMPATIBILITY_RANGE}"`
    );
  }

  if (compatibilityRecord.reactDomMajorMustMatchReact !== true) {
    throw new RegistrySchemaError(
      "registry.compatibility.reactDomMajorMustMatchReact",
      "expected true"
    );
  }

  const entriesRecord = requireRecord(record.entries, "registry.entries");
  const rawEntries = Object.entries(entriesRecord);

  if (rawEntries.length === 0) {
    throw new RegistrySchemaError(
      "registry.entries",
      "expected at least one entry"
    );
  }

  const entries: Record<string, string> = {};
  const descriptorPaths = new Set<string>();

  for (const [rawId, descriptorPath] of rawEntries) {
    const id = requireRegistryId(rawId, `registry.entries.${rawId}`);
    const safeDescriptorPath = requireSafeRelativePath(
      descriptorPath,
      `registry.entries.${id}`
    );
    if (!safeDescriptorPath.toLowerCase().endsWith(".json")) {
      throw new RegistrySchemaError(
        `registry.entries.${id}`,
        "descriptor path must end in .json"
      );
    }

    const normalizedPath = safeDescriptorPath.toLowerCase();
    for (const existingPath of descriptorPaths) {
      if (pathsConflict(existingPath, normalizedPath)) {
        throw new RegistrySchemaError(
          `registry.entries.${id}`,
          "descriptor path conflicts with another entry"
        );
      }
    }

    descriptorPaths.add(normalizedPath);
    entries[id] = safeDescriptorPath;
  }

  return {
    schemaVersion,
    version,
    compatibility: {
      react: REACT_COMPATIBILITY_RANGE,
      reactDomMajorMustMatchReact: true,
    },
    entries,
  };
}

function parseDependencyMap(
  value: unknown,
  path: string,
  dependencyKind: "dependency" | "peer dependency"
): Record<string, string> {
  const record = requireRecord(value, path);
  const dependencies: Record<string, string> = {};

  for (const [rawName, rawRange] of Object.entries(record)) {
    const name = requireString(
      rawName,
      `${path}.${rawName}`,
      packageNamePattern,
      "expected a valid npm package name"
    );
    const normalizedName = name.toLowerCase();

    if (
      dependencyKind === "dependency" &&
      (normalizedName === "react" || normalizedName === "react-dom")
    ) {
      throw new RegistrySchemaError(
        `${path}.${name}`,
        "React packages must be declared as peer dependencies, not dependencies"
      );
    }

    const range = requireSemverRange(rawRange, `${path}.${name}`);
    if (
      dependencyKind === "peer dependency" &&
      normalizedName === "react" &&
      range !== REACT_COMPATIBILITY_RANGE
    ) {
      throw new RegistrySchemaError(
        `${path}.${name}`,
        `range must equal the registry compatibility policy "${REACT_COMPATIBILITY_RANGE}"`
      );
    }
    if (
      dependencyKind === "peer dependency" &&
      normalizedName === "react-dom" &&
      (!semver.subset(REACT_COMPATIBILITY_RANGE, range) ||
        !semver.subset(range, REACT_COMPATIBILITY_RANGE))
    ) {
      throw new RegistrySchemaError(
        `${path}.${name}`,
        "range must cover exactly the supported React compatibility range"
      );
    }

    dependencies[name] = range;
  }

  return dependencies;
}

function parseRegistryFile(value: unknown, path: string): RegistryFile {
  const record = requireRecord(value, path);
  rejectUnknownProperties(
    record,
    ["source", "target", "kind", "language", "integrity"],
    path
  );

  const kind = requireString(record.kind, `${path}.kind`);
  if (kind !== "source" && kind !== "stylesheet" && kind !== "asset") {
    throw new RegistrySchemaError(
      `${path}.kind`,
      'expected "source", "stylesheet", or "asset"'
    );
  }

  const language = requireString(record.language, `${path}.language`);
  if (
    language !== "typescript" &&
    language !== "javascript" &&
    language !== "shared"
  ) {
    throw new RegistrySchemaError(
      `${path}.language`,
      'expected "typescript", "javascript", or "shared"'
    );
  }

  return {
    source: requireSafeRelativePath(record.source, `${path}.source`),
    target: requireSafeRelativePath(record.target, `${path}.target`),
    kind,
    language,
    integrity: requireIntegrity(record.integrity, `${path}.integrity`),
  };
}

function parseFiles(value: unknown, path: string): RegistryFile[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new RegistrySchemaError(path, "expected at least one file");
  }

  const rawFiles: unknown[] = value;
  const files = rawFiles.map((file, index) =>
    parseRegistryFile(file, `${path}[${index}]`)
  );
  rejectConflictingTargets(files, path);
  return files;
}

function rejectConflictingTargets(
  files: readonly RegistryFile[],
  path: string
): void {
  const normalizedTargets = files.map((file) => file.target.toLowerCase());

  for (let first = 0; first < normalizedTargets.length; first += 1) {
    for (
      let second = first + 1;
      second < normalizedTargets.length;
      second += 1
    ) {
      const firstTarget = normalizedTargets[first];
      const secondTarget = normalizedTargets[second];

      if (pathsConflict(firstTarget, secondTarget)) {
        throw new RegistrySchemaError(
          `${path}[${second}].target`,
          `conflicts with ${path}[${first}].target ("${files[first].target}")`
        );
      }
    }
  }
}

export function parseRegistryComponent(
  value: unknown
): RegistryComponentDescriptor {
  const record = requireRecord(value, "component");
  rejectUnknownProperties(
    record,
    [
      "schemaVersion",
      "id",
      "kind",
      "name",
      "version",
      "description",
      "clientComponent",
      "dependencies",
      "peerDependencies",
      "registryDependencies",
      "resources",
      "files",
    ],
    "component"
  );

  const schemaVersion = requireSchemaVersion(
    record.schemaVersion,
    "component.schemaVersion"
  );
  const id = requireRegistryId(record.id, "component.id", "component");
  const name = requireString(
    record.name,
    "component.name",
    componentNamePattern,
    "component names must be lowercase kebab-case"
  );
  if (id !== `fakroun-ui:component/${name}`) {
    throw new RegistrySchemaError(
      "component.id",
      "component ID must match its name"
    );
  }

  if (record.kind !== "component") {
    throw new RegistrySchemaError("component.kind", 'expected "component"');
  }

  if (typeof record.clientComponent !== "boolean") {
    throw new RegistrySchemaError(
      "component.clientComponent",
      "expected a boolean"
    );
  }

  const dependencies = parseDependencyMap(
    record.dependencies,
    "component.dependencies",
    "dependency"
  );
  const peerDependencies = parseDependencyMap(
    record.peerDependencies,
    "component.peerDependencies",
    "peer dependency"
  );
  if (peerDependencies.react !== REACT_COMPATIBILITY_RANGE) {
    throw new RegistrySchemaError(
      "component.peerDependencies.react",
      `expected the registry compatibility range "${REACT_COMPATIBILITY_RANGE}"`
    );
  }

  return {
    schemaVersion,
    id,
    kind: "component",
    name,
    version: requireVersion(record.version, "component.version"),
    description: requireString(record.description, "component.description"),
    clientComponent: record.clientComponent,
    dependencies,
    peerDependencies,
    registryDependencies: requireRegistryIdArray(
      record.registryDependencies,
      "component.registryDependencies",
      "component"
    ),
    resources: requireRegistryIdArray(
      record.resources,
      "component.resources",
      "resource"
    ),
    files: parseFiles(record.files, "component.files"),
  };
}

export function parseRegistryResource(
  value: unknown
): RegistryResourceDescriptor {
  const record = requireRecord(value, "resource");
  rejectUnknownProperties(
    record,
    [
      "schemaVersion",
      "id",
      "kind",
      "name",
      "version",
      "description",
      "resourceDependencies",
      "files",
    ],
    "resource"
  );

  const schemaVersion = requireSchemaVersion(
    record.schemaVersion,
    "resource.schemaVersion"
  );
  const id = requireRegistryId(record.id, "resource.id", "resource");
  const name = requireString(
    record.name,
    "resource.name",
    componentNamePattern,
    "resource names must be lowercase kebab-case"
  );
  if (!id.endsWith(`/${name}`)) {
    throw new RegistrySchemaError(
      "resource.id",
      "resource ID must end with its name"
    );
  }

  if (record.kind !== "resource") {
    throw new RegistrySchemaError("resource.kind", 'expected "resource"');
  }

  return {
    schemaVersion,
    id,
    kind: "resource",
    name,
    version: requireVersion(record.version, "resource.version"),
    description: requireString(record.description, "resource.description"),
    resourceDependencies: requireRegistryIdArray(
      record.resourceDependencies,
      "resource.resourceDependencies",
      "resource"
    ),
    files: parseFiles(record.files, "resource.files"),
  };
}

export function parseRegistryEntry(value: unknown): RegistryEntry {
  const record = requireRecord(value, "entry");

  if (record.kind === "component") {
    return parseRegistryComponent(value);
  }
  if (record.kind === "resource") {
    return parseRegistryResource(value);
  }

  throw new RegistrySchemaError(
    "entry.kind",
    'expected "component" or "resource"'
  );
}

export function parseRegistryEntries(value: unknown): RegistryEntry[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new RegistrySchemaError(
      "registry.entries",
      "expected at least one descriptor"
    );
  }

  const rawEntries: unknown[] = value;
  const entries = rawEntries.map(parseRegistryEntry);
  validateRegistryEntries(entries);
  return entries;
}

export function validateRegistryEntries(
  entries: readonly RegistryEntry[]
): void {
  const entriesById = new Map<string, RegistryEntry>();

  for (const [index, entry] of entries.entries()) {
    if (entriesById.has(entry.id)) {
      throw new RegistrySchemaError(
        `registry.entries[${index}].id`,
        `duplicate registry ID "${entry.id}"`
      );
    }
    entriesById.set(entry.id, entry);
  }

  const targets: Array<{ target: string; path: string }> = [];
  for (const entry of entries) {
    for (const [fileIndex, file] of entry.files.entries()) {
      const normalizedTarget = file.target.toLowerCase();
      const path = `${entry.kind}(${entry.id}).files[${fileIndex}].target`;

      for (const existing of targets) {
        if (pathsConflict(existing.target, normalizedTarget)) {
          throw new RegistrySchemaError(
            path,
            `conflicts with ${existing.path} ("${existing.target}")`
          );
        }
      }

      targets.push({
        target: normalizedTarget,
        path,
      });
    }
  }

  const references = new Map<string, string[]>();
  for (const entry of entries) {
    const referenceGroups =
      entry.kind === "component"
        ? [
            {
              ids: entry.registryDependencies,
              expectedKind: "component" as const,
              path: "registryDependencies",
            },
            {
              ids: entry.resources,
              expectedKind: "resource" as const,
              path: "resources",
            },
          ]
        : [
            {
              ids: entry.resourceDependencies,
              expectedKind: "resource" as const,
              path: "resourceDependencies",
            },
          ];
    const entryReferences = referenceGroups.flatMap((group) => group.ids);
    references.set(entry.id, entryReferences);

    for (const group of referenceGroups) {
      for (const [referenceIndex, reference] of group.ids.entries()) {
        const target = entriesById.get(reference);
        const path = `${entry.kind}(${entry.id}).${group.path}[${referenceIndex}]`;

        if (!target) {
          throw new RegistrySchemaError(
            path,
            `unknown registry ID "${reference}"`
          );
        }

        if (target.kind !== group.expectedKind) {
          throw new RegistrySchemaError(
            path,
            `expected a ${group.expectedKind} reference`
          );
        }
      }
    }
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (id: string): void => {
    if (visiting.has(id)) {
      throw new RegistrySchemaError(
        `registry.entries.${id}`,
        "dependency cycle detected"
      );
    }
    if (visited.has(id)) {
      return;
    }

    visiting.add(id);
    for (const dependencyId of references.get(id) ?? []) {
      visit(dependencyId);
    }
    visiting.delete(id);
    visited.add(id);
  };

  for (const entry of entries) {
    visit(entry.id);
  }
}

/**
 * Validates IDs and references only. The registry loader must separately
 * verify that each loaded descriptor ID matches the index key whose path it
 * loaded; this function receives no loaded-path provenance.
 */
export function validateRegistryCatalog(
  index: RegistryIndex,
  entries: readonly RegistryEntry[]
): void {
  validateRegistryEntries(entries);

  const descriptorIds = new Set(entries.map((entry) => entry.id));
  for (const id of Object.keys(index.entries)) {
    if (!descriptorIds.has(id)) {
      throw new RegistrySchemaError(
        `registry.entries.${id}`,
        "index entry has no matching descriptor"
      );
    }
  }

  for (const entry of entries) {
    if (!(entry.id in index.entries)) {
      throw new RegistrySchemaError(
        `registry.entries.${entry.id}`,
        "descriptor is missing from the index"
      );
    }
  }
}
