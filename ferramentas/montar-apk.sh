#!/bin/bash
set -e
# uso: SENHA=senha-da-chave ferramentas/montar-apk.sh https://joaoklass.github.io/casulo41/
# precisa de app/chave.jks (arquivo particular, fora do GitHub) e, no Ubuntu:
# sudo apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk zip
: "${SENHA:?defina a senha da chave}"
cd "$(dirname "$0")/../app"; J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf assets out; mkdir -p assets out/cls out/gen; cp local/* assets/; cp ../jogo/fonts/titulo.woff2 assets/; cp -r ../jogo assets/jogo; rm assets/jogo/{baixar,entrar}.html
SITE=${1:?endereco do site}
echo "<resources><string name=\"site\">$SITE</string></resources>" > res/values/site.xml
aapt package -f -m -J out/gen -M AndroidManifest.xml -S res -I $J
[ -f chave.jks ] || { echo 'falta app/chave.jks'; exit 1; }
#keytool -genkeypair -keystore chave.jks -storepass "$SENHA" -keypass "$SENHA" -alias casulo -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Casulo 41" 2>/dev/null
javac -nowarn -source 8 -target 8 -bootclasspath $J -d out/cls out/gen/br/com/casulo41/R.java src/br/com/casulo41/MainActivity.java 2>/tmp/jc || { cat /tmp/jc; exit 1; }
dalvik-exchange --dex --min-sdk-version=24 --output=out/classes.dex out/cls
aapt package -f -M AndroidManifest.xml -S res -A assets -I $J -F out/a.apk -0 arsc -0 woff2
cd out; zip -q -j a.apk classes.dex; zipalign -f -p 4 a.apk b.apk
apksigner sign --ks ../chave.jks --ks-pass pass:"$SENHA" --min-sdk-version 24 --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --out Casulo41.apk b.apk
apksigner verify --verbose --min-sdk-version 24 Casulo41.apk | head -5; aapt dump badging Casulo41.apk | grep -E "package|sdk|label|launch|permission"; zipalign -c -v 4 Casulo41.apk | grep -E "arsc|dex|Verif"; ls -la Casulo41.apk

cp Casulo41.apk ../Casulo41.apk
