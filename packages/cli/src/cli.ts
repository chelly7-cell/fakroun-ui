#!/usr/bin/env node

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { detectProject } from "./project/detect.js";
import { getProjectDiagnostics } from "./project/doctor.js";
import {
  CONFIG_SCHEMA_VERSION,
  parseFakrounConfig,
  type FakrounConfig,
} from "./project/config-schema.js";
import {
  parseManifest,
  type InstalledEntry,
  type Manifest,
} from "./project/manifest-schema.js";
import {
  openVerifiedFileForRemoval,
  resolveTarget,
  revalidateRemovalTarget,
} from "./project/safe-filesystem.js";
import {
  getRegistryDir,
  loadRegistry,
  verifyRegistryFileIntegrity,
} from "./registry/loader.js";
import type {
  RegistryComponentDescriptor,
  RegistryEntry,
  RegistryResourceDescriptor,
} from "./registry/schema.js";

const CONFIG_FILENAME = "fakroun-ui.json";
const MANIFEST_FILENAME = ".fakroun-ui/manifest.json";
const STYLE_IMPORT_START = "/* fakroun-ui: managed component styles start */";
const STYLE_IMPORT_END = "/* fakroun-ui: managed component styles end */";

function usage(): string {
  return `Fakroun UI CLI

Usage:
  fakroun-ui init [--yes]
  fakroun-ui add <component...>
  fakroun-ui list
  fakroun-ui info <component>
  fakroun-ui diff <component>
  fakroun-ui update <component...>
  fakroun-ui remove <component...>
  fakroun-ui doctor
`;
}

async function readJson<T>(filePath: string): Promise<T> {
  return JSON.parse(await readFile(filePath, "utf8")) as T;
}

function findProjectRoot(start: string): string {
  let current = path.resolve(start);
  for (;;) {
    if (existsSync(path.join(current, "package.json"))) return current;
    const parent = path.dirname(current);
    if (parent === current) return start;
    current = parent;
  }
}

function defaultCssEntry(
  root: string,
  framework: FakrounConfig["framework"]
): string {
  if (framework === "nextjs") {
    if (existsSync(path.join(root, "app"))) return "app/globals.css";
    if (existsSync(path.join(root, "src", "app"))) return "src/app/globals.css";
    return "styles/globals.css";
  }
  return "src/index.css";
}

async function readConfig(root: string): Promise<FakrounConfig> {
  try {
    return parseFakrounConfig(
      await readJson<unknown>(path.join(root, CONFIG_FILENAME))
    );
  } catch (error) {
    throw new Error(
      `Unable to read ${CONFIG_FILENAME}: ${error instanceof Error ? error.message : String(error)}. Run fakroun-ui init and correct the config before adding components.`
    );
  }
}

async function readManifest(root: string): Promise<Manifest> {
  const manifestPath = path.join(root, MANIFEST_FILENAME);
  let contents: string;
  try {
    contents = await readFile(manifestPath, "utf8");
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return { schemaVersion: 1, installed: {} };
    }
    throw new Error(
      `Unable to read ${MANIFEST_FILENAME}: ${error instanceof Error ? error.message : String(error)}. Check the file and permissions before retrying.`
    );
  }

  let value: unknown;
  try {
    value = JSON.parse(contents);
  } catch (error) {
    throw new Error(
      `Invalid ${MANIFEST_FILENAME}: malformed JSON (${error instanceof Error ? error.message : String(error)}). Restore a valid manifest before retrying.`
    );
  }

  try {
    return parseManifest(value);
  } catch (error) {
    throw new Error(
      `Invalid ${MANIFEST_FILENAME}: ${error instanceof Error ? error.message : String(error)}. Restore a valid manifest before retrying.`
    );
  }
}

async function writeManifest(root: string, manifest: Manifest): Promise<void> {
  const manifestPath = path.join(root, MANIFEST_FILENAME);
  await mkdir(path.dirname(manifestPath), { recursive: true });
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

async function init(root: string): Promise<void> {
  const configPath = path.join(root, CONFIG_FILENAME);
  let existing: unknown;
  try {
    existing = await readJson<unknown>(configPath);
  } catch {
    existing = undefined;
  }
  if (existing) {
    parseFakrounConfig(existing);
    console.log(`Already initialized: ${CONFIG_FILENAME}`);
    return;
  }

  const detected = detectProject(root);
  if (detected.packageJsonError) {
    throw new Error(
      `Cannot read package.json: ${detected.packageJsonError}. Repair the file before initializing Fakroun UI.`
    );
  }
  const config = parseFakrounConfig({
    $schema: "./node_modules/fakroun-ui/schema.json",
    schemaVersion: CONFIG_SCHEMA_VERSION,
    registry: "bundled",
    language: detected.language,
    framework: detected.framework,
    paths: {
      components: "components",
      ui: "components/ui",
      styles: "styles/fakroun-ui",
      cssEntry: detected.cssEntry ?? defaultCssEntry(root, detected.framework),
    },
    aliases: {
      components: "@/components/*",
      ui: "@/components/ui/*",
    },
  });
  await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);
  await writeManifest(root, await readManifest(root));
  console.log(`Created ${CONFIG_FILENAME}`);
  console.log(
    `Detected ${detected.framework}, ${detected.language}, ${detected.packageManager}, ${detected.styling}`
  );
}

