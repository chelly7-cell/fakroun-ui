import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { test } from "node:test";
import os from "node:os";
import path from "node:path";
import { detectProject } from "../src/project/detect.js";
import { getProjectDiagnostics } from "../src/project/doctor.js";

async function createProject(
  packageJson?: Record<string, unknown>
): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "fakroun-detect-"));
  if (packageJson) {
    await writeFile(
      path.join(root, "package.json"),
      `${JSON.stringify(packageJson, null, 2)}\n`
    );
  }
  return root;
}

test("detects Tailwind v4, Tailwind v3, plain CSS, and unknown styling", async () => {
  const roots: string[] = [];
  try {
    const tailwindV4 = await createProject({
      dependencies: { tailwindcss: "^4.3.3" },
    });
    roots.push(tailwindV4);
    await mkdir(path.join(tailwindV4, "app"));
    await writeFile(
      path.join(tailwindV4, "app", "globals.css"),
      '@import "tailwindcss";\n'
    );
    assert.equal(detectProject(tailwindV4).styling, "tailwind-v4");

    const tailwindV3 = await createProject({
      devDependencies: { tailwindcss: "^3.4.17" },
    });
    roots.push(tailwindV3);
    await writeFile(
      path.join(tailwindV3, "tailwind.config.ts"),
      "export default {};\n"
    );
    assert.equal(detectProject(tailwindV3).styling, "tailwind-v3");

    const plainCss = await createProject();
    roots.push(plainCss);
    await mkdir(path.join(plainCss, "src"));
    await writeFile(path.join(plainCss, "src", "index.css"), "body {}\n");
    assert.equal(detectProject(plainCss).styling, "plain-css");

    const unknown = await createProject({
      devDependencies: { tailwindcss: ">=3.0.0" },
    });
    roots.push(unknown);
    await writeFile(path.join(unknown, "styles.css"), "body {}\n");
    assert.equal(detectProject(unknown).styling, "unknown");

    const tailwindWithoutDependency = await createProject();
    roots.push(tailwindWithoutDependency);
    await writeFile(
      path.join(tailwindWithoutDependency, "styles.css"),
      '@import "tailwindcss";\n'
    );
    await writeFile(
      path.join(tailwindWithoutDependency, "tailwind.config.js"),
      "module.exports = {};\n"
    );
    assert.equal(detectProject(tailwindWithoutDependency).styling, "unknown");
  } finally {
    await Promise.all(
      roots.map((root) => rm(root, { recursive: true, force: true }))
    );
  }
});

test("reports missing, incompatible, and compatible React dependencies", async () => {
  const roots: string[] = [];
  try {
    const missing = await createProject({ dependencies: { react: "^19.0.0" } });
    roots.push(missing);
    const missingDiagnostics = getProjectDiagnostics(
      detectProject(missing),
      false
    );
    assert.ok(
      missingDiagnostics.some(
        ({ severity, message }) =>
          severity === "error" && message.includes("Missing react-dom")
      )
    );
    assert.ok(
      missingDiagnostics.some(({ message }) =>
        message.includes("npm install react react-dom")
      )
    );

    const mismatched = await createProject({
      dependencies: { react: "^19.0.0", "react-dom": "^18.0.0" },
    });
    roots.push(mismatched);
    assert.ok(
      getProjectDiagnostics(detectProject(mismatched), true).some(
        ({ severity, message }) =>
          severity === "error" && message.includes("different major versions")
      )
    );

    const compatible = await createProject({
      dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" },
    });
    roots.push(compatible);
    assert.ok(
      getProjectDiagnostics(detectProject(compatible), true).every(
        ({ severity }) => severity !== "error"
      )
    );

    const installedMismatch = await createProject({
      dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" },
    });
    roots.push(installedMismatch);
    await mkdir(path.join(installedMismatch, "node_modules", "react"), {
      recursive: true,
    });
    await mkdir(path.join(installedMismatch, "node_modules", "react-dom"), {
      recursive: true,
    });
    await writeFile(
      path.join(installedMismatch, "node_modules", "react", "package.json"),
      '{"version":"19.0.0"}\n'
    );
    await writeFile(
      path.join(installedMismatch, "node_modules", "react-dom", "package.json"),
      '{"version":"18.0.0"}\n'
    );
    assert.ok(
      getProjectDiagnostics(detectProject(installedMismatch), true).some(
        ({ severity, message }) =>
          severity === "error" && message.includes("different major versions")
      )
    );

    const empty = await createProject();
    roots.push(empty);
    const emptyDiagnostics = getProjectDiagnostics(detectProject(empty), false);
    assert.ok(emptyDiagnostics.some(({ message }) => message.includes("No package.json")));
  } finally {
    await Promise.all(
      roots.map((root) => rm(root, { recursive: true, force: true }))
    );
  }
});
