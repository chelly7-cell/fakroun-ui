import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  parseRegistryEntry,
  parseRegistryEntries,
  parseRegistryIndex,
  validateRegistryCatalog,
  type RegistryEntry,
  type RegistryIndex,
} from "./schema.js";

export class RegistryLoadError extends Error {}

export function verifyRegistryFileIntegrity(
  contents: Uint8Array,
  integrity: string
): boolean {
  const digest = createHash("sha256").update(contents).digest("base64");
  return integrity === `sha256-${digest}` ||
    integrity === `sha256-${digest.replace(/=$/, "")}`;
}

export function getRegistryDir(): string {
  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  return moduleDir;
}

export async function loadRegistry(
  registryDir = getRegistryDir()
): Promise<{
  index: RegistryIndex;
  entries: RegistryEntry[];
}> {
  let indexValue: unknown;
  try {
    indexValue = JSON.parse(
      await readFile(path.join(registryDir, "index.json"), "utf8")
    );
  } catch (error) {
    throw new RegistryLoadError(
      `Unable to load the bundled registry: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  const index = parseRegistryIndex(indexValue);
  const entries: RegistryEntry[] = [];
  for (const [indexedId, descriptorPath] of Object.entries(index.entries)) {
    const value = JSON.parse(
      await readFile(path.join(registryDir, descriptorPath), "utf8")
    );
    const entry = parseRegistryEntry(value);
    if (entry.id !== indexedId) {
      throw new RegistryLoadError(
        `Registry index ID mismatch: expected ${indexedId}, got ${entry.id} from ${descriptorPath}`
      );
    }
    entries.push(entry);
  }

  validateRegistryCatalog(index, entries);
  for (const entry of entries) {
    for (const file of entry.files) {
      const contents = await readFile(path.join(registryDir, file.source));
      if (!verifyRegistryFileIntegrity(contents, file.integrity)) {
        throw new RegistryLoadError(
          `Integrity mismatch for ${entry.id}: ${file.source}`
        );
      }
    }
  }

  return { index, entries: parseRegistryEntries(entries) };
}
