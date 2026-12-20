#!/bin/bash
set -euo pipefail
if [[ -n "${GITHUB_ACTIONS:-}" ]]; then
  XCODE=$(python3 -c 'import glob,re; apps=glob.glob("/Applications/Xcode_26*.app");print(max(apps,key=lambda p:tuple(map(int,re.findall(r"[0-9]+",p)))) if apps else "/Applications/Xcode.app")')
  export DEVELOPER_DIR="$XCODE/Contents/Developer"
fi
xcodebuild -version
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath ios/DerivedData \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO build -quiet
APP=ios/DerivedData/Build/Products/Release-iphonesimulator/App.app
test -f "$APP/public/index.html"
test -f "$APP/public/gym.js"
plutil -lint "$APP/Info.plist"
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' -derivedDataPath ios/DerivedData \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO build -quiet
test -f ios/DerivedData/Build/Products/Release-iphoneos/App.app/public/index.html
echo 'Simulator and unsigned device builds completed.'
