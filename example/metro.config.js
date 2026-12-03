const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const libRoot = path.resolve(projectRoot, '..');

const config = getDefaultConfig(projectRoot);

// Use the library straight from source (live edits) ...
config.watchFolders = [libRoot];

// ... but make sure there is exactly one copy of react / react-native:
// ignore the library's own node_modules and resolve everything from the example's.
const escapedLibModules = path.join(libRoot, 'node_modules').replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
config.resolver.blockList = [new RegExp(`${escapedLibModules}[\\\\/].*`)];
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, 'node_modules')];
config.resolver.extraNodeModules = {
  '@itsomkar30/react-native-liquidglass': libRoot,
};

module.exports = config;
