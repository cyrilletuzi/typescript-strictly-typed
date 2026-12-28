import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { IndentationText, type ObjectLiteralElementLike, type ObjectLiteralExpression, Node, Project, QuoteKind, ScriptTarget, StructureKind, SyntaxKind } from "ts-morph";
import { checkAngularEslintVersion, checkTypescriptEslintVersion, dependencyExists, findConfig, getSource, isAngularESLint } from "./config-utils.js";
import { logWarning } from "./log-utils.js";
import { getPreservedOptions } from "./preserved-options.js";

type RuleConfig = "error" | readonly ["error", Readonly<Record<string, unknown>>];

function getEslintRules(cwd: string): Record<string, RuleConfig> {
  return {
    "eqeqeq": "error",
    "no-eval": "error",
    "no-new-wrappers": "error",
    "no-var": "error",
    "prefer-arrow-callback": "error",
    "prefer-rest-params": "error",
    "prefer-template": "error",
    "@typescript-eslint/ban-ts-comment": "error",
    "@typescript-eslint/explicit-function-return-type": "error",
    "@typescript-eslint/method-signature-style": "error",
    "@typescript-eslint/no-array-constructor": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=6.19.0") ? { "@typescript-eslint/no-array-delete": "error" } : {}),
    "@typescript-eslint/no-base-to-string": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=7.15.0") ? {
      "@typescript-eslint/no-empty-object-type": ["error", {
        allowInterfaces: "with-single-extends",
      }],
    } : {}),
    "@typescript-eslint/no-explicit-any": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=8.70.0") ? { "@typescript-eslint/no-generated-empty-object-type": "error" } : {}),
    "@typescript-eslint/no-implied-eval": "error",
    "@typescript-eslint/no-invalid-void-type": "error",
    "@typescript-eslint/no-non-null-assertion": "error",
    "@typescript-eslint/no-unsafe-argument": "error",
    "@typescript-eslint/no-unsafe-assignment": "error",
    "@typescript-eslint/no-unsafe-call": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=8.73.0") ? { "@typescript-eslint/no-unsafe-class-instance-assignment": "error" } : {}),
    "@typescript-eslint/no-unsafe-declaration-merging": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=8.71.0") ? { "@typescript-eslint/no-unsafe-enum-assignment": "error" } : {}),
    ...(checkTypescriptEslintVersion(cwd, ">=7.17.0") ? { "@typescript-eslint/no-unsafe-function-type": "error" } : {}),
    "@typescript-eslint/no-unsafe-member-access": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=8.78.0") ? { "@typescript-eslint/no-unsafe-never": "error" } : {}),
    ...(checkTypescriptEslintVersion(cwd, ">=8.77.0") ? { "@typescript-eslint/no-unsafe-operand": "error" } : {}),
    "@typescript-eslint/no-unsafe-return": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=8.15.0") ? { "@typescript-eslint/no-unsafe-type-assertion": "error" } : {}),
    "@typescript-eslint/no-unsafe-unary-minus": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=8.0.0") ? { "@typescript-eslint/no-wrapper-object-types": "error" } : {}),
    ...(checkTypescriptEslintVersion(cwd, ">=7.4.0") ? {
      "@typescript-eslint/only-throw-error": ["error", {
        allowThrowingAny: false,
        allowThrowingUnknown: false,
      }],
    } : {}),
    "@typescript-eslint/prefer-for-of": "error",
    "@typescript-eslint/prefer-nullish-coalescing": "error",
    "@typescript-eslint/prefer-optional-chain": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=6.19.0") ? { "@typescript-eslint/prefer-promise-reject-errors": "error" } : {}),
    "@typescript-eslint/require-array-sort-compare": "error",
    ...(checkTypescriptEslintVersion(cwd, ">=8.78.0") ? { "@typescript-eslint/restrict-comparison-operands": "error" } : {}),
    "@typescript-eslint/restrict-plus-operands": ["error", {
      allowAny: false,
      allowBoolean: false,
      allowNullish: false,
      allowNumberAndString: false,
      allowRegExp: false,
    }],
    "@typescript-eslint/restrict-template-expressions": ["error", {
      allow: [],
      allowAny: false,
      allowBoolean: false,
      allowNullish: false,
      allowNumber: false,
      allowRegExp: false,
    }],
    "@typescript-eslint/strict-boolean-expressions": ["error", {
      allowNumber: false,
      allowString: false,
    }],
    ...(checkTypescriptEslintVersion(cwd, ">=8.53.0") ? { "@typescript-eslint/strict-void-return": "error" } : {}),
    "@typescript-eslint/unbound-method": checkTypescriptEslintVersion(cwd, ">=8.78.0") ? ["error", {
      checkImplementations: true,
    }] : "error",
    "@typescript-eslint/use-unknown-in-catch-callback-variable": "error",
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

/**
 * Get the value of a literal in the source code
 *
 * @param node - AST node of the value
 *
 * @returns The value, or `undefined` if it is not a literal (for example, a variable)
 */
