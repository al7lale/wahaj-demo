# Wahaj II Light

Isolated Three.js visual trial based on e76905e. Tap the star in the combat toolbar to compare against the original. The choice persists locally. No changes to simulation timing, damage, enemy logic or the camera. Decorative architecture reuses the horizon cutaway. The floor texture is generated once at startup, not per frame.

Run node lan.cjs for browser play. Build with Gradle 8.13, Android SDK 36 and JDK 21 using gradle -p android assembleDebug. The private debug application com.wahaj.light uses the device's hardware-accelerated WebView with local assets and separate storage. Requires Android 9+ and a current WebView with WebGL 2. Network modes remain in the browser edition. No Play Store publishing. The APK has no INTERNET permission.

Tests on Windows used Chromium with software rendering. Run node tests/light.cjs light to capture toggles on a seeded round. Extract the APK's assets directory to android/build/verify before node tests/light-app.cjs. This checks touch events and camera stability in Chromium, not the native activity or a physical phone. The original 90 Node tests and rank checks passed. No claim of phone FPS. The test APK was 3,572,021 bytes. Its v2 signature and 65 packed game files were checked.

For temporary LAN testing copy android/build/outputs/apk/debug/WahajLight-debug.apk to android/build/Wahaj-II-Light.apk and use node tools/light-lan.cjs with the current private 192.168.x.x host address on a trusted /24 LAN. The server exits after 12 hours.
