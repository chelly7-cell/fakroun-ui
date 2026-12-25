import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { constants } from "node:fs";
import {
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  readlink,
  rename,
  rm,
  stat,
  symlink,
  utimes,
  writeFile,
} from "node:fs/promises";
import { test } from "node:test";
import os from "node:os";
import path from "node:path";
import { verifyRegistryFileIntegrity } from "../src/registry/loader.js";
import {
  openNoFollowForRead,
  openVerifiedFileForRemoval,
  revalidateRemovalTarget,
} from "../src/project/safe-filesystem.js";

const cliPath = path.resolve("dist", "cli.js");

function runCli(cwd: string, ...args: string[]) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    cwd,
    encoding: "utf8",
  });
}

async function createConsumer(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "fakroun-consumer-"));
  await writeFile(
    path.join(root, "package.json"),
    `${JSON.stringify(
      {
        name: "temporary-consumer",
        private: true,
        dependencies: {
          next: "^16.5.2",
          react: "^19.3.1",
          "react-dom": "^19.3.1",
          tailwindcss: "^4.3.3",
        },
        devDependencies: {
          "@types/node": "^20.0.0",
          "@types/react": "^19.0.0",
          "@types/react-dom": "^19.0.0",
          typescript: "^5.0.0",
        },
      },
      null,
      2
    )}\n`
  );
  await writeFile(
    path.join(root, "tsconfig.json"),
    `${JSON.stringify(
      {
        compilerOptions: {
          target: "ES2020",
          lib: ["dom", "dom.iterable", "esnext"],
          skipLibCheck: true,
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          module: "esnext",
          moduleResolution: "bundler",
          jsx: "preserve",
          baseUrl: ".",
          paths: { "@/*": ["./*"] },
        },
        include: ["app/**/*.tsx", "components/**/*.tsx"],
      },
      null,
      2
    )}\n`
  );
  await mkdir(path.join(root, "app"));
  await writeFile(
    path.join(root, "app", "globals.css"),
    "body { margin: 0; }\n"
  );
  await writeFile(
    path.join(root, "app", "layout.tsx"),
    `import "./globals.css";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`
  );
  const nodeModules = path.join(root, "node_modules");
  await mkdir(nodeModules);
  const dependencyRoot = path.resolve("..", "..", "node_modules");
  for (const dependency of [
    "next",
    "react",
    "react-dom",
    "tailwindcss",
    "typescript",
  ]) {
    await symlink(
      path.join(dependencyRoot, dependency),
      path.join(nodeModules, dependency),
      process.platform === "win32" ? "junction" : "dir"
    );
  }
  const typeRoot = path.join(nodeModules, "@types");
  await mkdir(typeRoot);
  for (const dependency of ["node", "react", "react-dom"]) {
    await symlink(
      path.join(dependencyRoot, "@types", dependency),
      path.join(typeRoot, dependency),
      process.platform === "win32" ? "junction" : "dir"
    );
  }
  return root;
}

