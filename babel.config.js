module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['.'],
        alias: {
          '@screens': './src/screens',
          '@components': './src/components',
          '@services': './src/services',
          '@hooks': './src/hooks',
          '@context': './src/context',
          '@types': './src/types',
          '@assets': './src/assets',
          '@constants': './src/constants',
        },
      },
    ],
  ],
};
