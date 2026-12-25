import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isSupportedReactVersion,
  parseRegistryComponent,
  parseRegistryEntries,
  parseRegistryIndex,
  parseRegistryResource,
  REACT_COMPATIBILITY_RANGE,
  RegistrySchemaError,
  validateRegistryCatalog,
} from "../src/registry/schema.js";

const validIntegrity =
  "sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=";

function validFile(source = "components/ui/button.tsx", target = source) {
  return {
    source,
    target,
    kind: "source",
    language: "typescript",
    integrity: validIntegrity,
  };
}

function validComponent() {
  return {
    schemaVersion: 2,
    id: "fakroun-ui:component/button",
    kind: "component",
    name: "button",
    version: "0.1.0",
    description: "A button for user actions.",
    clientComponent: false,
    dependencies: {},
    peerDependencies: { react: REACT_COMPATIBILITY_RANGE },
    registryDependencies: [],
    resources: [],
    files: [validFile()],
  };
}

function validResource() {
  return {
    schemaVersion: 2,
    id: "fakroun-ui:resource/styles/tokens",
    kind: "resource",
    name: "tokens",
    version: "0.1.0",
    description: "Shared design tokens.",
    resourceDependencies: [],
    files: [
      validFile("registry/styles/tokens.css", "styles/fakroun-ui/tokens.css"),
    ],
  };
}

function validIndex() {
  return {
    schemaVersion: 2,
    version: "0.1.0",
    compatibility: {
      react: REACT_COMPATIBILITY_RANGE,
      reactDomMajorMustMatchReact: true,
    },
    entries: {
      "fakroun-ui:component/button": "components/button.json",
      "fakroun-ui:resource/styles/tokens": "resources/styles/tokens.json",
    },
  };
}

test("accepts valid component and resource descriptors", () => {
  assert.equal(parseRegistryComponent(validComponent()).kind, "component");
  assert.equal(parseRegistryResource(validResource()).kind, "resource");
  assert.equal(
    parseRegistryEntries([validComponent(), validResource()]).length,
    2
  );
});

test("resolves component, resource, and resource-dependency references", () => {
  const input = {
    ...validComponent(),
    id: "fakroun-ui:component/input",
    name: "input",
    files: [validFile("input.tsx", "components/ui/input.tsx")],
  };
  const button = {
    ...validComponent(),
    registryDependencies: ["fakroun-ui:component/input"],
    resources: ["fakroun-ui:resource/styles/tokens"],
  };
  const dependentResource = {
    ...validResource(),
    id: "fakroun-ui:resource/styles/forms",
    name: "forms",
    resourceDependencies: ["fakroun-ui:resource/styles/tokens"],
    files: [
      validFile("registry/styles/forms.css", "styles/fakroun-ui/forms.css"),
    ],
  };

  assert.equal(
    parseRegistryEntries([
      button,
      input,
      validResource(),
      dependentResource,
    ]).length,
    4
  );
});

test("requires every indexed ID and descriptor to correspond", () => {
  const index = parseRegistryIndex(validIndex());
  const entries = parseRegistryEntries([validComponent(), validResource()]);

  assert.doesNotThrow(() => validateRegistryCatalog(index, entries));
  assert.throws(
    () => validateRegistryCatalog(index, [entries[0]]),
    /index entry has no matching descriptor/
  );
  assert.throws(
    () =>
      validateRegistryCatalog(
        parseRegistryIndex({
          ...validIndex(),
          entries: {
            "fakroun-ui:component/button": "components/button.json",
          },
        }),
        entries
      ),
    /descriptor is missing from the index/
  );
});

test("enforces the React 18 and 19 compatibility policy", () => {
  assert.equal(REACT_COMPATIBILITY_RANGE, ">=18.0.0 <20.0.0");
  assert.equal(isSupportedReactVersion("18.0.0"), true);
  assert.equal(isSupportedReactVersion("19.3.1"), true);
  assert.equal(isSupportedReactVersion("17.0.2"), false);
  assert.equal(isSupportedReactVersion("20.0.0"), false);
  assert.equal(isSupportedReactVersion("not-a-version"), false);
  assert.deepEqual(parseRegistryIndex(validIndex()).compatibility, {
    react: REACT_COMPATIBILITY_RANGE,
    reactDomMajorMustMatchReact: true,
  });
});

