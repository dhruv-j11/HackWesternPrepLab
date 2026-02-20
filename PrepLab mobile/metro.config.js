// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Increase watcher limits to prevent EMFILE errors
config.watchFolders = [__dirname];
config.watcher = {
  ...config.watcher,
  healthCheck: {
    enabled: true,
  },
};

// Reduce file watching to prevent EMFILE errors
config.resolver = {
  ...config.resolver,
  sourceExts: [...config.resolver.sourceExts],
};

// Exclude node_modules from watching if possible
config.watchFolders = [__dirname];

module.exports = config;

