import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const packageDir = path.resolve(scriptDir, "..");
const repositoryDir = path.resolve(packageDir, "..", "..");
const distDir = path.join(packageDir, "dist");
const registryDir = path.join(distDir, "registry");
const sourceDir = path.join(repositoryDir, "components", "ui");
const globalStylesPath = path.join(repositoryDir, "app", "globals.css");
const configSchemaSource = path.join(packageDir, "fakroun-ui.schema.json");
const configSchemaTarget = path.join(packageDir, "schema.json");
const stylesResourceId = "fakroun-ui:resource/styles/components";
const reactCompatibilityRange = ">=18.0.0 <20.0.0";

const names = [
  "accordion",
  "alert",
  "aspect-ratio",
  "breadcrumb",
  "button",
  "card",
  "checkbox",
  "dialog",
  "dropdown-menu",
  "input",
  "pagination",
  "progress",
  "radio-group",
  "select",
  "separator",
  "switch",
  "tabs",
  "textarea",
  "toast",
  "tooltip",
];

const integrity = (contents) =>
  `sha256-${createHash("sha256").update(contents).digest("base64")}`;

function findRuleBoundary(source, start) {
  let quote = null;
  let escaped = false;
  let inComment = false;
  let parentheses = 0;

  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    const next = source[index + 1];

    if (inComment) {
      if (character === "*" && next === "/") {
        inComment = false;
        index += 1;
      }
      continue;
    }

    if (quote) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === quote) quote = null;
      continue;
    }

    if (character === "/" && next === "*") {
      inComment = true;
      index += 1;
    } else if (character === '"' || character === "'") {
      quote = character;
    } else if (character === "(") {
      parentheses += 1;
    } else if (character === ")") {
      parentheses -= 1;
    } else if (parentheses === 0 && (character === "{" || character === ";")) {
      return { index, kind: character };
    }
  }

  return null;
}

function findBlockEnd(source, openIndex) {
  let depth = 1;
  let quote = null;
  let escaped = false;
  let inComment = false;

  for (let index = openIndex + 1; index < source.length; index += 1) {
    const character = source[index];
    const next = source[index + 1];

    if (inComment) {
      if (character === "*" && next === "/") {
        inComment = false;
        index += 1;
      }
      continue;
    }

    if (quote) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === quote) quote = null;
      continue;
    }

    if (character === "/" && next === "*") {
      inComment = true;
      index += 1;
    } else if (character === '"' || character === "'") {
      quote = character;
    } else if (character === "{") {
      depth += 1;
    } else if (character === "}") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }

  throw new Error("Unclosed CSS block in app/globals.css");
}

function isComponentSelector(selector) {
  const groups = selector.split(",");
  return groups.every((group) => {
    const classes = [...group.matchAll(/\.([A-Za-z_-][\w-]*)/g)].map(
      (match) => match[1]
    );
    return (
      classes.length > 0 &&
      classes.every(
        (name) => name.startsWith("fui-") && !name.startsWith("fui-docs-")
      )
    );
  });
}

function extractComponentRules(source) {
  const rules = [];
  const keyframes = [];
  let cursor = 0;

  while (cursor < source.length) {
    while (/\s/.test(source[cursor] ?? "")) cursor += 1;
    if (source.startsWith("/*", cursor)) {
      const endComment = source.indexOf("*/", cursor + 2);
      if (endComment === -1) throw new Error("Unclosed CSS comment");
      cursor = endComment + 2;
      continue;
    }
    if (cursor >= source.length) break;

    const boundary = findRuleBoundary(source, cursor);
    if (!boundary) break;
    if (boundary.kind === ";") {
      cursor = boundary.index + 1;
      continue;
    }

    const prelude = source.slice(cursor, boundary.index).trim();
    const end = findBlockEnd(source, boundary.index);
    const body = source.slice(boundary.index + 1, end);

    if (/^@(?:media|supports|container|layer|scope)\b/i.test(prelude)) {
      const nestedRules = extractComponentRules(body);
      if (nestedRules.rules) {
        rules.push(`${prelude} {\n${nestedRules.rules}\n}`);
      }
      keyframes.push(...nestedRules.keyframes);
    } else if (/^@(?:-webkit-)?keyframes\b/i.test(prelude)) {
      keyframes.push(source.slice(cursor, end + 1).trim());
    } else if (!prelude.startsWith("@") && isComponentSelector(prelude)) {
      rules.push(`${prelude} {\n${body.trim()}\n}`);
    }

    cursor = end + 1;
  }

  return { rules: rules.join("\n\n"), keyframes };
}

