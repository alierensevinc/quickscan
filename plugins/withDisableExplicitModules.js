const { withXcodeProject } = require('expo/config-plugins');

/**
 * Disables Clang/Swift explicit module dependency scanning on the iOS app target.
 * With `useFrameworks: "static"` (needed by Google Mobile Ads) and Xcode 26/27,
 * explicit module scanning fails to resolve symlinked headers inside
 * `ReactAppDependencyProvider-umbrella.h`.
 */
module.exports = function withDisableExplicitModules(config) {
  return withXcodeProject(config, (modConfig) => {
    const project = modConfig.modResults;
    const configurations = project.pbxXCBuildConfigurationSection();

    for (const key of Object.keys(configurations)) {
      const entry = configurations[key];
      if (!entry || typeof entry !== 'object' || !entry.buildSettings) {
        continue;
      }

      if (entry.buildSettings.PRODUCT_BUNDLE_IDENTIFIER) {
        entry.buildSettings.CLANG_ENABLE_EXPLICIT_MODULES = 'NO';
        entry.buildSettings.SWIFT_ENABLE_EXPLICIT_MODULES = 'NO';
      }
    }

    return modConfig;
  });
};
