import semver from "semver";
import {
  REACT_COMPATIBILITY_RANGE,
} from "../registry/schema.js";
import type { DetectedProject } from "./detect.js";

export type DiagnosticSeverity = "error" | "warning";

export interface ProjectDiagnostic {
  severity: DiagnosticSeverity;
  message: string;
}

function addCommand(project: DetectedProject, packages: string): string {
  switch (project.packageManager) {
    case "pnpm":
      return `pnpm add ${packages}`;
    case "yarn":
      return `yarn add ${packages}`;
    case "bun":
      return `bun add ${packages}`;
    default:
      return `npm install ${packages}`;
  }
}

function installCommand(project: DetectedProject): string {
  return addCommand(project, "react react-dom");
}

function effectiveVersion(declared: string, installed: string | null): string | null {
  if (installed && semver.valid(installed)) return installed;
  const range = semver.validRange(declared);
  return range ? semver.minVersion(range)?.version ?? null : null;
}

export function getProjectDiagnostics(
  project: DetectedProject,
  hasValidConfig: boolean
): ProjectDiagnostic[] {
  const diagnostics: ProjectDiagnostic[] = [];

  if (!project.hasPackageJson) {
    diagnostics.push({
      severity: "warning",
      message: "No package.json found. Initialize a project before installing dependencies.",
    });
  } else if (project.packageJsonError) {
    diagnostics.push({
      severity: "error",
      message: `Cannot read package.json: ${project.packageJsonError}. Repair the file before running init or installing components.`,
    });
  } else {
    const packages = [
      {
        name: "react",
        declared: project.reactVersion,
        installed: project.installedReactVersion,
      },
      {
        name: "react-dom",
        declared: project.reactDomVersion,
        installed: project.installedReactDomVersion,
      },
    ];

    for (const dependency of packages) {
      if (!dependency.declared) {
        diagnostics.push({
          severity: "error",
          message: `Missing ${dependency.name} dependency. Install both packages with: ${installCommand(project)}.`,
        });
        continue;
      }

      const range = semver.validRange(dependency.declared);
      if (!range) {
        diagnostics.push({
          severity: "error",
          message: `Cannot parse the declared ${dependency.name} version "${dependency.declared}". Use a valid semver range.`,
        });
      } else if (!semver.subset(range, REACT_COMPATIBILITY_RANGE)) {
        diagnostics.push({
          severity: "error",
          message: `${dependency.name} range "${dependency.declared}" is outside the supported React range ${REACT_COMPATIBILITY_RANGE}.`,
        });
      }

      if (dependency.installed && semver.valid(dependency.installed)) {
        if (!semver.satisfies(dependency.installed, REACT_COMPATIBILITY_RANGE)) {
          diagnostics.push({
            severity: "error",
            message: `Installed ${dependency.name} ${dependency.installed} is outside the supported React range ${REACT_COMPATIBILITY_RANGE}.`,
          });
        }
        if (range && !semver.satisfies(dependency.installed, range)) {
          diagnostics.push({
            severity: "error",
            message: `Installed ${dependency.name} ${dependency.installed} does not satisfy the declared range "${dependency.declared}".`,
          });
        }
      }

      if (project.framework === "nextjs") {
        if (!project.nextVersion) {
          diagnostics.push({
            severity: "error",
            message: `Missing next dependency for this Next.js project. Install it with: ${addCommand(project, "next")}.`,
          });
        } else if (!project.installedNextVersion) {
          diagnostics.push({
            severity: "warning",
            message: "next is declared but not installed in node_modules. Run your package manager's install command.",
          });
        }
      }

      if (!dependency.installed) {
        diagnostics.push({
          severity: "warning",
          message: `${dependency.name} is declared but not installed in node_modules. Run your package manager's install command.`,
        });
      }
    }

    if (project.reactVersion && project.reactDomVersion) {
      const react = effectiveVersion(
        project.reactVersion,
        project.installedReactVersion
      );
      const reactDom = effectiveVersion(
        project.reactDomVersion,
        project.installedReactDomVersion
      );

      if (react && reactDom && semver.major(react) !== semver.major(reactDom)) {
        diagnostics.push({
          severity: "error",
          message: `React ${react} and React DOM ${reactDom} have different major versions. Install matching React and React DOM versions.`,
        });
      }
    }
  }

  if (!hasValidConfig) {
    diagnostics.push({
      severity: "warning",
      message: "Fakroun UI is not initialized. Run fakroun-ui init.",
    });
  }

  if (project.styling === "unknown") {
    diagnostics.push({
      severity: "warning",
      message: "Styling setup could not be determined. Configure Tailwind CSS or add a CSS entry file; no styling framework was assumed.",
    });
  }

  return diagnostics;
}