function buildComponentStyles(source) {
  const extracted = extractComponentRules(source);
  if (!extracted.rules) {
    throw new Error("No Fakroun UI component styles were found in app/globals.css");
  }

  const keyframes = extracted.keyframes.filter((rule) => {
    const name = rule.match(/^@(?:-webkit-)?keyframes\s+([^\s{]+)/i)?.[1];
    return (
      name &&
      new RegExp(`\\banimation(?:-name)?\\s*:[^;{}]*\\b${name}\\b`, "i").test(
        extracted.rules
      )
    );
  });

  const rootVariables = new Map();
  const rootBlock = source.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
  for (const [, name, value] of rootBlock.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    rootVariables.set(name, value.trim());
  }

  const referencedVariables = new Set(
    [...extracted.rules.matchAll(/var\(\s*(--[\w-]+)/g)].map(
      (match) => match[1]
    )
  );
  const tokens = [...rootVariables]
    .filter(([name]) => referencedVariables.has(name))
    .map(([name, value]) => `  --fui-${name.slice(2)}: ${value};`);
  const tokenBlock = tokens.length
    ? `:root {\n${tokens.join("\n")}\n}`
    : "";
  const namespacedRules = extracted.rules.replace(
    /var\(\s*(--[\w-]+)/g,
    (match, name) =>
      rootVariables.has(name) ? match.replace(name, `--fui-${name.slice(2)}`) : match
  );

  return [
    "/* Shared Fakroun UI component styles. Generated from component rules only. */",
    tokenBlock,
    namespacedRules,
    ...keyframes,
  ]
    .filter(Boolean)
    .join("\n\n")
    .concat("\n");
}

await mkdir(path.join(registryDir, "components"), { recursive: true });
await copyFile(configSchemaSource, configSchemaTarget);

const entries = {};
for (const name of names) {
  const filename = `${name}.tsx`;
  const source = path.join(sourceDir, filename);
  const contents = await readFile(source);
  const sourceText = contents.toString("utf8");
  const descriptorPath = `components/${name}.json`;
  entries[`fakroun-ui:component/${name}`] = descriptorPath;

  await copyFile(source, path.join(registryDir, "components", filename));

  const peerDependencies = {};
  for (const [, packageName] of sourceText.matchAll(
    /\bfrom\s*["'](react(?:-dom)?)(?:\/[^"']*)?["']/g
  )) {
    peerDependencies[packageName] = reactCompatibilityRange;
  }

  const descriptor = {
    schemaVersion: 2,
    id: `fakroun-ui:component/${name}`,
    kind: "component",
    name,
    version: "0.1.0",
    description: `The Fakroun UI ${name} component.`,
    clientComponent: sourceText.includes('"use client"'),
    dependencies: {},
    peerDependencies,
    registryDependencies: [],
    resources: [stylesResourceId],
    files: [
      {
        source: `components/${filename}`,
        target: `components/ui/${filename}`,
        kind: "source",
        language: "typescript",
        integrity: integrity(contents),
      },
    ],
  };

  await writeFile(
    path.join(registryDir, descriptorPath),
    `${JSON.stringify(descriptor, null, 2)}\n`
  );
}

const componentStyles = Buffer.from(
  buildComponentStyles(await readFile(globalStylesPath, "utf8"))
);
const stylesSource = "styles/components.css";
await mkdir(path.dirname(path.join(registryDir, stylesSource)), {
  recursive: true,
});
await writeFile(path.join(registryDir, stylesSource), componentStyles);

const resourceDescriptorPath = "resources/component-styles.json";
entries[stylesResourceId] = resourceDescriptorPath;
await mkdir(path.dirname(path.join(registryDir, resourceDescriptorPath)), {
  recursive: true,
});
const stylesDescriptor = {
  schemaVersion: 2,
  id: stylesResourceId,
  kind: "resource",
  name: "components",
  version: "0.1.0",
  description: "Shared component styles and design tokens.",
  resourceDependencies: [],
  files: [
    {
      source: stylesSource,
      target: "styles/fakroun-ui/components.css",
      kind: "stylesheet",
      language: "shared",
      integrity: integrity(componentStyles),
    },
  ],
};
await writeFile(
  path.join(registryDir, resourceDescriptorPath),
  `${JSON.stringify(stylesDescriptor, null, 2)}\n`
);

const index = {
  schemaVersion: 2,
  version: "0.1.0",
  compatibility: {
    react: reactCompatibilityRange,
    reactDomMajorMustMatchReact: true,
  },
  entries,
};

await writeFile(
  path.join(registryDir, "index.json"),
  `${JSON.stringify(index, null, 2)}\n`
);