async function resolveComponents(
  names: string[],
  suppliedEntries?: readonly RegistryEntry[]
): Promise<RegistryComponentDescriptor[]> {
  const entries = suppliedEntries ?? (await loadRegistry()).entries;
  const components = new Map(
    entries
      .filter((entry): entry is RegistryComponentDescriptor =>
        entry.kind === "component"
      )
      .map((entry) => [entry.name, entry])
  );
  const result: RegistryComponentDescriptor[] = [];
  for (const name of names) {
    const component = components.get(name);
    if (!component) throw new Error(`Unknown component "${name}". Run fakroun-ui list.`);
    result.push(component);
  }
  return result;
}

function resolveInstallGraph(
  roots: readonly RegistryComponentDescriptor[],
  entries: readonly RegistryEntry[]
): RegistryEntry[] {
  const entriesById = new Map(entries.map((entry) => [entry.id, entry]));
  const resolved = new Map<string, RegistryEntry>();

  function visit(entry: RegistryEntry): void {
    if (resolved.has(entry.id)) return;
    resolved.set(entry.id, entry);
    const dependencies =
      entry.kind === "component"
        ? [...entry.registryDependencies, ...entry.resources]
        : entry.resourceDependencies;
    for (const id of dependencies) {
      const dependency = entriesById.get(id);
      if (!dependency) throw new Error(`Registry dependency is missing: ${id}`);
      visit(dependency);
    }
  }

  roots.forEach(visit);
  return [...resolved.values()];
}

interface PlannedFile {
  relativeTarget: string;
  absoluteTarget: string;
  contents: Buffer;
  write: boolean;
}

function integrity(contents: Uint8Array): string {
  return `sha256-${createHash("sha256").update(contents).digest("base64")}`;
}

async function planEntryFiles(
  root: string,
  entry: RegistryEntry,
  installed: InstalledEntry | undefined,
  registryDir: string,
  update: boolean,
  targetFor: (file: RegistryEntry["files"][number]) => string
): Promise<PlannedFile[]> {
  const plans: PlannedFile[] = [];
  for (const file of entry.files) {
    const relativeTarget = targetFor(file);
    const absoluteTarget = await resolveTarget(root, relativeTarget);
    const contents = await readFile(path.join(registryDir, file.source));
    const exists = await fileExists(absoluteTarget);
    let shouldWrite = !exists;

    if (exists) {
      const ownedIntegrity = installed?.files[relativeTarget];
      if (!ownedIntegrity) {
        throw new Error(
          `Conflict: ${relativeTarget} already exists and is not tracked by Fakroun UI. The file was preserved.`
        );
      }

      const current = await readFile(absoluteTarget);
      if (!verifyRegistryFileIntegrity(current, ownedIntegrity)) {
        const label = entry.kind === "resource" ? "stylesheet" : "file";
        throw new Error(
          `Refusing to overwrite modified ${label} ${relativeTarget}. Back up your changes and restore the installed version before running update.`
        );
      }

      if (!current.equals(contents)) {
        if (!update) {
          throw new Error(
            `${entry.name} is installed and unmodified, but differs from the current registry. Run fakroun-ui update ${entry.name} to refresh it.`
          );
        }
        shouldWrite = true;
      } else {
        shouldWrite = false;
      }
    }

    plans.push({ relativeTarget, absoluteTarget, contents, write: shouldWrite });
  }
  return plans;
}

function styleImportBlock(relativeStylesheetPath: string): string {
  return `${STYLE_IMPORT_START}\n@import "${relativeStylesheetPath}";\n${STYLE_IMPORT_END}`;
}

