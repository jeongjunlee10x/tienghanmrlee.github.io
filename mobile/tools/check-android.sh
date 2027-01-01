#!/usr/bin/env bash
set -euo pipefail
apk=mobile/android/app/build/outputs/apk/debug/app-debug.apk
app=vn.mrlee.tienghan
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb install "$apk"
for attempt in 1 2; do
  adb shell am force-stop "$app"
  adb shell am start -W -n "$app/.MainActivity"
  loaded=false
  for i in {1..10}; do
    sleep 4
    adb shell pidof "$app" || { adb logcat -b crash -d | tail -60; exit 1; }
    if adb shell uiautomator dump /sdcard/ui.xml && adb shell cat /sdcard/ui.xml > "$RUNNER_TEMP/ui.xml" &&
       grep -q 'android.webkit.WebView' "$RUNNER_TEMP/ui.xml" && grep -q "$app" "$RUNNER_TEMP/ui.xml"; then
      loaded=true
      break
    fi
  done
  if ! "$loaded"; then
    adb shell dumpsys activity activities | grep -E 'topResumedActivity|mResumedActivity' || true
    exit 1
  fi
  adb install -r "$apk"
done
adb uninstall "$app"
