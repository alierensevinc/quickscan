const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

/**
 * Sets the iOS Xcode scheme's LaunchAction buildConfiguration to "Release"
 * so running directly from Xcode onto a plugged-in device bundles JS
 * inside the app and runs standalone without Metro.
 */
module.exports = function withReleaseLaunchScheme(config) {
  return withDangerousMod(config, [
    'ios',
    async (modConfig) => {
      const schemesDir = path.join(
        modConfig.modRequest.platformProjectRoot,
        `${modConfig.modRequest.projectName}.xcodeproj`,
        'xcshareddata',
        'xcschemes'
      );

      if (fs.existsSync(schemesDir)) {
        const files = fs
          .readdirSync(schemesDir)
          .filter((file) => file.endsWith('.xcscheme'));

        for (const file of files) {
          const schemePath = path.join(schemesDir, file);
          const xml = fs.readFileSync(schemePath, 'utf8');
          const updated = xml.replace(
            /(<LaunchAction[\s\S]*?buildConfiguration\s*=\s*")Debug(")/,
            '$1Release$2'
          );
          if (updated !== xml) {
            fs.writeFileSync(schemePath, updated, 'utf8');
          }
        }
      }

      return modConfig;
    },
  ]);
};
