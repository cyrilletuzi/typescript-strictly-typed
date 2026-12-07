import { checkDependencyVersion, dependencyExists, findConfig, getConfig, modifyJSON, saveConfig } from "./config-utils.js";
import { logInfo } from "./log-utils.js";

interface TSConfigAngular {
  readonly angularCompilerOptions?: {
    readonly strictInjectionParameters?: boolean;
    readonly strictTemplates?: boolean;
    readonly strictInputAccessModifiers?: boolean;
    readonly strictUnclaimedEventNames?: boolean;
    readonly typeCheckHostBindings?: boolean;
  };
}

/**
 * Enable the following Angular compiler options:
 * - `strictInjectionParameters`
 * - `strictTemplates` (Angular < 22 only, enabled by default in Angular 22)
 * - `strictInputAccessModifiers`
 * - `strictUnclaimedEventNames` (Angular >= 22.2 only)
 * - `typeCheckHostBindings` (Angular 20 only, enabled by default in Angular 21)
 * {@link https://angular.dev/reference/configs/angular-compiler-options}
 *
 * @param cwd - Working directory path
 *
 * @returns A boolean for success or failure
 */
export async function enableAngularStrict(cwd: string): Promise<boolean> {

  if ((findConfig(cwd, ["angular.json", ".angular.json"]) === undefined) && !dependencyExists(cwd, "@angular/core")) {
    logInfo(`Can't find an Angular config file. Skipping this configuration.`);
    return false;
  }

  const file = findConfig(cwd, ["tsconfig.base.json", "tsconfig.json"]);

  if (file === undefined) {
    return false;
  }

  const config = await getConfig<TSConfigAngular>(cwd, file);

  if (!config) {
    return false;
  }

  config.raw = modifyJSON(config.raw, ["angularCompilerOptions", "strictInjectionParameters"], true);
  if (checkDependencyVersion(cwd, "@angular/compiler", "<22.0.0")) {
    config.raw = modifyJSON(config.raw, ["angularCompilerOptions", "strictTemplates"], true);
  }
  config.raw = modifyJSON(config.raw, ["angularCompilerOptions", "strictInputAccessModifiers"], true);

  if (checkDependencyVersion(cwd, "@angular/compiler", ">=22.2.0")) {
    config.raw = modifyJSON(config.raw, ["angularCompilerOptions", "strictUnclaimedEventNames"], true);
  }

  if (checkDependencyVersion(cwd, "@angular/compiler", ">=20.0.0") && checkDependencyVersion(cwd, "@angular/compiler", "<21.0.0")) {
    config.raw = modifyJSON(config.raw, ["angularCompilerOptions", "typeCheckHostBindings"], true);
  }

  return saveConfig(cwd, file, config);

}
