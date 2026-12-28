#!/bin/zsh
# Startanimation im Simulator filmen und auswerten: tests/simulator/intro-messen.sh <Geräte-ID> <Ordner> <Anzahl> leinwand ebenen   (App in Safari oder vom Homescreen offen)
U=$1; O=$2; N=$3; shift 3
for w in $@; do
  node tests/simulator/fern.mjs "$( [ $w = ebenen ] && echo "localStorage.removeItem('start-weg')" || echo "localStorage.setItem('start-weg','$w')" )" 15 >/dev/null
  xcrun simctl io $U recordVideo --codec h264 --force $O/f-$w.mp4 >/dev/null 2>&1 & p=$!; sleep 2
  for i in $(seq $N); do node tests/simulator/fern.mjs "sessionStorage.removeItem('intro'); setTimeout(()=>location.reload(),50); return 1" 15 >/dev/null; sleep 6.5; node tests/simulator/fern.mjs "return performance.getEntriesByType('mark').filter(x=>x.name.startsWith('intro')).map(x=>x.name.slice(6)+' '+Math.round(x.startTime)).join(', ')" 15; done
  kill -INT $p; sleep 2
  echo $w; node tests/simulator/filmtakt.mjs $O/f-$w.mp4
done
