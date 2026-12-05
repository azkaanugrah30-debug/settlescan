// Local config plugin: build native libraries for arm64-v8a only.
//
// The default universal APK bundles native .so libraries for four CPU
// architectures (arm64-v8a, armeabi-v7a, x86, x86_64) — about 155 MB of the
// 172 MB APK. Modern Android phones (including Solana Seeker) are arm64, so
// restricting the build to arm64-v8a cuts the APK to roughly 60 MB.
let withGradleProperties
try {
  ;({ withGradleProperties } = require('expo/config-plugins'))
} catch {
  ;({ withGradleProperties } = require('@expo/config-plugins'))
}

module.exports = function withArm64Only(config) {
  return withGradleProperties(config, (config) => {
    const key = 'reactNativeArchitectures'
    config.modResults = config.modResults.filter((item) => !(item.type === 'property' && item.key === key))
    config.modResults.push({ type: 'property', key, value: 'arm64-v8a' })
    return config
  })
}
