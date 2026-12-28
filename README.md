# TypeScript strictly typed

Configure TypeScript, linters (ESLint, Oxlint) and/or additional compilers (Angular) to enforce fully typed code.

A [posts series](https://dev.to/cyrilletuzi/typescript-strictly-typed-5fln) explains the motivation of this lib.

> [!NOTE]
> I’m open to freelance & full-time opportunities.
> Feel free to reach out on [LinkedIn](https://www.linkedin.com/in/cyrilletuzi/) or [Bluesky](https://bsky.app/profile/cyrilletuzi.com).

## Getting started

Just run the following commands in a terminal:

```bash
cd path/to/my-project-with-tsconfig
npx typescript-strictly-typed@latest
```

> [!IMPORTANT]
> Going fully typed is a choice to make at the *very beginning* of a project.
>
> **Enabling all strict options at once in an existing project is not recommended**, as hundred of errors would appear. Converting an existing project to full strict mode is still possible and encouraged, but it should be done *incrementally*, by activating each option *one by one*.

## What does it do?

It modifies these configurations:

- [TypeScript compiler options](https://www.typescriptlang.org/tsconfig)
  - `strict` (includes: `noImplicitAny`, `strictNullChecks`, `alwaysStrict`, `strictBindCallApply`, `strictFunctionTypes`, `strictPropertyInitialization`, `noImplicitThis`, `useUnknownInCatchVariables`)
  - `exactOptionalPropertyTypes`
  - `noFallthroughCasesInSwitch`
  - `noImplicitOverride`
  - `noImplicitReturns`
  - `noPropertyAccessFromIndexSignature`
  - `noUncheckedIndexedAccess`
- [ESLint rules](https://eslint.org/docs/latest/rules/)
  - `eqeqeq`
  - `no-eval`
  - `no-new-wrappers`
  - `no-var`
  - `prefer-arrow-callback`
  - `prefer-rest-params`
  - `prefer-template`
- [TypeScript ESLint rules](https://typescript-eslint.io/rules/)
  - `@typescript-eslint/ban-ts-comment`
  - `@typescript-eslint/explicit-function-return-type`
  - `@typescript-eslint/method-signature-style`
  - `@typescript-eslint/no-array-constructor`
  - `@typescript-eslint/no-array-delete`
  - `@typescript-eslint/no-base-to-string`
  - `@typescript-eslint/no-empty-object-type`
  - `@typescript-eslint/no-explicit-any`
  - `@typescript-eslint/no-generated-empty-object-type`
  - `@typescript-eslint/no-implied-eval`
  - `@typescript-eslint/no-invalid-void-type`
  - `@typescript-eslint/no-non-null-assertion`
  - `@typescript-eslint/no-unsafe-argument`
  - `@typescript-eslint/no-unsafe-assignment`
  - `@typescript-eslint/no-unsafe-call`
  - `@typescript-eslint/no-unsafe-class-instance-assignment`
  - `@typescript-eslint/no-unsafe-declaration-merging`
  - `@typescript-eslint/no-unsafe-enum-assignment`
  - `@typescript-eslint/no-unsafe-function-type`
  - `@typescript-eslint/no-unsafe-member-access`
  - `@typescript-eslint/no-unsafe-never`
  - `@typescript-eslint/no-unsafe-operand`
  - `@typescript-eslint/no-unsafe-return`
  - `@typescript-eslint/no-unsafe-type-assertion`
  - `@typescript-eslint/no-unsafe-unary-minus`
  - `@typescript-eslint/no-wrapper-object-types`
  - `@typescript-eslint/only-throw-error`
  - `@typescript-eslint/prefer-for-of`
  - `@typescript-eslint/prefer-nullish-coalescing`
  - `@typescript-eslint/prefer-optional-chain`
  - `@typescript-eslint/prefer-promise-reject-errors`
  - `@typescript-eslint/require-array-sort-compare`
  - `@typescript-eslint/restrict-comparison-operands`
  - `@typescript-eslint/restrict-plus-operands`
  - `@typescript-eslint/restrict-template-expressions`
  - `@typescript-eslint/strict-boolean-expressions`
  - `@typescript-eslint/strict-void-return`
  - `@typescript-eslint/unbound-method`
  - `@typescript-eslint/use-unknown-in-catch-callback-variable`
- [Oxlint rules](https://oxc.rs/docs/guide/usage/linter/rules.html)
  - same as ESLint rules + TypeScript ESlint rules
- [Angular compiler options](https://angular.dev/reference/configs/angular-compiler-options)
  - `strictInjectionParameters`
  - `strictInputAccessModifiers`
  - `strictUnclaimedEventNames`
- [Angular ESLint options](https://github.com/angular-eslint/angular-eslint)
  - `@angular-eslint/template/no-any`
  - `@angular-eslint/template/no-non-null-assertion`

> [!NOTE]
> For Oxlint, many of the rules require type-aware linting, which require:
> - [additional setup](https://oxc.rs/docs/guide/usage/linter/type-aware.html)
> - version >= 1.51

> [!NOTE]
> To keep configuration concise, not all TypeScript options may be added, if they are already enabled by an existing preset. All ESLint rules will be added, as ESLint configuration is too complex to detect presets.

> [!NOTE]
> Why not Biome?
> 
> Biome initially planned feature parity with ESLint. Unfortunately, this goal has been [abandoned](https://github.com/biomejs/biome/discussions/3). It means that a lot of the lint rules required to enforce strict typing are missing in Biome.
>
> As a consequence, for a project where strict typing is a goal, Biome is probably not the adequate choice, and support for it has been removed from this tool. If one is looking for an alternative to ESLint and an equivalent of Biome, [Oxlint](https://oxc.rs/docs/guide/usage/linter) seems the new way to go.

## License

MIT
