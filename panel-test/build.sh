#!/bin/bash
# Needs Java 17 and an Android SDK in ANDROID_HOME (GitHub's ubuntu runners have both).
set -euo pipefail
cd "$(dirname "$0")"
B=$(ls -d "$ANDROID_HOME"/build-tools/*/ | grep -Ev "rc|beta|preview" | sort -V | tail -1); B="${B%/}"
A=$(ls "$ANDROID_HOME"/platforms/android-*/android.jar | grep -Ev "beta|preview|ext|-[A-Z]" | sort -V | tail -1)
echo "tools $B, platform $A"
rm -rf out; mkdir -p out/classes
"$B/aapt2" link -o out/base.apk -I "$A" --manifest AndroidManifest.xml
javac -Xlint:-options -source 8 -target 8 -classpath "$A" -d out/classes $(find src -name '*.java')
"$B/d8" --min-api 21 --lib "$A" --output out $(find out/classes -name '*.class')
(cd out && jar uf0M base.apk classes.dex)
"$B/zipalign" -f 4 out/base.apk out/aligned.apk
# throwaway key: a later build has a new key, so uninstall the old test app first
keytool -genkeypair -keystore out/test.keystore -storepass android -keypass android -alias test -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Panel Test"
"$B/apksigner" sign --ks out/test.keystore --ks-pass pass:android --min-sdk-version 21 --out CivicTest.apk out/aligned.apk
"$B/apksigner" verify --verbose CivicTest.apk
"$B/aapt2" dump badging CivicTest.apk | grep -iE "^package|sdkVersion|application-label|targetSdk|uses-permission|launchable"
