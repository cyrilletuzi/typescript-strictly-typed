import type { JSONPath } from "jsonc-parser";
import { type Config, checkAngularEslintVersion, checkTypescriptEslintVersion, dependencyExists, findConfig, getConfig, getSource, isAngularESLint, modifyJSON, saveConfig } from "./config-utils.js";
import { enableESLintFlatStrict } from "./eslint-flat-strict.js";
import { logInfo, logWarning } from "./log-utils.js";
import { restorePreservedOptions } from "./preserved-options.js";

type ESLintErrorLevel = "error" | "warn" | "off";

interface ESLintRules {
  readonly "eqeqeq"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "no-eval"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "no-new-wrappers"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "no-var"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "prefer-arrow-callback"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "prefer-rest-params"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "prefer-template"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/ban-ts-comment"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/explicit-function-return-type"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown];
  readonly "@typescript-eslint/method-signature-style"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown];
  // In recommended
  readonly "@typescript-eslint/no-array-constructor"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/no-array-delete"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/no-base-to-string"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended
  readonly "@typescript-eslint/no-empty-object-type"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/no-explicit-any"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/no-generated-empty-object-type"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/no-implied-eval"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In strict
  readonly "@typescript-eslint/no-invalid-void-type"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/no-non-null-assertion"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/no-unsafe-argument"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/no-unsafe-assignment"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/no-unsafe-call"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/no-unsafe-class-instance-assignment"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended
  readonly "@typescript-eslint/no-unsafe-declaration-merging"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/no-unsafe-enum-assignment"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended
  readonly "@typescript-eslint/no-unsafe-function-type"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/no-unsafe-member-access"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/no-unsafe-never"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/no-unsafe-operand"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/no-unsafe-return"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/no-unsafe-type-assertion"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/no-unsafe-unary-minus"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended
  readonly "@typescript-eslint/no-wrapper-object-types"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/only-throw-error"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/prefer-for-of"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/prefer-nullish-coalescing"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/prefer-optional-chain"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/prefer-promise-reject-errors"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/require-array-sort-compare"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/restrict-comparison-operands"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/restrict-plus-operands"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/restrict-template-expressions"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/strict-boolean-expressions"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/strict-void-return"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  // In recommended-type-checked
  readonly "@typescript-eslint/unbound-method"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@typescript-eslint/use-unknown-in-catch-callback-variable"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@angular-eslint/template/no-any"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
  readonly "@angular-eslint/template/no-non-null-assertion"?: ESLintErrorLevel | readonly [ESLintErrorLevel, unknown?];
}

interface ESLintParserOptions {
  readonly project?: boolean | string | string[];
}

interface ESLint {
  readonly parserOptions?: ESLintParserOptions;
  readonly rules?: ESLintRules;
  readonly plugins?: readonly string[];
  readonly extends?: string | readonly string[];
  readonly overrides?: readonly {
    readonly files?: string | readonly string[];
    readonly parserOptions?: ESLintParserOptions;
    readonly plugins?: readonly string[];
    readonly extends?: string | readonly string[];
    readonly rules?: ESLintRules;
  }[];
}

interface PackageJSON {
  eslintConfig?: ESLint;
}


