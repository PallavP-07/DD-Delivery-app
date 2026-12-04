npx expo prebuild --clean
npx expo run:android

# or

npx expo run:ios
npx expo start --clear

expo app start
npx expo start

make release build apk
./gradlew assembleRelease

make release prod build aab
./gradlew bundleRelease

keytool -list -v -keystore "$HOME/.android/upload-key.keystore"

Keep release signing files outside the repository and passwords in a protected
CI/EAS secret store. A signing keystore was previously committed, so treat it
as compromised: rotate/reset the upload key if it is used for a release, and
purge the exposed file from Git history before sharing or publishing history.

keytool -genkeypair -v \
-keystore "$HOME/.android/my-release-key.keystore" \
-alias my-key-alias \
-keyalg RSA \
-keysize 2048 \
-validity 10000