test("requires React DOM peer dependencies to cover the full React policy", () => {
  const descriptor = {
    ...validComponent(),
    peerDependencies: {
      react: REACT_COMPATIBILITY_RANGE,
      "react-dom": REACT_COMPATIBILITY_RANGE,
    },
  };

  assert.equal(
    parseRegistryComponent(descriptor).peerDependencies["react-dom"],
    ">=18.0.0 <20.0.0"
  );
  assert.equal(
    parseRegistryComponent(validComponent()).peerDependencies.react,
    REACT_COMPATIBILITY_RANGE
  );
  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        dependencies: { "react-dom": "^19.0.0" },
      }),
    /React packages must be declared as peer dependencies/
  );
  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        dependencies: { react: "^19.0.0" },
      }),
    /React packages must be declared as peer dependencies/
  );
  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        peerDependencies: {},
      }),
    /component\.peerDependencies\.react: expected the registry compatibility range/
  );
  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        peerDependencies: { react: "^18.0.0" },
      }),
    /range must equal the registry compatibility policy/
  );

  for (const range of [
    "^18.0.0",
    "^19.0.0",
    "^17.0.0",
    ">=17.0.0 <21.0.0",
  ]) {
    assert.throws(
      () =>
        parseRegistryComponent({
          ...validComponent(),
          peerDependencies: {
            react: REACT_COMPATIBILITY_RANGE,
            "react-dom": range,
          },
        }),
      /range must cover exactly the supported React compatibility range/,
      `expected incompatible React DOM range to be rejected: ${range}`
    );
  }
  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        peerDependencies: {
          react: REACT_COMPATIBILITY_RANGE,
          "react-dom": "not-a-range",
        },
      }),
    /component\.peerDependencies\.react-dom: expected a valid semantic version range/
  );
});

test("rejects invalid semantic versions and dependency ranges", () => {
  for (const range of ["", "latest", "^not-a-version", ">=1.0.0 <"]) {
    assert.throws(
      () =>
        parseRegistryComponent({
          ...validComponent(),
          peerDependencies: { "some-package": range },
        }),
      RegistrySchemaError,
      `expected range to be rejected: ${JSON.stringify(range)}`
    );
  }

  assert.throws(
    () => parseRegistryComponent({ ...validComponent(), version: "1.2.3-." }),
    /component\.version: expected a semantic version/
  );
  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        dependencies: { "some-package": "not-a-range" },
      }),
    /component\.dependencies\.some-package: expected a valid semantic version range/
  );
});

test("rejects invalid IDs, entry kinds, and mismatched names", () => {
  for (const id of [
    "button",
    "fakroun-ui:Component/button",
    "fakroun-ui:component/Button",
    "other:component/button",
    "fakroun-ui:component/../button",
  ]) {
    assert.throws(
      () => parseRegistryComponent({ ...validComponent(), id }),
      RegistrySchemaError,
      `expected ID to be rejected: ${id}`
    );
  }

  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        id: "fakroun-ui:component/input",
      }),
    /component\.id: component ID must match its name/
  );
  assert.throws(
    () => parseRegistryComponent({ ...validComponent(), kind: "resource" }),
    /component\.kind: expected "component"/
  );
  assert.throws(
    () =>
      parseRegistryEntries([{ ...validComponent(), kind: "utility" }]),
    /entry\.kind: expected "component" or "resource"/
  );
});

test("rejects unknown properties and unsupported schema versions", () => {
  assert.throws(
    () => parseRegistryComponent({ ...validComponent(), extra: true }),
    /component\.extra: unknown property/
  );
  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        files: [{ ...validFile(), extra: true }],
      }),
    /component\.files\[0\]\.extra: unknown property/
  );
  assert.throws(
    () =>
      parseRegistryIndex({
        ...validIndex(),
        compatibility: {
          ...validIndex().compatibility,
          unexpected: true,
        },
      }),
    /registry\.compatibility\.unexpected: unknown property/
  );
  assert.throws(
    () => parseRegistryIndex({ ...validIndex(), unexpected: true }),
    /registry\.unexpected: unknown property/
  );
  assert.throws(
    () => parseRegistryIndex({ ...validIndex(), schemaVersion: 1 }),
    /registry\.schemaVersion: unsupported schema version; expected 2/
  );
});