function addTSConfig(
  cwd: string,
  // oxlint-disable-next-line typescript/prefer-readonly-parameter-types -- Mutability wanted here
  config: Config<ESLint>,
  path: Readonly<JSONPath>,
  rules?: ESLint["rules"],
): void {

  config.raw = modifyJSON(config.raw, [...path, "rules", "eqeqeq"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "no-eval"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "no-new-wrappers"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "no-var"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "prefer-arrow-callback"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "prefer-rest-params"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "prefer-template"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/ban-ts-comment"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/explicit-function-return-type"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/method-signature-style"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-array-constructor"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=6.19.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-array-delete"], "error");
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-base-to-string"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=7.15.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-empty-object-type"], ["error", {
      allowInterfaces: "with-single-extends",
    }]);
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-explicit-any"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=8.70.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-generated-empty-object-type"], "error");
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-implied-eval"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-invalid-void-type"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-non-null-assertion"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-argument"], "error");
  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-assignment"], "error");
  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-call"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=8.73.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-class-instance-assignment"], "error");
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-declaration-merging"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=8.71.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-enum-assignment"], "error");
  }

  if (checkTypescriptEslintVersion(cwd, ">=7.17.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-function-type"], "error");
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-member-access"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=8.78.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-never"], "error");
  }

  if (checkTypescriptEslintVersion(cwd, ">=8.77.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-operand"], "error");
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-return"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=8.15.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-type-assertion"], "error");
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-unsafe-unary-minus"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=8.0.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/no-wrapper-object-types"], "error");
  }

  if (checkTypescriptEslintVersion(cwd, ">=7.4.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/only-throw-error"], ["error", {
      allowThrowingAny: false,
      allowThrowingUnknown: false,
    }]);
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/prefer-for-of"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/prefer-nullish-coalescing"], "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/prefer-optional-chain"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=6.19.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/prefer-promise-reject-errors"], "error");
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/require-array-sort-compare"], "error");

  if (checkTypescriptEslintVersion(cwd, ">=8.78.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/restrict-comparison-operands"], "error");
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/restrict-plus-operands"], ["error", {
    allowAny: false,
    allowBoolean: false,
    allowNullish: false,
    allowNumberAndString: false,
    allowRegExp: false,
  }]);

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/restrict-template-expressions"], ["error", {
    allow: [],
    allowAny: false,
    allowBoolean: false,
    allowNullish: false,
    allowNumber: false,
    allowRegExp: false,
  }]);

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/strict-boolean-expressions"], ["error", {
    allowNumber: false,
    allowString: false
  }]);

  if (checkTypescriptEslintVersion(cwd, ">=8.53.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/strict-void-return"], "error");
  }

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/unbound-method"], checkTypescriptEslintVersion(cwd, ">=8.78.0") ? ["error", {
    checkImplementations: true,
  }] : "error");

  config.raw = modifyJSON(config.raw, [...path, "rules", "@typescript-eslint/use-unknown-in-catch-callback-variable"], "error");

  config.raw = restorePreservedOptions(config.raw, [...path, "rules"], rules, "error");

}

function addAngularHTMLConfig(
  cwd: string,
  // oxlint-disable-next-line typescript/prefer-readonly-parameter-types -- Mutability wanted here
  config: Config<ESLint>,
  path: Readonly<JSONPath>,
): void {

  config.raw = modifyJSON(config.raw, [...path, "rules", "@angular-eslint/template/no-any"], "error");

  if (checkAngularEslintVersion(cwd, ">=21.3.0")) {
    config.raw = modifyJSON(config.raw, [...path, "rules", "@angular-eslint/template/no-non-null-assertion"], "error");
  }

}

function normalizeConfigToArray(config?: string | readonly string[]): string[] {

  if (Array.isArray(config)) {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Type lost by Array.isArray()
    return config as string[];
  }

  return typeof config === "string" ? [config] : [];

}

/**
 * Enable strict ESLint rules
 * {@link https://github.com/typescript-eslint/typescript-eslint/tree/master/packages/eslint-plugin}
 *
 * @param cwd - Working directory path
 *
 * @returns A boolean for success or failure
 */
