// Expo Metro config + a small resolver alias.
//
// react-native-gifted-charts statically requires 'react-native-linear-gradient'
// (with an expo-linear-gradient runtime fallback). We don't install the native
// linear-gradient module — it wouldn't work in Expo Go — so Metro would fail to
// resolve that static require. Redirect it to expo-linear-gradient, which has
// the same `.LinearGradient` export and runs in Expo Go.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-native-linear-gradient') {
    return context.resolveRequest(context, 'expo-linear-gradient', platform);
  }
  return originalResolveRequest
    ? originalResolveRequest(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