test("rejects duplicate IDs and invalid component/resource references", () => {
  assert.throws(
    () =>
      parseRegistryEntries([
        validComponent(),
        { ...validComponent(), files: [validFile("other.tsx", "other.tsx")] },
      ]),
    /duplicate registry ID "fakroun-ui:component\/button"/
  );

  assert.throws(
    () =>
      parseRegistryEntries([
        {
          ...validComponent(),
          registryDependencies: ["fakroun-ui:component/missing"],
        },
      ]),
    /unknown registry ID "fakroun-ui:component\/missing"/
  );
  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        resources: ["fakroun-ui:component/button"],
      }),
    /component\.resources\[0\]: expected a resource ID/
  );

  const resourceWithMissingDependency = {
    ...validResource(),
    resourceDependencies: ["fakroun-ui:resource/styles/missing"],
  };
  assert.throws(
    () => parseRegistryEntries([resourceWithMissingDependency]),
    /unknown registry ID "fakroun-ui:resource\/styles\/missing"/
  );
});

test("rejects resource dependency cycles", () => {
  const firstResource = {
    ...validResource(),
    id: "fakroun-ui:resource/styles/first",
    name: "first",
    resourceDependencies: ["fakroun-ui:resource/styles/second"],
    files: [validFile("first.css", "styles/first.css")],
  };
  const secondResource = {
    ...validResource(),
    id: "fakroun-ui:resource/styles/second",
    name: "second",
    resourceDependencies: ["fakroun-ui:resource/styles/first"],
    files: [validFile("second.css", "styles/second.css")],
  };

  assert.throws(
    () => parseRegistryEntries([firstResource, secondResource]),
    /dependency cycle detected/
  );
});

test("rejects component-to-component dependency cycles", () => {
  const button = {
    ...validComponent(),
    registryDependencies: ["fakroun-ui:component/input"],
  };
  const input = {
    ...validComponent(),
    id: "fakroun-ui:component/input",
    name: "input",
    registryDependencies: ["fakroun-ui:component/button"],
    files: [validFile("input.tsx", "components/ui/input.tsx")],
  };

  assert.throws(
    () => parseRegistryEntries([button, input]),
    /dependency cycle detected/
  );
});

test("rejects an invalid cross-kind edge that would form a mixed cycle", () => {
  const button = {
    ...validComponent(),
    resources: ["fakroun-ui:resource/styles/tokens"],
  };
  const resource = {
    ...validResource(),
    resourceDependencies: ["fakroun-ui:component/button"],
  };

  assert.throws(
    () => parseRegistryEntries([button, resource]),
    /resource\.resourceDependencies\[0\]: expected a resource ID/
  );
});

test("rejects duplicate and case-insensitive file/directory target conflicts", () => {
  const firstFile = validFile();

  for (const target of [
    "components/ui/button.tsx",
    "COMPONENTS/ui/button.tsx",
    "components/ui/button.tsx/child",
  ]) {
    assert.throws(
      () =>
        parseRegistryComponent({
          ...validComponent(),
          files: [firstFile, validFile("registry/other.tsx", target)],
        }),
      /conflicts with component\.files\[0\]\.target/
    );
  }

  assert.throws(
    () =>
      parseRegistryEntries([
        validComponent(),
        {
          ...validResource(),
          files: [
            validFile("registry/other.css", "COMPONENTS/UI/BUTTON.TSX/child"),
          ],
        },
      ]),
    /conflicts with component\(fakroun-ui:component\/button\)\.files\[0\]\.target/
  );
});

test("rejects cross-component target conflicts", () => {
  const input = {
    ...validComponent(),
    id: "fakroun-ui:component/input",
    name: "input",
    files: [
      validFile("input.tsx", "COMPONENTS/UI/BUTTON.TSX/child"),
    ],
  };

  assert.throws(
    () => parseRegistryEntries([validComponent(), input]),
    /conflicts with component\(fakroun-ui:component\/button\)\.files\[0\]\.target/
  );
});