function findManagedStyleImport(
  contents: string
): { block: string; start: number; end: number } | null {
  const start = contents.indexOf(STYLE_IMPORT_START);
  const firstEnd = contents.indexOf(STYLE_IMPORT_END);
  if (start === -1 && firstEnd === -1) return null;
  if (start === -1 || firstEnd === -1 || firstEnd < start) {
    throw new Error("Fakroun UI stylesheet import markers are incomplete.");
  }
  if (
    contents.indexOf(STYLE_IMPORT_START, start + STYLE_IMPORT_START.length) !==
      -1 ||
    contents.indexOf(STYLE_IMPORT_END, firstEnd + STYLE_IMPORT_END.length) !== -1
  ) {
    throw new Error("Multiple Fakroun UI stylesheet import blocks were found.");
  }

  const end = firstEnd + STYLE_IMPORT_END.length;
  return { block: contents.slice(start, end), start, end };
}

function containsStylesheetImport(
  root: string,
  cssEntry: string,
  contents: string,
  stylesheetTarget: string
): boolean {
  const withoutComments = contents.replace(/\/\*[\s\S]*?\*\//g, "");
  const imports =
    /@import\s+(?:url\(\s*)?["']([^"']+)["']\s*\)?\s*;/gi;
  for (const match of withoutComments.matchAll(imports)) {
    const importedPath = match[1];
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(importedPath)) continue;
    const importedTarget = path.resolve(
      root,
      path.dirname(cssEntry),
      importedPath
    );
    if (importedTarget === path.resolve(root, stylesheetTarget)) return true;
  }
  return false;
}

interface CssImportPlan {
  absoluteTarget: string;
  contents: string;
  write: boolean;
  ownership?: { block: string; integrity: string };
}