export async function enableESLintStrict(cwd: string): Promise<boolean> {

  if (enableESLintFlatStrict(cwd)) {
    return true;
  }

  const possibleConfigFiles = ["eslint.config.js", "eslint.config.mjs", ".eslintrc.js", ".eslintrc.cjs", ".eslintrc.yaml", ".eslintrc.yml", ".eslintrc.json", "package.json"];
  const tsFilesConfig = "*.ts";
  const htmlFilesConfig = "*.html";

  let config: Config<ESLint> | null | undefined;
  let packageJSONConfig: Config<PackageJSON> | undefined = undefined;

  const file = findConfig(cwd, possibleConfigFiles);
  if (file === undefined) {
    logInfo(`Can't find an ESLint config file. Skipping this configuration.`);
    return false;
  }

  if (file === "eslint.config.js" || file === "eslint.config.mjs") {
    config = {
      source: getSource(cwd, file),
      raw: JSON.stringify({ rules: {} }),
      json: { rules: {} },
    };
  } else if (file === "package.json") {
    packageJSONConfig = await getConfig<PackageJSON>(cwd, file);
    if (!packageJSONConfig?.json.eslintConfig) {
      return false;
    }
    config = {
      raw: JSON.stringify(packageJSONConfig.json.eslintConfig),
      json: packageJSONConfig.json.eslintConfig,
    };
  } else {
    config = await getConfig<ESLint>(cwd, file);
  }

  if (!config) {
    return false;
  }

  let tsConfigAdded = false;

  /* If there is an override, rules must be set inside it, or they won't be checked */
  for (const [index, override] of Object.entries(config.json.overrides ?? [])) {

    const indexNumber = Number(index);

    const files = normalizeConfigToArray(override.files);

    if (files.some((fileItem) => fileItem.includes(tsFilesConfig))) {

      if (config.json.overrides?.[indexNumber]?.parserOptions?.project === undefined) {
        config.raw = modifyJSON(config.raw, ["overrides", indexNumber, "parserOptions", "project"], true);
      }

      addTSConfig(cwd, config, ["overrides", indexNumber], config.json.overrides?.[indexNumber]?.rules);

      tsConfigAdded = true;

    }

    if (isAngularESLint(cwd) && files.some((fileItem) => fileItem.includes(htmlFilesConfig))) {

      addAngularHTMLConfig(cwd, config, ["overrides", indexNumber]);

    }

  }

  /* Add rules at root level */
  if (!tsConfigAdded) {

    if (config.json.parserOptions?.project === undefined) {
      config.raw = modifyJSON(config.raw, ["parserOptions", "project"], true);
    }

    addTSConfig(cwd, config, [], config.json.rules);
  }

  if (!dependencyExists(cwd, "@typescript-eslint/eslint-plugin") && !dependencyExists(cwd, "typescript-eslint")) {
    logWarning(`'@typescript-eslint/eslint-plugin' or 'typescript-eslint' dependency must be installed, otherwise rules will not be checked.`);
  }

  if (packageJSONConfig) {
    config.raw = modifyJSON(packageJSONConfig.raw, ["eslintConfig"], config.json);
    return saveConfig(cwd, file, packageJSONConfig);
  }

  if (file === "eslint.config.js" || file === "eslint.config.mjs") {
    logWarning(`The project is using the new ${file} format, and it cannot be overwrited directly, as it could mess up with advanced configuration. So the new strict configuration was saved in eslint.config.json. eslint.config.json is not recognized by ESLint, it is needed to manually copy the options from eslint.config.json to ${file}. Once done, eslint.config.json can be deleted.`);
    return saveConfig(cwd, "eslint.config.json", config);
  }

  if (file === ".eslintrc.js") {
    logWarning("The project is using the advanced .eslintrc.js format, and it cannot be overwrited directly, as it could mess up with advanced configuration. So the new strict configuration was saved in .eslintrc.json. As .eslintrc.js has precedence over .eslintrc.json, it is needed to manually copy the options from .eslintrc.json to .eslintrc.js. Once done, .eslintrc.json can be deleted.");
    return saveConfig(cwd, ".eslintrc.json", config);
  }

  if (file === ".eslintrc.cjs") {
    logWarning("The project is using the advanced .eslintrc.cjs format, and it cannot be overwrited directly, as it could mess up with advanced configuration. So the new strict configuration was saved in .eslintrc.json. As .eslintrc.cjs has precedence over .eslintrc.json, it is needed to manually copy the options from .eslintrc.json to .eslintrc.cjs. Once done, .eslintrc.json can be deleted.");
    return saveConfig(cwd, ".eslintrc.json", config);
  }

  return saveConfig(cwd, file, config);

}
