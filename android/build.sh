#!/bin/bash
# 필요: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java
set -eo pipefail; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar; O=$(mktemp -d)
python3 page.py
mkdir -p $O/{gen,cls,stub}
A=$(sed -n 's/.*versionCode="\([0-9]*\)".*/\1/p' AndroidManifest.xml)
echo "package app.roboufc.game; class Config { static final String BASE = \"$(cat base_url.txt)\"; static final int GAME = $(cat version.txt), APP = $A; }" > $O/gen/Config.java
aapt package -f -m -J $O/gen -M AndroidManifest.xml -S res -A assets -I $J -F $O/a.apk
javac -nowarn -source 8 -target 8 -encoding utf8 -bootclasspath $J -d $O/stub stub/RenderProcessGoneDetail.java
javac -nowarn -source 8 -target 8 -encoding utf8 -bootclasspath $J -cp $O/stub -d $O/cls $O/gen/app/roboufc/game/R.java $O/gen/Config.java src/app/roboufc/game/*.java
dalvik-exchange --dex --min-sdk-version=24 --output=$O/classes.dex $O/cls
(cd $O && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 $O/a.apk $O/b.apk
[ -f key/roboufc.jks ] || { head -c 18 /dev/urandom | base64 | tr -d '/+=' > key/pass.txt; keytool -genkeypair -keystore key/roboufc.jks -storepass:file key/pass.txt -alias k -keyalg RSA -keysize 2048 -validity 12000 -dname CN=RoboUFC; chmod 600 key/*; }
apksigner sign --ks key/roboufc.jks --ks-pass file:key/pass.txt --out RoboUFC.apk $O/b.apk; rm -f RoboUFC.apk.idsig; rm -r $O
apksigner verify -v RoboUFC.apk | head -5; ls -l RoboUFC.apk