async function planCssImport(
  root: string,
  config: FakrounConfig,
  stylesheetTarget: string,
  installed: InstalledEntry | undefined,
  update: boolean
): Promise<CssImportPlan> {
  const cssEntry =
    config.paths.cssEntry ?? defaultCssEntry(root, config.framework);
  const absoluteTarget = await resolveTarget(root, cssEntry);
  const original = (await fileExists(absoluteTarget))
    ? await readFile(absoluteTarget, "utf8")
    : "";
  const relativeStylesheetPath = path
    .relative(path.dirname(cssEntry), stylesheetTarget)
    .split(path.sep)
    .join("/");
  const importPath = relativeStylesheetPath.startsWith(".")
    ? relativeStylesheetPath
    : `./${relativeStylesheetPath}`;
  const nextBlock = styleImportBlock(importPath);
  const tracked = installed?.styleImports?.[cssEntry];

  if (tracked) {
    let currentBlock: ReturnType<typeof findManagedStyleImport>;
    try {
      currentBlock = findManagedStyleImport(original);
    } catch (error) {
      throw new Error(
        `Refusing to modify the CSS import in ${cssEntry}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
    if (
      !currentBlock ||
      !verifyRegistryFileIntegrity(
        Buffer.from(currentBlock.block),
        tracked.integrity
      )
    ) {
      throw new Error(
        `Refusing to change the modified Fakroun UI CSS import in ${cssEntry}. Restore its managed import block before updating components.`
      );
    }
    if (currentBlock.block === nextBlock) {
      return { absoluteTarget, contents: original, write: false, ownership: tracked };
    }
    if (!update) {
      throw new Error(
        `The configured stylesheet path changed. Run fakroun-ui update to update the import in ${cssEntry}.`
      );
    }
    const contents =
      original.slice(0, currentBlock.start) +
      nextBlock +
      original.slice(currentBlock.end);
    return {
      absoluteTarget,
      contents,
      write: true,
      ownership: { block: nextBlock, integrity: integrity(Buffer.from(nextBlock)) },
    };
  }

  if (
    containsStylesheetImport(root, cssEntry, original, stylesheetTarget)
  ) {
    return { absoluteTarget, contents: original, write: false };
  }

  const charset = original.match(/^\uFEFF?\s*@charset\s+["'][^"']+["'];\s*/i)?.[0];
  const contents = charset
    ? `${charset}${nextBlock}\n${original.slice(charset.length)}`
    : `${nextBlock}\n${original}`;
  return {
    absoluteTarget,
    contents,
    write: true,
    ownership: { block: nextBlock, integrity: integrity(Buffer.from(nextBlock)) },
  };
}

async function add(
  root: string,
  names: string[],
  update = false
): Promise<void> {
  if (names.length === 0) throw new Error("Specify at least one component.");
  const config = await readConfig(root);
  const manifest = await readManifest(root);
  const { entries } = await loadRegistry();
  const requestedComponents = await resolveComponents(names, entries);
  const installEntries = resolveInstallGraph(requestedComponents, entries);
  const components = installEntries.filter(
    (entry): entry is RegistryComponentDescriptor => entry.kind === "component"
  );
  const resources = installEntries.filter(
    (entry): entry is RegistryResourceDescriptor => entry.kind === "resource"
  );
  const registryDir = getRegistryDir();
  const changes: string[] = [];
  let manifestChanged = false;

  const resourcePlans = new Map<string, PlannedFile[]>();
  const importPlans: Array<{
    resource: RegistryResourceDescriptor;
    plan: CssImportPlan;
  }> = [];
  for (const resource of resources) {
    const installed = manifest.installed[resource.id];
    const plans = await planEntryFiles(
      root,
      resource,
      installed,
      registryDir,
      update,
      (file) =>
        path.posix.join(
          config.paths.styles,
          path.posix.basename(file.target)
        )
    );
    resourcePlans.set(resource.id, plans);
    const stylesheet = plans.find((plan) =>
      plan.relativeTarget.endsWith(".css")
    );
    if (stylesheet) {
      importPlans.push({
        resource,
        plan: await planCssImport(
          root,
          config,
          stylesheet.relativeTarget,
          installed,
          update
        ),
      });
    }
  }

  const componentPlans = new Map<string, PlannedFile[]>();
  for (const component of components) {
    componentPlans.set(
      component.id,
      await planEntryFiles(
        root,
        component,
        manifest.installed[component.id],
        registryDir,
        update,
        (file) => file.target
      )
    );
  }

  for (const [resourceId, plans] of resourcePlans) {
    const resource = resources.find((entry) => entry.id === resourceId);
    if (!resource) continue;
    for (const plan of plans) {
      if (!plan.write) continue;
      await mkdir(path.dirname(plan.absoluteTarget), { recursive: true });
      await writeFile(plan.absoluteTarget, plan.contents);
    }
    const installed = manifest.installed[resource.id];
    const nextInstalled: InstalledEntry = {
      version: resource.version,
      files: { ...installed?.files },
      styleImports: { ...installed?.styleImports },
    };
    for (const plan of plans) {
      nextInstalled.files[plan.relativeTarget] =
        integrity(plan.contents);
      if (plan.write) manifestChanged = true;
    }
    const importPlan = importPlans.find((candidate) =>
      candidate.resource.id === resource.id
    )?.plan;
    if (importPlan) {
      if (importPlan.write) {
        await mkdir(path.dirname(importPlan.absoluteTarget), { recursive: true });
        await writeFile(importPlan.absoluteTarget, importPlan.contents);
        manifestChanged = true;
      }
      const cssEntry =
        config.paths.cssEntry ?? defaultCssEntry(root, config.framework);
      if (importPlan.ownership) {
        nextInstalled.styleImports![cssEntry] = importPlan.ownership;
      }
    }
    if (JSON.stringify(installed) !== JSON.stringify(nextInstalled)) {
      manifestChanged = true;
    }
    manifest.installed[resource.id] = nextInstalled;
  }

  for (const component of components) {
    const installed = manifest.installed[component.id];
    const plans = componentPlans.get(component.id) ?? [];
    for (const plan of plans) {
      if (!plan.write) continue;
      await mkdir(path.dirname(plan.absoluteTarget), { recursive: true });
      await writeFile(plan.absoluteTarget, plan.contents);
    }
    manifest.installed[component.id] = {
      version: component.version,
      files: {
        ...installed?.files,
        ...Object.fromEntries(
          plans.map((plan) => [plan.relativeTarget, integrity(plan.contents)])
        ),
      },
    };
    const wroteFiles = plans.some((plan) => plan.write);
    if (wroteFiles || !installed) manifestChanged = true;
    changes.push(
      !wroteFiles && installed
        ? `Already installed: ${component.name}`
        : `${update && installed ? "Updated" : "Installed"}: ${component.name}`
    );
  }

  if (manifestChanged) await writeManifest(root, manifest);
  for (const plans of resourcePlans.values()) {
    for (const plan of plans) {
      if (plan.write) console.log(`Installed shared style: ${plan.relativeTarget}`);
    }
  }
  for (const { plan } of importPlans) {
    if (plan.write) {
      console.log(
        `Integrated styles in: ${
          config.paths.cssEntry ?? defaultCssEntry(root, config.framework)
        }`
      );
    }
  }
  for (const change of changes) console.log(change);
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await readFile(filePath);
    return true;
  } catch {
    return false;
  }
}

async function listComponents(): Promise<void> {
  const { entries } = await loadRegistry();
  for (const entry of entries) {
    if (entry.kind === "component") {
      console.log(`${entry.name}\t${entry.description}`);
    }
  }
}

async function info(name: string): Promise<void> {
  if (!name) throw new Error("Specify a component name.");
  const [component] = await resolveComponents([name]);
  console.log(`${component.name} v${component.version}`);
  console.log(component.description);
  console.log(`Files: ${component.files.map((file) => file.target).join(", ")}`);
  if (Object.keys(component.dependencies).length) {
    console.log(`Dependencies: ${JSON.stringify(component.dependencies)}`);
  }
  if (Object.keys(component.peerDependencies).length) {
    console.log(`Peer dependencies: ${JSON.stringify(component.peerDependencies)}`);
  }
}

async function remove(root: string, names: string[]): Promise<void> {
  if (names.length === 0) throw new Error("Specify at least one component.");
  const components = await resolveComponents(names);
  const manifest = await readManifest(root);
  for (const component of components) {
    const installed = manifest.installed[component.id];
    if (!installed) {
      console.log(`Not installed: ${component.name}`);
      continue;
    }
    for (const file of component.files) {
      const verifiedFile = await openVerifiedFileForRemoval(root, file.target);
      if (verifiedFile) {
        try {
          const contents = await verifiedFile.handle.readFile();
          if (
            !verifyRegistryFileIntegrity(
              contents,
              installed.files[file.target]
            )
          ) {
            throw new Error(
              `Refusing to remove modified file ${file.target}. Restore or edit it before removing the component.`
            );
          }
          await revalidateRemovalTarget(root, file.target, verifiedFile);
          await rm(verifiedFile.target);
        } finally {
          await verifiedFile.handle.close();
        }
      }
    }
    delete manifest.installed[component.id];
  }
  await writeManifest(root, manifest);
  console.log(`Removed: ${components.map((component) => component.name).join(", ")}`);
}

async function diff(root: string, name: string): Promise<void> {
  if (!name) throw new Error("Specify a component name.");
  const [component] = await resolveComponents([name]);
  const manifest = await readManifest(root);
  const installed = manifest.installed[component.id];
  const registryDir = getRegistryDir();

  for (const file of component.files) {
    const target = path.join(root, file.target);
    if (!(await fileExists(target))) {
      console.log(`Missing: ${file.target}`);
      continue;
    }
    const actual = await readFile(target);
    const bundled = await readFile(path.join(registryDir, file.source));
    if (actual.equals(bundled)) {
      console.log(`Unchanged: ${file.target}`);
    } else if (installed?.files[file.target]) {
      console.log(`Modified: ${file.target}`);
    } else {
      console.log(`Conflict: ${file.target} is not in the installation manifest`);
    }
  }
}

async function doctor(root: string): Promise<void> {
  const detected = detectProject(root);
  let hasValidConfig = false;
  let configError: string | null = null;
  if (existsSync(path.join(root, CONFIG_FILENAME))) {
    try {
      parseFakrounConfig(await readJson<unknown>(path.join(root, CONFIG_FILENAME)));
      hasValidConfig = true;
    } catch (error) {
      configError = error instanceof Error ? error.message : String(error);
    }
  }
  const diagnostics = getProjectDiagnostics(detected, hasValidConfig);
  if (configError) {
    diagnostics.push({
      severity: "error",
      message: `${CONFIG_FILENAME} is invalid: ${configError}`,
    });
  }

  let errors = 0;
  for (const diagnostic of diagnostics) {
    const prefix = diagnostic.severity === "error" ? "ERROR" : "WARNING";
    if (diagnostic.severity === "error") errors += 1;
    console.log(`[${prefix}] ${diagnostic.message}`);
  }
  if (errors > 0) {
    console.log(`Doctor found ${errors} error(s) and ${diagnostics.length - errors} warning(s).`);
    process.exitCode = 1;
  } else if (diagnostics.length > 0) {
    console.log(`Doctor found ${diagnostics.length} warning(s); no errors.`);
  } else {
    console.log("Fakroun UI project looks healthy.");
  }
}

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);
  const root = findProjectRoot(process.cwd());
  if (!command || command === "help" || command === "--help") {
    console.log(usage());
    return;
  }
  if (command === "init") return init(root);
  if (command === "add") return add(root, args);
  if (command === "list") return listComponents();
  if (command === "info") return info(args[0]);
  if (command === "remove") return remove(root, args);
  if (command === "doctor") return doctor(root);
  if (command === "diff") return diff(root, args[0]);
  if (command === "update") return add(root, args, true);
  throw new Error(`Unknown command "${command}".\n\n${usage()}`);
}

main().catch((error) => {
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
