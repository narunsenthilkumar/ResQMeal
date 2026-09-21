const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add 'mjs' and 'cjs' to sourceExts so Metro can resolve Firebase JS SDK v11 modules (.m.js / .cjs)
config.resolver.sourceExts.push('mjs', 'cjs');

module.exports = config;
