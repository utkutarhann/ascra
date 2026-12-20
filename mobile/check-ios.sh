#!/bin/bash
set -euo pipefail
if [[ -n "${GITHUB_ACTIONS:-}" ]]; then
  XCODE=$(python3 -c 'import glob,re; apps=glob.glob("/Applications/Xcode_26*.app");print(max(apps,key=lambda p:tuple(map(int,re.findall(r"[0-9]+",p)))) if apps else "/Applications/Xcode.app")')
  export DEVELOPER_DIR="$XCODE/Contents/Developer"
fi
xcodebuild -version
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath ios/DerivedData \
  SWIFT_ACTIVE_COMPILATION_CONDITIONS=ASC_SMOKE CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO build -quiet
APP=ios/DerivedData/Build/Products/Release-iphonesimulator/App.app
test -f "$APP/public/index.html"
test -f "$APP/public/gym.js"
plutil -lint "$APP/Info.plist"
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' -derivedDataPath ios/DerivedData \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO build -quiet
test -f ios/DerivedData/Build/Products/Release-iphoneos/App.app/public/index.html
echo 'Simulator and unsigned device builds completed.'
IOS_SIM=$(xcrun simctl list devices available -j | python3 -c '
import json,sys,re
devices=json.load(sys.stdin)["devices"]
candidates=[(tuple(map(int,re.findall(r"[0-9]+",runtime))),item["name"],item["udid"]) for runtime,items in devices.items() if ".iOS-" in runtime for item in items if item["name"].startswith("iPhone")]
print(max(candidates)[2])
')
xcrun simctl bootstatus "$IOS_SIM" -b
xcrun simctl install "$IOS_SIM" "$APP"
BUNDLE_ID=$(plutil -extract CFBundleIdentifier raw -o - "$APP/Info.plist")
xcrun simctl launch "$IOS_SIM" "$BUNDLE_ID"
CHECK=$(xcrun simctl get_app_container "$IOS_SIM" "$BUNDLE_ID" data)/Documents/smoke.txt
for i in {1..70}; do
  if [[ -f "$CHECK" ]]; then
    echo "Simulator smoke test: $(cat "$CHECK")"
    test "$(cat "$CHECK")" = passed
    exit 0
  fi
  sleep 1
done
echo 'Simulator launch check timed out'
exit 1
