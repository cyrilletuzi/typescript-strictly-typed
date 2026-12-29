# Changelog

## 3.39.0 (2026-12-29)

- feat: add `@typescript-eslint/no-unsafe-never`
- feat: add `@typescript-eslint/only-throw-error` (disallowing `any` and `unknown`)
- feat: add `@typescript-eslint/prefer-promise-reject-errors`
- feat: add `@typescript-eslint/restrict-comparison-operands`
- feat: stricter `@typescript-eslint/unbound-method` options in ESLint (enable `checkImplementations`)
- feat: when a rule is already configured, preserve the user options which are stricter than the ones set by this tool, or which do not affect type safety (options lowering type safety are still overridden)

## 3.38.1 (2026-12-22)

- fix: spaces management in ESLint flat config

## 3.38.0 (2026-12-22)

- feat: add `@typescript-eslint/no-unsafe-operand`
- fix: keep user quotes on existing rules in ESLint flat config

## 3.37.1 (2026-12-07)

- Update dependencies to fix a security issue in `minimatch`

## 3.37.0 (2026-11-23)

- feat: add `typescript/no-unsafe-class-instance-assignment` in Oxlint

## 3.36.0 (2026-11-17)

- feat: add `@typescript-eslint/no-unsafe-class-instance-assignment`
- fix: update dependencies to fix a security issue in a subdependency (`minimatch`)

## 3.35.1 (2026-11-06)

- check for `tsrs` too for oxlint configuration

## 3.35.0 (2026-11-03)

- fix: `@typescript-eslint/method-signature-style` was not added in ESLint flat config
- feat: add `no-eval`
- feat: add `no-new-wrappers`
- feat: add `no-var`
- feat: add `prefer-rest-params`
- feat: add `@typescript-eslint/ban-ts-comment` (disallow `@ts-ignore` and `@ts-nocheck`, require a description for `@ts-expect-error`)
- feat: add `@typescript-eslint/no-array-constructor`
- feat: add `@typescript-eslint/no-array-delete`
- feat: add `@typescript-eslint/no-base-to-string`
- feat: add `@typescript-eslint/no-empty-object-type` (allowing interfaces with a single `extends`)
- feat: add `@typescript-eslint/no-generated-empty-object-type`
- feat: add `@typescript-eslint/no-implied-eval`
- feat: add `@typescript-eslint/no-invalid-void-type`
- feat: add `@typescript-eslint/no-unsafe-declaration-merging`
- feat: add `@typescript-eslint/no-unsafe-enum-assignment`
- feat: add `@typescript-eslint/no-unsafe-function-type`
- feat: add `@typescript-eslint/no-unsafe-unary-minus`
- feat: add `@typescript-eslint/no-wrapper-object-types`
- feat: add `@typescript-eslint/require-array-sort-compare`
- feat: add `@typescript-eslint/unbound-method`
- feat: stricter `@typescript-eslint/restrict-template-expressions` options (disallow `any`, booleans, `never`, nullish values, numbers, regular expressions, and the default allowed types `Error`, `URL` and `URLSearchParams`)

## 3.34.0 (2026-10-10)