test("rejects cross-resource target conflicts", () => {
  const colors = {
    ...validResource(),
    id: "fakroun-ui:resource/styles/colors",
    name: "colors",
    files: [
      validFile(
        "registry/styles/colors.css",
        "STYLES/FAKROUN-UI/TOKENS.CSS/child"
      ),
    ],
  };

  assert.throws(
    () => parseRegistryEntries([validResource(), colors]),
    /conflicts with resource\(fakroun-ui:resource\/styles\/tokens\)\.files\[0\]\.target/
  );
});

test("rejects unsafe descriptor and file paths", () => {
  for (const unsafePath of [
    "../outside.tsx",
    "/absolute.tsx",
    "components\\button.tsx",
  ]) {
    assert.throws(
      () =>
        parseRegistryComponent({
          ...validComponent(),
          files: [validFile(unsafePath, "components/ui/button.tsx")],
        }),
      /expected a safe relative POSIX path/
    );
  }

  assert.throws(
    () =>
      parseRegistryComponent({
        ...validComponent(),
        files: [validFile("components/ui/button.tsx", "../outside.tsx")],
      }),
    /expected a safe relative POSIX path/
  );

  assert.throws(
    () =>
      parseRegistryIndex({
        ...validIndex(),
        entries: {
          "fakroun-ui:component/button": "../button.json",
        },
      }),
    /expected a safe relative POSIX path/
  );
});

test("accepts canonical SHA-256 SRI values", () => {
  const padded = validComponent();
  const unpadded = validComponent();
  unpadded.files[0].integrity = validIntegrity.replace(/=$/, "");

  assert.equal(parseRegistryComponent(padded).files[0].integrity, validIntegrity);
  assert.equal(
    parseRegistryComponent(unpadded).files[0].integrity,
    validIntegrity.replace(/=$/, "")
  );
});

test("rejects malformed, non-canonical, and missing SHA-256 integrity values", () => {
  const invalidIntegrityValues = [
    "sha512-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=",
    "sha256-not-base64",
    `sha256-${"B".repeat(43)}`,
    `sha256-${"a".repeat(44)}`,
    `sha256-${Buffer.alloc(31).toString("base64")}`,
    "sha256-",
    undefined,
  ];

  for (const integrity of invalidIntegrityValues) {
    const file = { ...validFile(), integrity };
    assert.throws(
      () =>
        parseRegistryComponent({
          ...validComponent(),
          files: [file],
        }),
      RegistrySchemaError,
      `expected integrity to be rejected: ${String(integrity)}`
    );
  }
});

test("validates namespaced index entries and unique JSON descriptor paths", () => {
  const baseIndex = validIndex();

  assert.deepEqual(parseRegistryIndex(baseIndex), baseIndex);
  assert.throws(
    () =>
      parseRegistryIndex({
        ...baseIndex,
        entries: { "bad-id": "components/button.json" },
      }),
    /expected a namespaced ID/
  );
  assert.throws(
    () =>
      parseRegistryIndex({
        ...baseIndex,
        entries: {
          "fakroun-ui:component/button": "components/shared.json",
          "fakroun-ui:resource/styles/tokens": "components/SHARED.JSON",
        },
      }),
    /descriptor path conflicts with another entry/
  );
  assert.throws(
    () =>
      parseRegistryIndex({
        ...baseIndex,
        entries: {
          "fakroun-ui:component/button": "components/shared.json",
          "fakroun-ui:resource/styles/tokens":
            "components/shared.json/tokens.json",
        },
      }),
    /descriptor path conflicts with another entry/
  );
  assert.throws(
    () =>
      parseRegistryIndex({
        ...baseIndex,
        compatibility: {
          react: "^18.0.0",
          reactDomMajorMustMatchReact: true,
        },
      }),
    /expected the supported range ">=18\.0\.0 <20\.0\.0"/
  );
  assert.throws(
    () =>
      parseRegistryIndex({
        ...baseIndex,
        compatibility: {
          react: REACT_COMPATIBILITY_RANGE,
          reactDomMajorMustMatchReact: false,
        },
      }),
    /reactDomMajorMustMatchReact: expected true/
  );
});
