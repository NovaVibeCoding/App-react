// babel.config.js — SDK 50+
module.exports = function (api) {
  api.cache(true);
  return {
    // Expo Router est déjà inclus via le preset
    presets: ['babel-preset-expo'],
    plugins: [
      // (optionnel) tes autres plugins Babel ici
      'react-native-reanimated/plugin', // ⚠️ doit rester le DERNIER
    ],
  };
};