function getLiteralValue(node: Node | undefined): unknown {

  if (Node.isStringLiteral(node) || Node.isNoSubstitutionTemplateLiteral(node) || Node.isNumericLiteral(node)
    || Node.isTrueLiteral(node) || Node.isFalseLiteral(node)) {
    return node.getLiteralValue();
  }

  if (Node.isArrayLiteralExpression(node)) {
    const values = node.getElements().map((element) => getLiteralValue(element));
    return values.includes(undefined) ? undefined : values;
  }

  if (Node.isObjectLiteralExpression(node)) {
    return Object.fromEntries(node.getProperties()
      .filter((property) => property.isKind(SyntaxKind.PropertyAssignment))
      .map((property) => {
        const nameNode = property.getNameNode();
        return [nameNode.isKind(SyntaxKind.StringLiteral) ? nameNode.getLiteralValue() : nameNode.getText(), getLiteralValue(property.getInitializer())];
      }));
  }

  return undefined;

}

/**
 * Get the options already set by the user on a rule, eg. `{ someOption: true }` in `["error", { someOption: true }]`
 *
 * @param rulesObject - AST object containing the rules
 * @param ruleName - Rule name
 *
 * @returns The options, or `undefined` if there are none
 */
function getUserOptions(
  // oxlint-disable-next-line typescript/prefer-readonly-parameter-types
  rulesObject: ObjectLiteralExpression,
  ruleName: string,
): unknown {
  return getLiteralValue(getProperty(rulesObject, ruleName)
    ?.getLastChildByKind(SyntaxKind.ArrayLiteralExpression)
    ?.getElements()[1]);
}

function formatPropertyName(name: string, quote: string): string {
  return /^[a-z_$][\w$]*$/iu.test(name) ? name : `${quote}${name}${quote}`;
}

function formatValue(value: unknown, quote: string): string {

  if (typeof value === "string") {
    const doubleQuoted = JSON.stringify(value);
    return quote === "'" ? `'${doubleQuoted.slice(1, -1).replaceAll(String.raw`\"`, '"').replaceAll("'", String.raw`\'`)}'` : doubleQuoted;
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => formatValue(item, quote)).join(", ")}]`;
  }

  if (typeof value === "object" && value !== null) {
    return `{ ${Object.entries(value).map(([name, item]) => `${formatPropertyName(name, quote)}: ${formatValue(item, quote)}`).join(", ")} }`;
  }

  return String(value);

}

function formatRuleConfig(ruleConfig: RuleConfig, preservedOptions: Readonly<Record<string, unknown>>, quote: string, spaces: number): string {

  const level = formatValue("error", quote);
  const options = Object.entries({ ...(ruleConfig === "error" ? {} : ruleConfig[1]), ...preservedOptions });

  if (options.length === 0) {
    return level;
  }

  const optionsLines = options.map(([name, value]) => `${"".padStart(spaces)}${formatPropertyName(name, quote)}: ${formatValue(value, quote)},\n`);

  return `[${level}, {\n${optionsLines.join("")}}]`;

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
    const spacesMatch = /defineConfig\(.*\r?\n( +)/u.exec(fileContent);
    // oxlint-disable-next-line no-magic-numbers -- No need to store the value here
    const spaces = spacesMatch?.[1]?.length ?? 2;

    const project = new Project({
      manipulationSettings: {
        // oxlint-disable-next-line no-magic-numbers -- No need to store the value here
        indentationText: spaces === 4 ? IndentationText.FourSpaces : IndentationText.TwoSpaces,
      },
      compilerOptions: {
        target: ScriptTarget.Latest,
      },
      useInMemoryFileSystem: true,
    });

    const source = project.createSourceFile(filePath, fileContent);

    /* The first string is generally an `import` or a `require()`, so it reflects the user style */
    const quote = source.getFirstDescendantByKind(SyntaxKind.StringLiteral)?.getQuoteKind() ?? QuoteKind.Double;
    project.manipulationSettings.set({ quoteKind: quote });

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

      const preservedOptions = getPreservedOptions(ruleName, getUserOptions(rulesObject, ruleName));

      const ruleProperty = getProperty(rulesObject, ruleName) ?? rulesObject.addProperty({
        kind: StructureKind.PropertyAssignment,
        name: `${quote}${ruleName}${quote}`,
        initializer: "undefined",
      });

      /* Set separately, as `addProperty()` adds an extra indentation level to multi-line values */
      ruleProperty.getLastChild()?.replaceWithText(formatRuleConfig(ruleErrorConfig, preservedOptions, quote, spaces));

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

            const ruleProperty = getProperty(angularRulesObject, ruleName) ?? angularRulesObject.addProperty({
              kind: StructureKind.PropertyAssignment,
              name: `${quote}${ruleName}${quote}`,
              initializer: "undefined",
            });

            /* Set separately, as `addProperty()` adds an extra indentation level to multi-line values */
            ruleProperty.getLastChild()?.replaceWithText(formatRuleConfig("error", {}, quote, spaces));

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
