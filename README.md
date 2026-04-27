npx expo prebuild --clean
npx expo run:android

# or

npx expo run:ios
npx expo start --clear
 
expo app start
npx expo start

make release build  apk 
./gradlew assembleRelease


make release prod build aab
./gradlew bundleRelease



keytool -list -v -keystore android/app/upload-key.keystoren




keytool -genkeypair -v \
-keystore my-release-key.keystore \
-alias my-key-alias \
-keyalg RSA \
-keysize 2048 \
-validity 10000