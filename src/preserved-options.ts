import { type JSONPath, findNodeAtLocation, getNodeValue, parseTree } from "jsonc-parser";
import { modifyJSON } from "./config-utils.js";

type OptionCheck = (value: unknown) => boolean;

function isTrue(value: unknown): boolean {
  return value === true;
}

function isFalse(value: unknown): boolean {
  return value === false;
}

function isBoolean(value: unknown): boolean {
  return typeof value === "boolean";
}

const banTsCommentDefaultDescriptionLength = 3;

/**
 * User options to preserve, with the values for which they are preserved.
 *
 * Only values which are stricter than the ones set by the CLI, or which do not affect type safety, must be listed here.
 * Options lowering type safety are overridden on purpose.
 *
 * TypeScript ESLint rules are listed without prefix, as it is not the same in ESLint and Oxlint.
 */
const preservedOptions: Readonly<Record<string, Readonly<Record<string, OptionCheck>>>> = {
  "prefer-arrow-callback": {
    allowUnboundThis: isFalse,
  },
  "ban-ts-comment": {
    minimumDescriptionLength: (value) => typeof value === "number" && value > banTsCommentDefaultDescriptionLength,
    "ts-expect-error": (value) => value === true
      || (typeof value === "object" && value !== null && "descriptionFormat" in value && typeof value.descriptionFormat === "string"),
  },
  "explicit-function-return-type": {
    allowDirectConstAssertionInArrowFunctions: isFalse,
    allowHigherOrderFunctions: isFalse,
    allowTypedFunctionExpressions: isFalse,
  },
  "no-base-to-string": {
    checkUnknown: isTrue,
    ignoredTypeNames: (value) => Array.isArray(value) && value.length === 0,
  },
  "no-empty-object-type": {
    allowInterfaces: (value) => value === "never",
  },
  "no-explicit-any": {
    /* Only affects the automatic fix */
    fixToUnknown: isBoolean,
  },
  "no-invalid-void-type": {
    /* Can be a list of allowed types, which is stricter than the default `true` */
    allowInGenericTypeArguments: (value) => value === false || Array.isArray(value),
  },
  "only-throw-error": {
    allowRethrowing: isFalse,
  },
  "prefer-nullish-coalescing": {
    ignoreConditionalTests: isFalse,
  },
  "prefer-optional-chain": {
    /* Stylistic */
    checkIfStatements: isBoolean,
  },
  "require-array-sort-compare": {
    ignoreStringArrays: isFalse,
  },
  "strict-boolean-expressions": {
    allowNullableObject: isFalse,
  },
  "unbound-method": {
    checkImplementations: isTrue,
  },
};

/**
 * Get the options set by the user on a rule which must be preserved
 *
 * @param ruleName - Rule name, with its prefix
 * @param userOptions - Options currently set by the user on the rule
 *
 * @returns The options to preserve, empty if there are none
 */
export function getPreservedOptions(ruleName: string, userOptions: unknown): Record<string, unknown> {

  const optionsChecks = preservedOptions[ruleName.replace(/^(?:@typescript-eslint|typescript)\//u, "")];

  if (optionsChecks === undefined || typeof userOptions !== "object" || userOptions === null) {
    return {};
  }

  return Object.fromEntries(Object.entries(userOptions).filter(([name, value]) => optionsChecks[name]?.(value) ?? false));

}

/**
 * Add back the user options which must be preserved, once the strict rules have been set in a JSON configuration
 *
 * @param json - Raw JSON configuration, where strict rules are already set
 * @param rulesPath - Path of the rules in the configuration
 * @param userRules - Rules as they were set by the user
 * @param errorLevel - Error level set by the CLI
 *
 * @returns The updated raw JSON configuration
 */
export function restorePreservedOptions(json: string, rulesPath: Readonly<JSONPath>, userRules: object | undefined, errorLevel: string): string {

  let updatedJson = json;

  for (const [ruleName, userConfig] of Object.entries(userRules ?? {})) {

    const options = getPreservedOptions(ruleName, Array.isArray(userConfig) ? userConfig[1] : undefined);
    const tree = parseTree(updatedJson);
    const ruleNode = tree && findNodeAtLocation(tree, [...rulesPath, ruleName]);

    if (Object.keys(options).length > 0 && ruleNode) {

      const strictConfig: unknown = getNodeValue(ruleNode);
      const strictOptions: unknown = Array.isArray(strictConfig) ? strictConfig[1] : undefined;

      updatedJson = modifyJSON(updatedJson, [...rulesPath, ruleName], [errorLevel, {
        ...(typeof strictOptions === "object" ? strictOptions : {}),
        ...options,
      }]);

    }

  }

  return updatedJson;

}
