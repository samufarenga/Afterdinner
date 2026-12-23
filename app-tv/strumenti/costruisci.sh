#!/bin/bash
# Costruisce l'APK firmato. Uso: costruisci.sh <versione numero> <versione nome> <cartella firma> <apk in uscita>
# Servono (Ubuntu): apt-get install aapt apksigner zipalign dalvik-exchange, più un JDK. Le classi Android arrivano da Maven Central (Robolectric).
set -euo pipefail
N=$1 NOME=$2 FIRMA=$3 OUT=$4
QUI=$(cd "$(dirname "$0")/.." && pwd); L=$(mktemp -d); trap 'rm -rf "$L"' EXIT
JAR=${ANDROID_JAR:-$HOME/.cache/afterdinner-android-10.jar}
[ -f "$JAR" ] || { mkdir -p "$(dirname "$JAR")"; curl -fsSL -o "$JAR" https://repo1.maven.org/maven2/org/robolectric/android-all/10-robolectric-5803371/android-all-10-robolectric-5803371.jar; }
mkdir -p "$L/c" "$L/d"
javac -nowarn -Xlint:-options -encoding UTF-8 --release 8 -classpath "$JAR" -d "$L/c" "$QUI"/src/it/afterdinner/tv/*.java
(cd "$L" && dalvik-exchange --dex --min-sdk-version=21 --output="$L/d/classes.dex" c)
aapt package -f -M "$QUI/AndroidManifest.xml" -S "$QUI/res" -I "$JAR" --min-sdk-version 21 --target-sdk-version 34 --version-code "$N" --version-name "$NOME" -F "$L/a.apk"
(cd "$L/d" && aapt add "$L/a.apk" classes.dex >/dev/null)
zipalign -f 4 "$L/a.apk" "$L/b.apk"
apksigner sign --ks "$FIRMA/afterdinner-tv.p12" --ks-type PKCS12 --ks-key-alias afterdinner --ks-pass "file:$FIRMA/password.txt" \
  --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --out "$OUT" "$L/b.apk"
rm -f "$OUT.idsig"; apksigner verify --verbose --min-sdk-version 21 "$OUT" | head -5; ls -l "$OUT"
