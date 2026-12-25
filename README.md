# RoboUFC

로봇을 골라 싸우는 3D 격투 게임입니다. 안드로이드 앱은 켜질 때 이 저장소의 `latest.txt`를 보고 새 버전을 받아 갑니다.

- `web/index.html`: 게임 원본. 고칠 때는 이 파일만 고칩니다.
- `game.html`, `latest.txt`: 앱이 받아 가는 파일. 직접 고치지 않습니다.
- `android/`: 앱 프로젝트
- `pc/`: PC판 틀. `node pc/build.mjs win` 한 번으로 윈도우용이 만들어짐. 시작하는 법은 `pc/START.md`
- `docs/pc/GUIDE.md`: PC판을 새로 만들 때 읽는 지침서. 규칙 코드와 검사가 함께 있음

## 새 버전 내보내기

1. `web/index.html`을 고칩니다.
2. `bash android/release.sh`를 실행합니다. 버전 번호가 1 오르고 `game.html`과 `latest.txt`가 바뀝니다.
3. `main`에 커밋하고 올립니다. 몇 분 안에 앱에 전달됩니다.

## 앱 다시 만들기

아이콘, 권한처럼 앱 자체를 바꿀 때만 필요합니다. `AndroidManifest.xml`의 `versionCode`를 올리고 `bash android/build.sh`를 실행합니다. 서명 키(`android/key/`)는 저장소에 올리지 않습니다. 같은 키로 서명해야 덮어 설치됩니다.

## 포함된 것

three.js r128 (MIT), Black Han Sans와 Gothic A1 글꼴 (SIL OFL). 라이선스는 `android/vendor/`에 있습니다.
