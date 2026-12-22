import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { IndentationText, type ObjectLiteralElementLike, type ObjectLiteralExpression, Project, QuoteKind, ScriptTarget, StructureKind, SyntaxKind } from "ts-morph";
import { checkAngularEslintVersion, checkTypescriptEslintVersion, dependencyExists, findConfig, getSource, isAngularESLint } from "./config-utils.js";
import { logWarning } from "./log-utils.js";

function getEslintRules(cwd: string): Record<string, string> {
  return {
    "eqeqeq": `"error"`,
    "no-eval": `"error"`,
    "no-new-wrappers": `"error"`,
    "no-var": `"error"`,
    "prefer-arrow-callback": `"error"`,
    "prefer-rest-params": `"error"`,
    "prefer-template": `"error"`,
    "@typescript-eslint/ban-ts-comment": `"error"`,
    "@typescript-eslint/explicit-function-return-type": `"error"`,
    "@typescript-eslint/method-signature-style": `"error"`,
    "@typescript-eslint/no-array-constructor": `"error"`,
    ...(checkTypescriptEslintVersion(cwd, ">=6.19.0") ? { "@typescript-eslint/no-array-delete": `"error"` } : {}),
    "@typescript-eslint/no-base-to-string": `"error"`,
    ...(checkTypescriptEslintVersion(cwd, ">=7.15.0") ? { "@typescript-eslint/no-empty-object-type": `["error", {
    allowInterfaces: "with-single-extends",
  }]` } : {}),
    "@typescript-eslint/no-explicit-any": `"error"`,
    ...(checkTypescriptEslintVersion(cwd, ">=8.70.0") ? { "@typescript-eslint/no-generated-empty-object-type": `"error"` } : {}),
    "@typescript-eslint/no-implied-eval": `"error"`,
    "@typescript-eslint/no-invalid-void-type": `"error"`,
    "@typescript-eslint/no-non-null-assertion": `"error"`,
    "@typescript-eslint/no-unsafe-argument": `"error"`,
    "@typescript-eslint/no-unsafe-assignment": `"error"`,
    "@typescript-eslint/no-unsafe-call": `"error"`,
    ...(checkTypescriptEslintVersion(cwd, ">=8.73.0") ? { "@typescript-eslint/no-unsafe-class-instance-assignment": `"error"` } : {}),
    "@typescript-eslint/no-unsafe-declaration-merging": `"error"`,
    ...(checkTypescriptEslintVersion(cwd, ">=8.71.0") ? { "@typescript-eslint/no-unsafe-enum-assignment": `"error"` } : {}),
    ...(checkTypescriptEslintVersion(cwd, ">=7.17.0") ? { "@typescript-eslint/no-unsafe-function-type": `"error"` } : {}),
    "@typescript-eslint/no-unsafe-member-access": `"error"`,
    "@typescript-eslint/no-unsafe-return": `"error"`,
    ...(checkTypescriptEslintVersion(cwd, ">=8.15.0") ? { "@typescript-eslint/no-unsafe-type-assertion": `"error"` } : {}),
    "@typescript-eslint/no-unsafe-unary-minus": `"error"`,
    ...(checkTypescriptEslintVersion(cwd, ">=8.0.0") ? { "@typescript-eslint/no-wrapper-object-types": `"error"` } : {}),
    "@typescript-eslint/prefer-for-of": `"error"`,
    "@typescript-eslint/prefer-nullish-coalescing": `"error"`,
    "@typescript-eslint/prefer-optional-chain": `"error"`,
    "@typescript-eslint/require-array-sort-compare": `"error"`,
    "@typescript-eslint/restrict-plus-operands": `["error", {
    allowAny: false,
    allowBoolean: false,
    allowNullish: false,
    allowNumberAndString: false,
    allowRegExp: false,
  }]`,
    "@typescript-eslint/restrict-template-expressions": `["error", {
    allow: [],
    allowAny: false,
    allowBoolean: false,
    allowNullish: false,
    allowNumber: false,
    allowRegExp: false,
  }]`,
    "@typescript-eslint/strict-boolean-expressions": `["error", {
    allowNumber: false,
    allowString: false,
  }]`,
    ...(checkTypescriptEslintVersion(cwd, ">=8.53.0") ? { "@typescript-eslint/strict-void-return": `"error"` } : {}),
    "@typescript-eslint/unbound-method": `"error"`,
    "@typescript-eslint/use-unknown-in-catch-callback-variable": `"error"`,
  };
}

function getAngularEslintTemplateRulesNames(cwd: string): readonly string[] {
  return [
    "@angular-eslint/template/no-any",
    ...(checkAngularEslintVersion(cwd, ">=21.3.0") ? ["@angular-eslint/template/no-non-null-assertion"] : []),
  ];
}

