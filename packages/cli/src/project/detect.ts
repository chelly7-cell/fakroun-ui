import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import semver from "semver";
import type { ProjectFramework, ProjectLanguage } from "./config-schema.js";

export type StylingFramework =
  | "tailwind-v4"
  | "tailwind-v3"
  | "plain-css"
  | "unknown";

export interface DetectedProject {
  framework: ProjectFramework;
  language: ProjectLanguage;
  reactVersion: string | null;
  reactDomVersion: string | null;
  nextVersion: string | null;
  installedReactVersion: string | null;
  installedReactDomVersion: string | null;
  installedNextVersion: string | null;
  packageManager: "npm" | "pnpm" | "yarn" | "bun" | "unknown";
  cssEntry: string | null;
  styling: StylingFramework;
  hasPackageJson: boolean;
  packageJsonError: string | null;
}

interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  postcss?: unknown;
}

function readInstalledVersion(root: string, packageName: string): string | null {
  const packagePath = path.join(root, "node_modules", packageName, "package.json");
  if (!existsSync(packagePath)) return null;

  const packageJson = JSON.parse(readFileSync(packagePath, "utf8")) as {
    version?: unknown;
  };
  return typeof packageJson.version === "string" ? packageJson.version : null;
}

function isEntirelyWithinMajor(range: string, major: number): boolean {
  const parsed = semver.validRange(range);
  return (
    parsed !== null &&
    semver.subset(parsed, `>=${major}.0.0 <${major + 1}.0.0`)
  );
}

function hasTailwindConfiguration(
  root: string,
  packageJson: PackageJson
): boolean {
  const configFiles = [
    "tailwind.config.js",
    "tailwind.config.cjs",
    "tailwind.config.mjs",
    "tailwind.config.ts",
    "tailwind.config.cts",
    "tailwind.config.mts",
  ];
  if (configFiles.some((file) => existsSync(path.join(root, file)))) {
    return true;
  }

  const postCssFiles = [
    "postcss.config.js",
    "postcss.config.cjs",
    "postcss.config.mjs",
    "postcss.config.ts",
  ];
  const postCssConfig = postCssFiles
    .map((file) => path.join(root, file))
    .find((file) => existsSync(file));
  if (
    postCssConfig &&
    /tailwindcss|@tailwindcss\/postcss/i.test(
      readFileSync(postCssConfig, "utf8")
    )
  ) {
    return true;
  }

  return /tailwindcss|@tailwindcss\/postcss/i.test(
    JSON.stringify(packageJson.postcss ?? {})
  );
}

export function detectProject(root: string): DetectedProject {
  const packagePath = path.join(root, "package.json");
  const hasPackageJson = existsSync(packagePath);
  let packageJson: PackageJson = {};
  let packageJsonError: string | null = null;
  if (hasPackageJson) {
    try {
      packageJson = JSON.parse(readFileSync(packagePath, "utf8")) as PackageJson;
    } catch (error) {
      packageJsonError =
        error instanceof Error ? error.message : String(error);
    }
  }
  const dependencies = {
    ...packageJson.devDependencies,
    ...packageJson.dependencies,
  };

  const framework: ProjectFramework =
    existsSync(path.join(root, "app")) ||
    existsSync(path.join(root, "pages")) ||
    dependencies.next
      ? "nextjs"
      : "react";
  const language: ProjectLanguage = existsSync(path.join(root, "tsconfig.json"))
    ? "typescript"
    : "javascript";

  let packageManager: DetectedProject["packageManager"] = "unknown";
  if (existsSync(path.join(root, "pnpm-lock.yaml"))) packageManager = "pnpm";
  else if (existsSync(path.join(root, "yarn.lock"))) packageManager = "yarn";
  else if (
    existsSync(path.join(root, "bun.lock")) ||
    existsSync(path.join(root, "bun.lockb"))
  ) packageManager = "bun";
  else if (existsSync(path.join(root, "package-lock.json"))) packageManager = "npm";

  const cssCandidates = [
    "app/globals.css",
    "src/app/globals.css",
    "src/styles/globals.css",
    "src/index.css",
    "src/styles.css",
    "styles.css",
  ];
  const cssEntry =
    cssCandidates.find((candidate) =>
      existsSync(path.join(root, candidate))
    ) ?? null;
  const tailwindVersion = dependencies.tailwindcss;
  const hasTailwindConfig = hasTailwindConfiguration(root, packageJson);
  const cssUsesTailwind =
    cssEntry !== null &&
    /@tailwind\b|@import\s+["']tailwindcss["']/i.test(
      readFileSync(path.join(root, cssEntry), "utf8")
    );
  let styling: StylingFramework = "unknown";
  if (tailwindVersion && isEntirelyWithinMajor(tailwindVersion, 4)) {
    styling = "tailwind-v4";
  } else if (tailwindVersion && isEntirelyWithinMajor(tailwindVersion, 3)) {
    styling = "tailwind-v3";
  } else if (
    !tailwindVersion &&
    cssEntry &&
    !hasTailwindConfig &&
    !cssUsesTailwind
  ) {
    styling = "plain-css";
  }

  return {
    framework,
    language,
    reactVersion: dependencies.react ?? null,
    reactDomVersion: dependencies["react-dom"] ?? null,
    nextVersion: dependencies.next ?? null,
    installedReactVersion: readInstalledVersion(root, "react"),
    installedReactDomVersion: readInstalledVersion(root, "react-dom"),
    installedNextVersion: readInstalledVersion(root, "next"),
    packageManager,
    cssEntry,
    styling,
    hasPackageJson,
    packageJsonError,
  };
}
