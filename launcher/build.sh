#!/bin/bash
# Builds Civic.apk. Needs Java 17 and an Android SDK in ANDROID_HOME (GitHub's ubuntu runners have both).
# Signing: CIVIC_KEY_B64 (base64 of civic.p12) and CIVIC_KEY_PASS. The key must never change, or updates
# will not install over the old app.
set -euo pipefail
cd "$(dirname "$0")"
B=$(ls -d "$ANDROID_HOME"/build-tools/*/ | grep -Ev "rc|beta|preview" | sort -V | tail -1); B="${B%/}"
A=$(ls "$ANDROID_HOME"/platforms/android-*/android.jar | grep -Ev "beta|preview|ext|-[A-Z]" | sort -V | tail -1)
echo "tools $B, platform $A"
rm -rf out; mkdir -p out/classes
"$B/aapt2" link -o out/base.apk -I "$A" --manifest AndroidManifest.xml
javac -Xlint:-options -source 8 -target 8 -classpath "$A" -d out/classes $(find src -name '*.java')
"$B/d8" --release --min-api 21 --lib "$A" --output out $(find out/classes -name '*.class')
(cd out && jar uf0M base.apk classes.dex)
"$B/zipalign" -f 4 out/base.apk out/aligned.apk
echo "$CIVIC_KEY_B64" | base64 -d > out/civic.p12
"$B/apksigner" sign --ks out/civic.p12 --ks-type PKCS12 --ks-pass env:CIVIC_KEY_PASS --key-pass env:CIVIC_KEY_PASS --min-sdk-version 21 --out Civic.apk out/aligned.apk
rm -f out/civic.p12
"$B/apksigner" verify --print-certs Civic.apk | grep -E "SHA-256"
"$B/aapt2" dump badging Civic.apk | grep -iE "^package|sdkVersion|application-label|uses-permission|launchable"
ls -l Civic.apk