async function assertInvalidManifestPreserved(
  manifestContents: string,
  command: string[],
  expectedError: RegExp
): Promise<void> {
  const root = await createConsumer();
  try {
    assert.equal(runCli(root, "init").status, 0);
    assert.equal(runCli(root, "add", "button").status, 0);
    const componentPath = path.join(root, "components", "ui", "button.tsx");
    const componentContents = await readFile(componentPath);
    const manifestPath = path.join(root, ".fakroun-ui", "manifest.json");
    const invalidBytes = Buffer.from(manifestContents);
    await writeFile(manifestPath, invalidBytes);

    const result = runCli(root, ...command);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, expectedError);
    assert.match(result.stderr, /Restore a valid manifest before retrying/);
    assert.deepEqual(await readFile(manifestPath), invalidBytes);
    assert.deepEqual(await readFile(componentPath), componentContents);
    if (command[0] === "add") {
      await assert.rejects(
        readFile(path.join(root, "components", "ui", `${command[1]}.tsx`))
      );
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test("installs and typechecks components with integrated styles in a consumer project", async () => {
  const root = await createConsumer();
  try {
    const init = runCli(root, "init", "--yes");
    assert.equal(init.status, 0, init.stderr);
    assert.match(init.stdout, /tailwind-v4/);
    const config = JSON.parse(
      await readFile(path.join(root, "fakroun-ui.json"), "utf8")
    );
    assert.equal(config.framework, "nextjs");
    assert.equal(config.language, "typescript");

    const firstAdd = runCli(root, "add", "button");
    assert.equal(firstAdd.status, 0, firstAdd.stderr);
    assert.match(firstAdd.stdout, /Installed shared style: styles\/fakroun-ui\/components\.css/);
    assert.match(firstAdd.stdout, /Integrated styles in: app\/globals\.css/);
    assert.match(firstAdd.stdout, /Installed: button/);
    const componentPath = path.join(root, "components", "ui", "button.tsx");
    const originalContents = await readFile(componentPath);
    const manifest = JSON.parse(
      await readFile(
        path.join(root, ".fakroun-ui", "manifest.json"),
        "utf8"
      )
    );
    const integrity =
      manifest.installed["fakroun-ui:component/button"].files[
        "components/ui/button.tsx"
      ];
    assert.equal(verifyRegistryFileIntegrity(originalContents, integrity), true);
    const stylePath = path.join(
      root,
      "styles",
      "fakroun-ui",
      "components.css"
    );
    const styleContents = await readFile(stylePath);
    assert.match(styleContents.toString("utf8"), /\.fui-button--default\s*\{/);
    assert.match(styleContents.toString("utf8"), /--fui-accent:/);
    const styleRecord =
      manifest.installed["fakroun-ui:resource/styles/components"];
    assert.equal(
      verifyRegistryFileIntegrity(
        styleContents,
        styleRecord.files["styles/fakroun-ui/components.css"]
      ),
      true
    );
    const globalCss = await readFile(
      path.join(root, "app", "globals.css"),
      "utf8"
    );
    assert.match(
      globalCss,
      /@import "\.\.\/styles\/fakroun-ui\/components\.css";/
    );
    assert.match(
      globalCss,
      /fakroun-ui: managed component styles start/
    );

    for (const component of ["input", "card", "dialog"]) {
      const result = runCli(root, "add", component);
      assert.equal(result.status, 0, result.stderr);
    }
    for (const component of ["button", "input", "card", "dialog"]) {
      assert.ok(
        await readFile(
          path.join(root, "components", "ui", `${component}.tsx`)
        )
      );
    }
    const afterAdditionalComponents = await readFile(
      path.join(root, "app", "globals.css"),
      "utf8"
    );
    assert.equal(
      afterAdditionalComponents.match(
        /@import "\.\.\/styles\/fakroun-ui\/components\.css";/g
      )?.length,
      1
    );
    const installedStyles = JSON.parse(
      await readFile(path.join(root, ".fakroun-ui", "manifest.json"), "utf8")
    ).installed["fakroun-ui:resource/styles/components"];
    assert.equal(
      Object.keys(installedStyles.files).filter((file) =>
        file.endsWith("components.css")
      ).length,
      1
    );

    await writeFile(
      path.join(root, "app", "page.tsx"),
      `import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function Page() {
  return (
    <main>
      <Button>Continue</Button>
      <Input aria-label="Name" placeholder="Name" />
      <Card><CardContent><CardTitle>Profile</CardTitle></CardContent></Card>
      <Dialog trigger="Open dialog" title="Dialog title">Dialog content</Dialog>
    </main>
  );
}
`
    );

    const tsc = spawnSync(
      process.execPath,
      [path.join(root, "node_modules", "typescript", "bin", "tsc"), "--noEmit"],
      { cwd: root, encoding: "utf8" }
    );
    assert.equal(tsc.status, 0, `${tsc.stdout}\n${tsc.stderr}`);

    const oldTime = new Date("2020-01-01T00:00:00.000Z");
    await utimes(componentPath, oldTime, oldTime);
    const beforeRepeat = await stat(componentPath);
    const doctor = runCli(root, "doctor");
    assert.equal(doctor.status, 0, doctor.stdout);
    assert.doesNotMatch(doctor.stdout, /\[ERROR\]/);
    assert.match(doctor.stdout, /project looks healthy/);
    const list = runCli(root, "list");
    assert.equal(list.status, 0, list.stderr);
    assert.match(list.stdout, /button\t/);

    const secondAdd = runCli(root, "add", "button");
    assert.equal(secondAdd.status, 0, secondAdd.stderr);
    assert.match(secondAdd.stdout, /Already installed: button/);
    assert.deepEqual(await readFile(componentPath), originalContents);
    assert.equal((await stat(componentPath)).mtimeMs, beforeRepeat.mtimeMs);
    assert.equal(
      (await readFile(path.join(root, "styles", "fakroun-ui", "components.css"))).length,
      styleContents.length
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("refuses a modified owned file and preserves the developer changes", async () => {
  const root = await createConsumer();
  try {
    assert.equal(runCli(root, "init").status, 0);
    assert.equal(runCli(root, "add", "button").status, 0);
    const componentPath = path.join(root, "components", "ui", "button.tsx");
    await writeFile(componentPath, Buffer.concat([
      await readFile(componentPath),
      Buffer.from("\n// developer change\n"),
    ]));
    const modifiedContents = await readFile(componentPath);

    const result = runCli(root, "add", "button");
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Refusing to overwrite modified file/);
    assert.match(result.stderr, /restore the installed version before running update/);
    assert.deepEqual(await readFile(componentPath), modifiedContents);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reports and preserves an existing untracked component file", async () => {
  const root = await createConsumer();
  try {
    assert.equal(runCli(root, "init").status, 0);
    const componentPath = path.join(root, "components", "ui", "button.tsx");
    await mkdir(path.dirname(componentPath), { recursive: true });
    const userContents = Buffer.from("owned by the consumer\n");
    await writeFile(componentPath, userContents);

    const result = runCli(root, "add", "button");
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Conflict: components\/ui\/button\.tsx/);
    assert.match(result.stderr, /The file was preserved/);
    assert.deepEqual(await readFile(componentPath), userContents);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("refuses a modified shared stylesheet and preserves the changes", async () => {
  const root = await createConsumer();
  try {
    assert.equal(runCli(root, "init").status, 0);
    assert.equal(runCli(root, "add", "button").status, 0);
    const stylesheet = path.join(
      root,
      "styles",
      "fakroun-ui",
      "components.css"
    );
    await writeFile(
      stylesheet,
      Buffer.concat([await readFile(stylesheet), Buffer.from("\n/* consumer */\n")])
    );
    const modifiedCss = await readFile(stylesheet);

    const result = runCli(root, "add", "input");
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Refusing to overwrite modified stylesheet/);
    assert.deepEqual(await readFile(stylesheet), modifiedCss);
    await assert.rejects(
      readFile(path.join(root, "components", "ui", "input.tsx"))
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reports and preserves an existing untracked stylesheet", async () => {
  const root = await createConsumer();
  try {
    assert.equal(runCli(root, "init").status, 0);
    const stylesheet = path.join(
      root,
      "styles",
      "fakroun-ui",
      "components.css"
    );
    await mkdir(path.dirname(stylesheet), { recursive: true });
    const consumerCss = Buffer.from("/* consumer styles */\n");
    await writeFile(stylesheet, consumerCss);

    const result = runCli(root, "add", "button");
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Conflict: styles\/fakroun-ui\/components\.css/);
    assert.deepEqual(await readFile(stylesheet), consumerCss);
    await assert.rejects(
      readFile(path.join(root, "components", "ui", "button.tsx"))
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("refuses stylesheet targets that traverse a symlink", async () => {
  const root = await createConsumer();
  const outside = await mkdtemp(path.join(os.tmpdir(), "fakroun-outside-"));
  try {
    assert.equal(runCli(root, "init").status, 0);
    const stylesDirectory = path.join(root, "styles");
    await mkdir(stylesDirectory);
    await symlink(
      outside,
      path.join(stylesDirectory, "fakroun-ui"),
      process.platform === "win32" ? "junction" : "dir"
    );
    const preservedFile = path.join(outside, "components.css");
    await writeFile(preservedFile, "/* consumer-owned */\n");
    const before = await readFile(preservedFile);

    const result = runCli(root, "add", "button");
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Unsafe registry target traverses a symbolic link/);
    assert.deepEqual(await readFile(preservedFile), before);
    await assert.rejects(
      readFile(path.join(root, "components", "ui", "button.tsx"))
    );
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test("refuses a modified managed CSS import and preserves the changes", async () => {
  const root = await createConsumer();
  try {
    assert.equal(runCli(root, "init").status, 0);
    assert.equal(runCli(root, "add", "button").status, 0);
    const cssEntryPath = path.join(root, "app", "globals.css");
    const original = await readFile(cssEntryPath, "utf8");
    const modified = original.replace(
      "../styles/fakroun-ui/components.css",
      "../styles/fakroun-ui/custom.css"
    );
    await writeFile(cssEntryPath, modified);

    const result = runCli(root, "add", "input");
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Refusing to change the modified Fakroun UI CSS import/);
    assert.equal(await readFile(cssEntryPath, "utf8"), modified);
    await assert.rejects(
      readFile(path.join(root, "components", "ui", "input.tsx"))
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("installs shared CSS to the configured path", async () => {
  const root = await createConsumer();
  try {
    assert.equal(runCli(root, "init").status, 0);
    const configPath = path.join(root, "fakroun-ui.json");
    const config = JSON.parse(await readFile(configPath, "utf8"));
    config.paths.styles = "src/theme/fakroun-ui";
    await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);

    const result = runCli(root, "add", "button");
    assert.equal(result.status, 0, result.stderr);
    assert.ok(
      await readFile(
        path.join(root, "src", "theme", "fakroun-ui", "components.css")
      )
    );
    const cssEntry = await readFile(
      path.join(root, "app", "globals.css"),
      "utf8"
    );
    assert.match(
      cssEntry,
      /@import "\.\.\/src\/theme\/fakroun-ui\/components\.css";/
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("handles an empty directory without crashing", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "fakroun-empty-"));
  try {
    const doctor = runCli(root, "doctor");
    assert.equal(doctor.status, 0, doctor.stderr);
    assert.match(doctor.stdout, /\[WARNING\] No package\.json found/);

    const init = runCli(root, "init", "--yes");
    assert.equal(init.status, 0, init.stderr);
    assert.match(init.stdout, /Detected react, javascript, unknown, unknown/);
    assert.ok(
      JSON.parse(
        await readFile(path.join(root, "fakroun-ui.json"), "utf8")
      )
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("removes a managed component and preserves the shared stylesheet", async () => {
  const root = await createConsumer();
  try {
    assert.equal(runCli(root, "init").status, 0);
    assert.equal(runCli(root, "add", "button").status, 0);

    const result = runCli(root, "remove", "button");
    assert.equal(result.status, 0, result.stderr);
    await assert.rejects(
      readFile(path.join(root, "components", "ui", "button.tsx"))
    );
    assert.ok(
      await readFile(
        path.join(root, "styles", "fakroun-ui", "components.css")
      )
    );
    const manifest = JSON.parse(
      await readFile(path.join(root, ".fakroun-ui", "manifest.json"), "utf8")
    );
    assert.equal(
      manifest.installed["fakroun-ui:component/button"],
      undefined
    );
    assert.ok(manifest.installed["fakroun-ui:resource/styles/components"]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("malformed JSON manifests fail safely without changing installed files", async () => {
  await assertInvalidManifestPreserved(
    "{ malformed",
    ["remove", "button"],
    /Invalid \.fakroun-ui\/manifest\.json: malformed JSON/
  );
});

test("invalid manifest roots fail safely without writing component files", async () => {
  await assertInvalidManifestPreserved(
    JSON.stringify([]),
    ["add", "input"],
    /manifest: expected an object/
  );
});

test("invalid installed entries fail safely without deleting component files", async () => {
  await assertInvalidManifestPreserved(
    JSON.stringify({
      schemaVersion: 1,
      installed: { "fakroun-ui:component/button": null },
    }),
    ["remove", "button"],
    /manifest\.installed\.fakroun-ui:component\/button: expected an object/
  );
});

test("invalid manifest integrity fails safely without deleting component files", async () => {
  await assertInvalidManifestPreserved(
    JSON.stringify({
      schemaVersion: 1,
      installed: {
        "fakroun-ui:component/button": {
          version: "0.1.0",
          files: { "components/ui/button.tsx": "sha256-not-base64" },
        },
      },
    }),
    ["remove", "button"],
    /expected canonical SHA-256 SRI integrity/
  );
});

test("update rejects malformed manifests without changing manifest or component bytes", async () => {
  await assertInvalidManifestPreserved(
    "{ malformed",
    ["update", "button"],
    /Invalid \.fakroun-ui\/manifest\.json: malformed JSON/
  );
});

test("update rejects structurally invalid manifests without changing installed files", async () => {
  await assertInvalidManifestPreserved(
    JSON.stringify({
      schemaVersion: 1,
      installed: { "fakroun-ui:component/button": null },
    }),
    ["update", "button"],
    /manifest\.installed\.fakroun-ui:component\/button: expected an object/
  );
});

test("update rejects canonical Base64 with the wrong SHA-256 digest length", async () => {
  await assertInvalidManifestPreserved(
    JSON.stringify({
      schemaVersion: 1,
      installed: {
        "fakroun-ui:component/button": {
          version: "0.1.0",
          files: {
            "components/ui/button.tsx": `sha256-${Buffer.alloc(31).toString("base64")}`,
          },
        },
      },
    }),
    ["update", "button"],
    /expected canonical SHA-256 SRI integrity/
  );
});

test("rejects removal through a Windows Junction and succeeds after restoration", {
  skip: process.platform !== "win32",
}, async () => {
  const root = await createConsumer();
  const outside = await mkdtemp(path.join(os.tmpdir(), "fakroun-remove-outside-"));
  try {
    assert.equal(runCli(root, "init").status, 0);
    assert.equal(runCli(root, "add", "button").status, 0);

    const uiDirectory = path.join(root, "components", "ui");
    const originalUiDirectory = path.join(root, "components", "ui-original");
    const externalButton = path.join(outside, "button.tsx");
    const originalButton = await readFile(path.join(uiDirectory, "button.tsx"));
    await writeFile(externalButton, originalButton);
    await rename(uiDirectory, originalUiDirectory);
    await symlink(outside, uiDirectory, "junction");

    const rejected = runCli(root, "remove", "button");
    assert.notEqual(rejected.status, 0);
    assert.match(
      rejected.stderr,
      /Unsafe registry target traverses a symbolic link/
    );
    assert.deepEqual(await readFile(externalButton), originalButton);
    assert.ok(
      JSON.parse(
        await readFile(path.join(root, ".fakroun-ui", "manifest.json"), "utf8")
      ).installed["fakroun-ui:component/button"]
    );

    await rm(uiDirectory, { recursive: true, force: true });
    await rename(originalUiDirectory, uiDirectory);

    const restored = runCli(root, "remove", "button");
    assert.equal(restored.status, 0, restored.stderr);
    await assert.rejects(readFile(path.join(uiDirectory, "button.tsx")));
    assert.deepEqual(await readFile(externalButton), originalButton);
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test("rejects removal through a symbolic-link parent and preserves external bytes", async (t) => {
  const root = await createConsumer();
  const outside = await mkdtemp(path.join(os.tmpdir(), "fakroun-remove-outside-"));
  try {
    assert.equal(runCli(root, "init").status, 0);
    assert.equal(runCli(root, "add", "button").status, 0);

    const uiDirectory = path.join(root, "components", "ui");
    const originalUiDirectory = path.join(root, "components", "ui-original");
    const externalButton = path.join(outside, "button.tsx");
    const originalButton = await readFile(path.join(uiDirectory, "button.tsx"));
    await writeFile(externalButton, originalButton);
    await rename(uiDirectory, originalUiDirectory);
    try {
      await symlink(outside, uiDirectory, "dir");
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined;
      if (code === "EPERM" || code === "EACCES" || code === "ENOTSUP") {
        t.skip(`Directory symlinks are unavailable: ${String(code)}`);
        return;
      }
      throw error;
    }

    const rejected = runCli(root, "remove", "button");
    assert.notEqual(rejected.status, 0);
    assert.match(
      rejected.stderr,
      /Unsafe registry target traverses a symbolic link/
    );
    assert.deepEqual(await readFile(externalButton), originalButton);
    assert.ok(await lstat(uiDirectory));
    assert.equal((await readlink(uiDirectory)), outside);
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test("rejects a direct symlink removal target and preserves external bytes", async (t) => {
  const root = await createConsumer();
  const outside = await mkdtemp(path.join(os.tmpdir(), "fakroun-remove-outside-"));
  try {
    assert.equal(runCli(root, "init").status, 0);
    assert.equal(runCli(root, "add", "button").status, 0);

    const componentPath = path.join(root, "components", "ui", "button.tsx");
    const backupPath = path.join(root, "components", "ui", "button-original.tsx");
    const externalButton = path.join(outside, "button.tsx");
    const originalButton = await readFile(componentPath);
    await writeFile(externalButton, originalButton);
    await rename(componentPath, backupPath);
    try {
      await symlink(externalButton, componentPath, "file");
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined;
      if (code === "EPERM" || code === "EACCES" || code === "ENOTSUP") {
        await rename(backupPath, componentPath);
        t.skip(`File symlinks are unavailable: ${String(code)}`);
        return;
      }
      throw error;
    }

    const rejected = runCli(root, "remove", "button");
    assert.notEqual(rejected.status, 0);
    assert.match(
      rejected.stderr,
      /Unsafe registry target traverses a symbolic link/
    );
    assert.deepEqual(await readFile(externalButton), originalButton);
    assert.ok((await lstat(componentPath)).isSymbolicLink());

    await rm(componentPath, { force: true });
    await rename(backupPath, componentPath);
    const restored = runCli(root, "remove", "button");
    assert.equal(restored.status, 0, restored.stderr);
    assert.deepEqual(await readFile(externalButton), originalButton);
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test("the no-follow open primitive rejects a symlink target where supported", {
  skip: typeof constants.O_NOFOLLOW !== "number",
}, async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "fakroun-no-follow-"));
  const externalFile = path.join(root, "external.tsx");
  const symlinkPath = path.join(root, "component.tsx");
  try {
    const externalBytes = Buffer.from("external component bytes\n");
    await writeFile(externalFile, externalBytes);
    try {
      await symlink(externalFile, symlinkPath, "file");
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined;
      if (code === "EPERM" || code === "EACCES" || code === "ENOTSUP") {
        t.skip(`File symlinks are unavailable: ${String(code)}`);
        return;
      }
      throw error;
    }

    await assert.rejects(openNoFollowForRead(symlinkPath));
    assert.deepEqual(await readFile(externalFile), externalBytes);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("revalidation rejects or blocks parent replacement after opening the managed file", async (t) => {
  const root = await createConsumer();
  const outside = await mkdtemp(path.join(os.tmpdir(), "fakroun-removal-race-"));
  let linkPath: string | null = null;
  let originalPath: string | null = null;
  let opened: Awaited<ReturnType<typeof openVerifiedFileForRemoval>> = null;
  try {
    assert.equal(runCli(root, "init").status, 0);
    assert.equal(runCli(root, "add", "button").status, 0);

    const uiDirectory = path.join(root, "components", "ui");
    originalPath = path.join(root, "components", "ui-original");
    linkPath = uiDirectory;
    const externalFile = path.join(outside, "button.tsx");
    const externalBytes = Buffer.from("external user-owned file\n");
    await writeFile(externalFile, externalBytes);
    opened = await openVerifiedFileForRemoval(
      root,
      "components/ui/button.tsx"
    );
    assert.ok(opened);

    try {
      await rename(uiDirectory, originalPath);
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined;
      if (process.platform === "win32" && code === "EPERM") {
        await revalidateRemovalTarget(
          root,
          "components/ui/button.tsx",
          opened
        );
        assert.deepEqual(await readFile(externalFile), externalBytes);
        return;
      }
      throw error;
    }
    await symlink(
      outside,
      uiDirectory,
      process.platform === "win32" ? "junction" : "dir"
    );
    await assert.rejects(
      revalidateRemovalTarget(root, "components/ui/button.tsx", opened),
      /Unsafe registry target traverses a symbolic link/
    );
    assert.deepEqual(await readFile(externalFile), externalBytes);
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;
    if (
      process.platform !== "win32" &&
      (code === "EPERM" || code === "EACCES" || code === "ENOTSUP")
    ) {
      t.skip(`Directory symlinks are unavailable: ${String(code)}`);
      return;
    }
    throw error;
  } finally {
    if (opened) await opened.handle.close();
    if (linkPath) {
      await rm(linkPath, { recursive: true, force: true });
    }
    if (originalPath && linkPath) {
      try {
        await rename(originalPath, linkPath);
      } catch (error) {
        const code =
          typeof error === "object" && error !== null && "code" in error
            ? error.code
            : undefined;
        if (code !== "ENOENT") throw error;
      }
    }
    await rm(root, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});