function getProperty(
  // oxlint-disable-next-line typescript/prefer-readonly-parameter-types
  objectLiteralExpression: ObjectLiteralExpression,
  propertyName: string,
): ObjectLiteralElementLike | undefined {
  return objectLiteralExpression.getProperty(propertyName) ??
    objectLiteralExpression.getProperty(`"${propertyName}"`) ??
    objectLiteralExpression.getProperty(`'${propertyName}'`);
}

export function enableESLintFlatStrict(cwd: string): boolean {

  const fileName = findConfig(cwd, ["eslint.config.mjs", "eslint.config.js"]);

  if (fileName === undefined) {
    return false;
  }

  const fallbackErrorMessage = `Could not handle ${fileName}, falling back to JSON solution.`;

  try {

    const filePath = join(cwd, fileName);
    const fileContent = getSource(cwd, fileName);

    // oxlint-disable-next-line prefer-named-capture-group
    const quoteMatch = /import .* from (['"])/u.exec(fileContent);
    const quote = quoteMatch?.[1] ?? `"`;

    // oxlint-disable-next-line prefer-named-capture-group
    const spacesMatch = /defineConfig\(.*\n(\s)+/u.exec(fileContent);
    // oxlint-disable-next-line no-magic-numbers -- No need to store the value here
    const spaces = spacesMatch?.[1]?.length ?? 2;

    const project = new Project({
      manipulationSettings: {
        quoteKind: quote === "'" ? QuoteKind.Single : QuoteKind.Double,
        // oxlint-disable-next-line no-magic-numbers -- No need to store the value here
        indentationText: spaces === 4 ? IndentationText.FourSpaces : IndentationText.TwoSpaces,
      },
      compilerOptions: {
        target: ScriptTarget.Latest,
      },
      useInMemoryFileSystem: true,
    });

    const source = project.createSourceFile(filePath, fileContent);

    const isCommonJS: boolean = (fileContent.includes("require(") || /require ?['"]/u.exec(fileContent) !== null);

    const exportExpression = isCommonJS ?
      /* CommonJS */
      source
        .getChildAtIndexIfKind(0, SyntaxKind.SyntaxList)
        ?.getFirstChildByKind(SyntaxKind.ExpressionStatement)
        ?.getFirstChildByKind(SyntaxKind.BinaryExpression) :
      /* ESM */
      source
        .getChildAtIndexIfKind(0, SyntaxKind.SyntaxList)
        ?.getFirstChildByKind(SyntaxKind.ExportAssignment);

    const configList = exportExpression
      ?.getFirstChildByKind(SyntaxKind.CallExpression)
      ?.getFirstChildByKind(SyntaxKind.SyntaxList);

    /* `defineConfig()` can contain an array of objects or a spread list of objects */
    const configObjectsCheck = configList?.getFirstChildByKind(SyntaxKind.ArrayLiteralExpression)?.getChildrenOfKind(SyntaxKind.ObjectLiteralExpression)
      ?? configList?.getChildrenOfKind(SyntaxKind.ObjectLiteralExpression)
      ?? [];

    if (configObjectsCheck.length === 0) {
      /* If `defineConfig()` contains an array, the object must be added inside it */
      const configElementsList = configList?.getFirstChildByKind(SyntaxKind.ArrayLiteralExpression)?.getFirstChildByKind(SyntaxKind.SyntaxList) ?? configList;
      configElementsList?.addChildText((writer) => {
        writer.conditionalWrite(configElementsList.getChildAtIndexIfKind(configElementsList.getChildren().length - 1, SyntaxKind.CommaToken) === undefined, ",").newLine().write("{}");
      });
    }

    const configObjects = configList?.getFirstChildByKind(SyntaxKind.ArrayLiteralExpression)?.getChildrenOfKind(SyntaxKind.ObjectLiteralExpression)
      ?? configList?.getChildrenOfKind(SyntaxKind.ObjectLiteralExpression)
      ?? [];

    const configObject = configObjects.find((config) => getProperty(config, "files")?.getLastChildByKind(SyntaxKind.ArrayLiteralExpression)?.getFullText().includes(".ts") ?? false)
      ?? configObjects.find((config) => getProperty(config, "files") === undefined)
      ?? configObjects[0];

    if (!configObject) {
      logWarning(fallbackErrorMessage);
      return false;
    }

    const rulesProperty = getProperty(configObject, "rules") ?? configObject.addProperty({
      kind: StructureKind.PropertyAssignment,
      name: "rules",
      initializer: "{}",
    });

    const rulesObject = rulesProperty.getFirstChildByKind(SyntaxKind.ObjectLiteralExpression);

    if (!rulesObject) {
      logWarning(fallbackErrorMessage);
      return false;
    }

    const languageOptionsProperty = getProperty(configObject, "languageOptions") ?? configObject.addProperty({
      kind: StructureKind.PropertyAssignment,
      name: "languageOptions",
      initializer: "{}",
    });

    const languageOptionsObject = languageOptionsProperty.getFirstChildByKind(SyntaxKind.ObjectLiteralExpression);

    if (languageOptionsObject) {

      const parserOptionsProperty = getProperty(languageOptionsObject, "parserOptions") ?? languageOptionsObject.addProperty({
        kind: StructureKind.PropertyAssignment,
        name: "parserOptions",
        initializer: "{}",
      });

      const parserOptionsObject = parserOptionsProperty.getFirstChildByKind(SyntaxKind.ObjectLiteralExpression);

      if (parserOptionsObject) {

        const projectProperty = getProperty(parserOptionsObject, "projectService")
          ?? getProperty(parserOptionsObject, "project")
          ?? getProperty(parserOptionsObject, "EXPERIMENTAL_useProjectService");

        if (projectProperty === undefined) {

          const name = checkTypescriptEslintVersion(cwd, ">=8.0.0") ?
            "projectService" : "project";

          parserOptionsObject.addProperty({
            kind: StructureKind.PropertyAssignment,
            name,
            initializer: "true",
          });

          /* `tsconfigRootDir` is inferred since v8.38 */
          if (!checkTypescriptEslintVersion(cwd, ">=8.38.0")) {

            const tsconfigProperty = getProperty(languageOptionsObject, "tsconfigRootDir");

            if (tsconfigProperty === undefined) {

              const initializer = isCommonJS ? "__dirname" : "import.meta.dirname";

              parserOptionsObject.addProperty({
                kind: StructureKind.PropertyAssignment,
                name: "tsconfigRootDir",
                initializer,
              });

            }

          }

        }

      }

    }

    for (const [ruleName, ruleErrorConfig] of Object.entries(getEslintRules(cwd))) {

      const ruleProperty = getProperty(rulesObject, ruleName);

      if (ruleProperty) {
        ruleProperty.getLastChild()?.replaceWithText(ruleErrorConfig.replaceAll('"', quote));
      } else {

        const name = `${quote}${ruleName}${quote}`;
        const spacesReplaceValue = "".padStart(spaces);
        const initializer = ruleErrorConfig
          .replaceAll('"', quote)
          .replaceAll(/\s{2}/gu, spacesReplaceValue);

        rulesObject.addProperty({
          kind: StructureKind.PropertyAssignment,
          name,
          initializer,
        });

      }

    }

    if (isAngularESLint(cwd)) {

      const angularConfigObject = configObjects.find((config) => getProperty(config, "files")?.getLastChildByKind(SyntaxKind.ArrayLiteralExpression)?.getFullText().includes(".html") ?? false);

      if (angularConfigObject) {

        const angularRulesProperty = getProperty(angularConfigObject, "rules") ?? angularConfigObject.addProperty({
          kind: StructureKind.PropertyAssignment,
          name: "rules",
          initializer: "{}",
        });

        const angularRulesObject = angularRulesProperty.getFirstChildByKind(SyntaxKind.ObjectLiteralExpression);

        if (angularRulesObject) {

          const angularTemplateRulesNames = getAngularEslintTemplateRulesNames(cwd);

          for (const ruleName of angularTemplateRulesNames) {

            const ruleErrorConfig = `"error"`;
            const ruleProperty = getProperty(angularRulesObject, ruleName);

            if (ruleProperty) {
              ruleProperty.getLastChild()?.replaceWithText(ruleErrorConfig.replaceAll('"', quote));
            } else {

              const name = `${quote}${ruleName}${quote}`;
              const spacesReplaceValue = "".padStart(spaces);
              const initializer = ruleErrorConfig
                .replaceAll('"', quote)
                .replaceAll(/\s{2}/gu, spacesReplaceValue);

              angularRulesObject.addProperty({
                kind: StructureKind.PropertyAssignment,
                name,
                initializer,
              });

            }

          }

        }

      }

    }

    writeFileSync(filePath, source.getFullText());

    if (!dependencyExists(cwd, "typescript-eslint") && !dependencyExists(cwd, "@typescript-eslint/eslint-plugin")) {
      logWarning(`'@typescript-eslint/eslint-plugin' or 'typescript-eslint' dependency must be installed, otherwise rules will not be checked.`);
    }

    return true;

  } catch {
    logWarning(fallbackErrorMessage);
    return false;
  }

}
