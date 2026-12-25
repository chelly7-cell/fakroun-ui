import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { componentCatalog } from "../../lib/component-catalog.ts";
import { componentDocumentation } from "../../lib/component-docs.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function normalizeType(type) {
  return type.replace(/\s+/g, " ").trim();
}

function membersOfInterface(sourceFile, interfaceName) {
  let members;

  function visit(node) {
    if (
      ts.isInterfaceDeclaration(node) &&
      node.name.text === interfaceName
    ) {
      members = node.members;
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return members;
}

function exportedNames(sourceFile) {
  const names = new Set();

  for (const statement of sourceFile.statements) {
    if (ts.isExportDeclaration(statement) && statement.exportClause) {
      if (ts.isNamedExports(statement.exportClause)) {
        statement.exportClause.elements.forEach((element) =>
          names.add(element.name.text)
        );
      }
      continue;
    }

    const isExported = statement.modifiers?.some(
      (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword
    );
    if (!isExported) continue;

    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) names.add(declaration.name.text);
      }
    } else if (
      "name" in statement &&
      statement.name &&
      ts.isIdentifier(statement.name)
    ) {
      names.add(statement.name.text);
    }
  }

  return names;
}

function propRowName(slug, interfaceName, memberName) {
  const componentName = slug
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");

  if (interfaceName === `${componentName}Props`) return memberName;
  if (interfaceName.endsWith("Props")) {
    return `${interfaceName.slice(0, -"Props".length)}.${memberName}`;
  }
  return `${interfaceName}.${memberName}`;
}

function getTypeAlias(sourceFile, name) {
  return sourceFile.statements.find(
    (statement) =>
      ts.isTypeAliasDeclaration(statement) && statement.name.text === name
  );
}

test("documentation metadata covers every component route and source module", async () => {
  assert.equal(componentDocumentation.length, 20);
  assert.equal(componentCatalog.length, 20);

  for (const component of componentCatalog) {
    const docs = componentDocumentation.find(
      (item) => item.slug === component.slug
    );
    assert.ok(docs, `Missing documentation metadata for ${component.slug}`);

    const sourcePath = path.join(root, "components", "ui", `${component.slug}.tsx`);
    const pagePath = path.join(root, "app", "components", component.slug, "page.tsx");
    const [sourceText, pageText] = await Promise.all([
      readFile(sourcePath, "utf8"),
      readFile(pagePath, "utf8"),
    ]);
    const sourceFile = ts.createSourceFile(
      sourcePath,
      sourceText,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    );
    const dependencies = sourceFile.statements
      .filter(ts.isImportDeclaration)
      .map((statement) => statement.moduleSpecifier)
      .filter(ts.isStringLiteral)
      .map((specifier) => specifier.text)
      .filter((name) => !name.startsWith(".") && !name.startsWith("@/"));

    assert.match(pageText, /<h1(?:\s|>)/, `${component.slug} page has no title`);
    assert.ok(sourceText.length > 0, `Missing source for ${component.slug}`);
    assert.deepEqual(docs.dependencies, dependencies);
    assert.deepEqual(
      docs.exports.filter((name) => !exportedNames(sourceFile).has(name)),
      [],
      `Documentation lists exports not available from ${component.slug}`
    );
  }
});

test("documented interface properties and types match component source declarations", async () => {
  for (const docs of componentDocumentation) {
    const sourcePath = path.join(root, "components", "ui", `${docs.slug}.tsx`);
    const sourceText = await readFile(sourcePath, "utf8");
    const sourceFile = ts.createSourceFile(
      sourcePath,
      sourceText,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    );
    const documented = new Map(docs.props.map((item) => [item.name, item]));
    const componentName = docs.slug
      .split("-")
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join("");
    const publicInterfaces = docs.exports.filter((name) =>
      membersOfInterface(sourceFile, name)
    );

    for (const interfaceName of publicInterfaces) {
      for (const member of membersOfInterface(sourceFile, interfaceName) ?? []) {
        if (!ts.isPropertySignature(member) || !member.type) continue;
        const memberName = member.name.getText(sourceFile).replace(/^["']|["']$/g, "");
        const rowName = propRowName(docs.slug, interfaceName, memberName);
        const row = documented.get(rowName);

        assert.ok(
          row,
          `Missing ${rowName} in ${docs.slug} props reference`
        );
        assert.equal(
          normalizeType(row.type),
          normalizeType(member.type.getText(sourceFile)),
          `Incorrect type for ${rowName}`
        );
        assert.equal(
          Boolean(row.required),
          !member.questionToken,
          `Incorrect required state for ${rowName}`
        );
        if (row.options) {
          let unionType = member.type;
          if (ts.isTypeReferenceNode(unionType)) {
            const alias = getTypeAlias(
              sourceFile,
              unionType.typeName.getText(sourceFile)
            );
            assert.ok(alias, `Missing type alias for ${rowName}`);
            unionType = alias.type;
          }
          assert.ok(ts.isUnionTypeNode(unionType), `${rowName} is not a union`);
          const options = unionType.types.map((type) => {
            assert.ok(
              ts.isLiteralTypeNode(type) && ts.isStringLiteral(type.literal),
              `${rowName} contains a non-string union member`
            );
            return type.literal.text;
          });
          assert.deepEqual(row.options, options, `Incorrect union values for ${rowName}`);
        }
      }
    }

    if (docs.slug === "toast") {
      let providerMembers;
      function visit(node) {
        if (
          ts.isFunctionDeclaration(node) &&
          node.name?.text === "ToastProvider"
        ) {
          const type = node.parameters[0]?.type;
          if (type && ts.isTypeLiteralNode(type)) providerMembers = type.members;
        }
        ts.forEachChild(node, visit);
      }
      visit(sourceFile);
      assert.ok(providerMembers, "ToastProvider props type is missing");
      for (const member of providerMembers) {
        if (!ts.isPropertySignature(member) || !member.type) continue;
        const memberName = member.name.getText(sourceFile);
        const row = documented.get(memberName);
        assert.ok(row, `Missing ToastProvider prop ${memberName}`);
        assert.equal(normalizeType(row.type), normalizeType(member.type.getText(sourceFile)));
        assert.equal(Boolean(row.required), !member.questionToken);
      }
    }

    assert.ok(
      docs.exports.includes(`${componentName}Props`) ||
        docs.slug === "toast",
      `${docs.slug} props interface is not listed among source exports`
    );
  }
});

test("usage snippets parse as TSX and reference real component exports", () => {
  for (const docs of componentDocumentation) {
    const snippet = ts.createSourceFile(
      `${docs.slug}-usage.tsx`,
      docs.example,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    );
    assert.deepEqual(
      snippet.parseDiagnostics,
      [],
      `Invalid TSX usage example for ${docs.slug}`
    );

    for (const statement of snippet.statements) {
      if (!ts.isImportDeclaration(statement)) continue;
      const moduleName = statement.moduleSpecifier;
      assert.ok(ts.isStringLiteral(moduleName));
      assert.equal(
        moduleName.text,
        `@/components/ui/${docs.slug}`,
        `Unexpected usage import for ${docs.slug}`
      );

      const clause = statement.importClause;
      if (!clause?.namedBindings || !ts.isNamedImports(clause.namedBindings)) {
        continue;
      }

      for (const imported of clause.namedBindings.elements) {
        assert.ok(
          docs.exports.includes(imported.propertyName?.text ?? imported.name.text),
          `Unknown ${docs.slug} import ${imported.propertyName?.text ?? imported.name.text}`
        );
      }
    }
  }
});