- Remove Deno support as it has been [discontinued](https://deno.com/blog/cloudflare).

## 3.33.0 (2026-09-24)

- Add `strictUnclaimedEventNames` in Angular >= 22.2

## 3.32.0 (2026-09-22)

- Add `@typescript-eslint/method-signature-style` in ESLint and its equivalent in Oxlint

## 3.31.1 (2026-08-19)

- update js-yaml to 5.3.0 to fix vulnerability

## 3.31.0 (2026-06-03)

- do not set `strictTemplates` in Angular >= 22 projects, as it is now the default

## 3.30.0 (2026-05-15)

- add `prefer-arrow-callback` in oxlint (added in v1.65)

## 3.29.0 (2026-03-23)

- Take into account `strict` is enabled by default in TypeScript version >= 6

## 3.28.0 (2026-03-11)

- Support `.oxlintrc.jsonc`

## 3.27.0 (2026-03-05)

- New `@angular-eslint/template/no-non-null-assertion` rule (Angular ESLint version >= 21.3)

## 3.26.0 (2026-03-02)

- Set `typeAware` in oxlint configuration (version >= 1.51)

## 3.25.0 (2026-02-26)

- Add support for Oxlint

Note that many Oxlint rules require type-aware linting, which require [additional setup](https://oxc.rs/docs/guide/usage/linter/type-aware.html), and to activate it each time the command is launched: `npx oxlint --type-aware`.

- Remove support for Biome

Why? Biome initially planned feature parity with ESLint. Unfortunately, this goal has been [abandoned](https://github.com/biomejs/biome/discussions/3). It means that a lot of the lint rules required to enforce strict typing are missing in Biome.

As a consequence, for a project where strict typing is a goal, Biome is probably not the adequate choice, and support for it has been removed from this tool. If one is looking for an alternative to ESLint and an equivalent of Biome, [Oxlint](https://oxc.rs/docs/guide/usage/linter) seems the new way to go.

## 3.24.0 (2026-02-09)

- Support array configuration in `defineConfig()`
- Do not set `tsconfigRootDir` when TypeScript ESLint version is >= 8.38, as it is now automatically inferred
- Internal: remove `chalk` dependency in favor of native Node `styleText`

## 3.23.0 (2026-01-13)

- New lint rule: `@typescript-eslint/strict-void-return`

## 3.22.0 (2025-10-24)

- Do not add `typeCheckHostBindings` in Angular >=21 projects as it is now the default

## 3.21.0 (2025-04-23)

- New Angular 20 compiler option: `typeCheckHostBindings`

## 3.20.0 (2024-11-18)

- New ESLint rule: `@typescript-eslint/no-unsafe-type-assertion`

## 3.19.0 (2024-06-20)

- Add support for Deno configuration

## 3.18.0 (2024-06-10)

- Configure TypeScript ESLint type checking automatically

## 3.17.0 (2024-06-09)

- New ESLint rules:
  - `@typescript-eslint/no-unsafe-argument`
  - `@typescript-eslint/no-unsafe-assignment`
  - `@typescript-eslint/no-unsafe-call`
  - `@typescript-eslint/no-unsafe-member-access`
  - `@typescript-eslint/no-unsafe-return`
- Better support for ESLint flat config

## 3.14.0 (2024-06-08)

- Support for Biome. Initial rules:
  - `noDoubleEquals`
  - `noExplicitAny`
  - `noImplicitAnyLet`
  - `noNonNullAssertion`
  - `useArrowFunction`
  - `useForOf`
  - `useOptionalChain`
  - `useTemplate`

  Note that some options are already included in the `recommended` preset, so they are not added if the preset is enabled, to keep configuration concise.

## 3.13.0 (2024-06-06)

- Remove `allowExpression` option in `@typescript-eslint/explicit-function-return-type` as it is less noisy now
- Enforce sub options if `tsconfig.json` extends another one
- Fix detection of type checked lint in `eslint.config.js`

## 3.11.0 (2024-05-29)

New lint rules:
- `@typescript-eslint/strict-boolean-expressions`
- `@typescript-eslint/restrict-template-expressions`
- `@typescript-eslint/prefer-optional-chain`
- `prefer-arrow-callback`
- `@typescript-eslint/prefer-for-of`

Only add TypeScript ESLint rules which require type checking in configurations were it is enabled.

Enforce lint rules sub-options.

## 3.6.0 (2024-05-17)

- Partial support for ESLint 9 new flat config

## 3.4.0 (2023-05-16)

New lint rules:
- `prefer-template`
- `@typescript-eslint/explicit-function-return-type` (replaces `@typescript-eslint/explicit-module-boundary-types`)
- `@typescript-eslint/prefer-nullish-coalescing`
- `@typescript-eslint/use-unknown-in-catch-callback-variable`
- `@typescript-eslint/no-non-null-assertion`
- `@typescript-eslint/restrict-plus-operands`

## 3.3.0 (2023-05-24)

- New ESLint rule: `eqeqeq`

## 3.2.0 (2023-04-14)

- Check Git status is clean before doing anything

## 3.1.0 (2023-03-17)

- Now checking if `@typescript-eslint/eslint-plugin` is installed, instead of specific frameworks configurations that changes every two minutes.
- Support `.eslintrc.cjs`.

## 3.0.6 (2023-03-17)

- Requires Node >= 16
- Only add `forceConsistentCasingInFileNames` in TypeScript <= 4.9, as it is now true by default in TypeScript >= 5.0.
- Add back `exactOptionalPropertyTypes`. It is reliable for owned code. Issues are only because of some libraries, so if a library is not correct regarding this check, it should be reported to the lib repo, and temporarily add `skipLibCheck` to `tsconfig.json`.
- Add back `noUncheckedIndexedAccess` if TypeScript >= 5.0. It was reverted because the compiler is not smart enough in some cases. First case was dynamic objects (`Record` or `{ [key: string]: string }`): but now TypeScript >= 5.0 infers correctly if is checked before (`if ('someProperty' in someObject)`). Second case is still there and is when accessing directly a speficic array value (`myArray[2]`) but those cases mainly happen because of old JavaScript syntaxes, there are easily avoided with modern syntaxes (like `for...of`, `?.`, `??`).

## 2.13.0 (2022-04-11)

Remove support for TSLint and Codelyzer.

## 2.12.2 (2021-11-24)

Fix a dependency issue.

## 2.12.1 (2021-11-19)

Just a documentation update.

## 2.12.0 (2021-11-04)

### Feature

Disable the addition of `exactOptionalPropertyTypes` for now, as too much libraries are not supporting it yet.

## 2.11.0 (2021-08-27)

### Feature

Add a new `tsconfig.json` rule in projects with TypeScript >= 4.4:
- `exactOptionalPropertyTypes`

## 2.10.0 (2021-08-23)

### Feature

Preserve comments in JSON files.

## 2.9.0 (2021-06-04)

### Feature

Add a new `tsconfig.json` rule in projects with TypeScript >= 4.3:
- `noImplicitOverride`

Reminder: a Node LTS version is required, so Node 10 may still work but is no longer supported.

## 2.8.0 (2021-04-19)

### Features

For ESLint:
- add `@typescript-eslint/explicit-module-boundary-types` instead of `@typescript-eslint/explicit-function-return-type`
- preserve advanced options if rules already exist
- do not add TypeScript rules twice if already done in an `override`

## 2.7.0 (2021-02-24)

### Feature

Add `tsconfig.json` rule:
- `noPropertyAccessFromIndexSignature` (TypeScript >= 4.2)

## 2.6.0 (2021-01-21)

Reverting the addition of `noUncheckedIndexedAccess` flag.
Currently it reports too much false positives,
which probably explains why it is not part of the `strict` mode.

## 2.5.0 (2021-01-03)

### Feature

Add `@angular-eslint/template/no-any` rule in relevant projects.

## 2.4.0 (2020-11-20)

### Features

Add `tsconfig.json` rules:
- `forceConsistentCasingInFileNames`
- `noFallthroughCasesInSwitch`
- `noImplicitReturns`

## 2.3.1 (2020-11-16)

### Bug fixes

- Override ESLint rules if already here but disabled
- Always add ESLint rules at root level even when there are overrides

## 2.3.0 (2020-11-16)

### Feature

Support adding ESLint strict rules in `overrides`, which means support for `@angular-eslint`!

## 2.2.0 (2020-11-10)

### Feature

For Angular projects still using TSLint/Codelyzer, add the following lint option:
- [`template-no-any`](http://codelyzer.com/rules/template-no-any/)

## 2.1.2 (2020-10-07)

No change.

New release for internal purposes.

## 2.1.1 (2020-10-07)

No change, new release for internal purposes.

## 2.1.0 (2020-10-02)

### Feature

- For Angular projects, update to last Angular strict compiler options:
  - `fullTemplateTypeCheck` is not required anymore as it is replaced by `strictTemplates`
  - add new `strictInputAccessModifiers` option

## 2.0.0 (2020-05-24)

### Features

- Look for `tsconfig.base.json` to support new "solution style" configuration introduced in
[TypeScript 3.9](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-9.html#support-for-solution-style-tsconfigjson-files) and already used by Angular 10.

- Enable full strict mode for Angular projects, to align with new Angular 10 recommandations
(previously `strictPropertyInitialization` was disabled).

## 1.1.1 (2020-03-13)

No code change, just rebuild with latest `minimist` dependency to fix security audits.

## 1.1.0 (2020-01-30)

### Feature

Clean up `tsconfig.json` options already included in `strict` mode.

## 1.0.0 (2020-01-13)

Initial release.
