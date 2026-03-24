module.exports = {
  preset: 'react-native',
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|react-native-mmkv|react-native-safe-area-context|react-native-nitro-modules)/)',
  ],
  setupFiles: ['./jest.setup.js'],
};
