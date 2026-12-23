#!/bin/bash
# 새 게임 버전 내보내기: ../web/index.html → ../game.html, ../latest.txt  (깃허브에 올리면 앱이 스스로 받아 감)
set -eo pipefail; cd "$(dirname "$0")"
echo $(( $(cat version.txt) + 1 )) > version.txt; python3 page.py; cp assets/index.html ../game.html
printf '%s\n%s\n%s\n' "$(cat version.txt)" "${MINAPP:-2}" "$(sha256sum ../game.html | cut -d' ' -f1)" > ../latest.txt; cat ../latest.txt
