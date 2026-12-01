#!/data/data/com.termux/files/usr/bin/bash
set -e
export JAVA_HOME=$PREFIX/lib/jvm/java-17-openjdk
export PATH=$JAVA_HOME/bin:$PATH
export ANDROID_HOME=$HOME/android-sdk
cd ~/Hoya-
npm run build
npx cap sync android
cd android
./gradlew assembleDebug --no-daemon
cp app/build/outputs/apk/debug/app-debug.apk /sdcard/Download/Hoya.apk
echo "Terminé : Téléchargements/Hoya.apk"
