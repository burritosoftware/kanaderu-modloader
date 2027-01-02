[English](README.md) | [日本語](README.ja.md) | 한국어 | [ไทย](README.th.md)

# Kanaderu Modloader

> [!WARNING]
> 이 언어의 README와 모드 화면은 AI로 번역했습니다. 오류가 있을 수 있습니다.

[Kanaderu](https://sbcg.succi-brand.com/games/kanaderu/)용으로 바이브 코딩을 한껏 활용해 만든 모드로더입니다. A Dance of Fire and Ice 채보를 가져와 플레이할 수 있고, 간단한 채보 에디터와 곡 탐색기도 들어 있습니다. No Fail, Autoplay, 스크롤 속도 조절, 곡 재생 위치 조절, 효과음 켜기 및 끄기, 인트로/아웃트로 건너뛰기 등 다양한 편의 기능도 제공합니다.

모드 개발자를 위해 Kanaderu Modloader는 후킹 및 UI API 헬퍼, 커스텀 기능을 위한 디스패처, 런타임 곡 로더를 제공합니다. 게임 코드를 직접 패치하지 않고도 게임을 더 쉽게 확장할 수 있습니다. 채보 제작용 표준 커스텀 채보 형식 `.kanaderu`도 정의합니다.

> [!WARNING]
> 게임 자체가 바이브 코딩이라서, 이 모드로더도 바이브 코딩입니다. 꽤 손 놓은 방식으로 쓰였고 제가 원하는 품질은 아니지만, 동작하고 의외로 견고합니다.<br>
> 잘 만든 리듬 게임을 찾고 있다면 [A Dance of Fire and Ice 또는 Rhythm Doctor](https://7thbe.at/)를 보세요. 둘 다 아주 좋고, 바이브 코딩이 아닙니다!

## 설치

1. 데스크톱 브라우저나 Android에서는 [Violentmonkey](https://violentmonkey.github.io/)를, iOS에서는 [Userscripts](https://apps.apple.com/us/app/userscripts/id1463298887)를 설치하세요.
2. [`kanaderu-modloader.min.user.js`](https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.min.user.js)(권장, 용량이 작음) 또는 [`kanaderu-modloader.user.js`](https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.user.js)(코드 확인 가능)를 추가합니다.
3. https://sbcg.succi-brand.com/kanaderu/ 또는 게임 iframe URL https://sbcg.succi-brand.com/games/kanaderu/ 를 직접 엽니다.

## 사용법
유저스크립트 관리자 메뉴에서 ADOFAI 가져오기, QOL, 추가 모드를 켜거나 끌 수 있습니다. 일부 코어 모드는 모드로더 동작에 필요해서 끌 수 없습니다.

### ADOFAI 가져오기
**ADOFAI** 버튼으로 .adofai 레벨과 곡(.ogg 또는 .wav)을 가져옵니다. 그러면 곡 모드 목록 맨 위에 나타납니다. ADOFAI 채보는 https://tuforums.com/levels 에서 찾을 수 있습니다. 이용할 때는 아티스트의 이용 방침을 지켜 주세요.

### 편의 기능(QOL)
No Fail, Autoplay, 콤보 표시, 효과음 끄기, 스크러버, 스크롤 속도 같은 QOL 설정은 옆의 **QOL** 버튼에 있습니다. 콤보 표시는 기본으로 켜져 있고, QOL 설정은 저장됩니다. No Fail, Autoplay, 스크러버, 스크롤 속도는 커스텀 채보에서만 동작하며, 본편에서의 치트를 막습니다.

### 커스텀 곡
**내 곡**에서 채보를 가져오고, 플레이하고, 내보내거나 삭제할 수 있습니다. 추가한 곡은 곡 모드의 노멀, 하드, 나이트메어 목록에서 모두 플레이할 수 있습니다.

### 채보 에디터
**에디터**를 열어 채보를 만드세요. [`.kanaderu` 파일](docs/editor.md)에는 채보만 저장됩니다. 오디오 파일은 따로 보관하고 공유할 때는 두 파일을 함께 보내세요.

## 커스텀 모드

[개발자 가이드](docs/README.md)에서 [모드 만들기](docs/creating-a-mod.md), [후킹 API](docs/hooking-api.md), [UI 컨트롤](docs/ui-api.md), [커스텀 곡 로더](docs/custom-song-loaders.md)에 대해 알아보세요. 코딩 에이전트에게 이 저장소를 참고해 모드로더와 제공되는 API에 맞는 Kanaderu 모드를 만들어 달라고 요청할 수도 있습니다.

모드는 유저스크립트에 포함하거나 별도의 유저스크립트로 설치할 수 있습니다. 후킹 API와 UI API를 활용하면 커스텀 모드를 더 쉽게 개발할 수 있습니다.

### 외부 모드 (권장)
모드 객체는 `window.__kanaderu.register(mod)`를 호출하는 별도 유저스크립트로도 배포할 수 있습니다.

### 내장 모드
커스텀 모드는 `mods/` 폴더에 둘 수 있습니다. 각 `mods/<id>/index.ts`가 `const mod`를 export합니다. 그다음 `npm run build`로 그 모드가 들어 있는 새 최소화/비최소화 유저스크립트를 만듭니다.

> [!TIP]
> 코어 모드 자체도 내장 모드이며 `src/coremods/`에 있습니다. 모드를 만들 때 참고하려면, ADOFAI 가져오기는 `src/coremods/adofai/`, 커스텀 채보 곡 로더는 `src/coremods/custom/`, QOL 모드는 `src/coremods/qol/`에 있습니다.

## 빌드

```bash
npm install # 빌드에 필요한 패키지 설치
npm run build
npm test # 테스트 실행
```

- Kanaderu 사이트 업데이트 뒤에는, [`AGENTS.md`](AGENTS.md)에 호환되는 코딩 에이전트가 변경 사항을 고치는 데 도움이 되는 문서가 있습니다.
- `src/` 아래 TypeScript 소스를 편집합니다. 모드로더는 `src/modloader/`, `src/hooking/`, `src/ui/`에 있습니다.

`npm run build`는 로더와 코어 모드, 내장 모드를 포함한 [`kanaderu-modloader.min.user.js`](kanaderu-modloader.min.user.js)와 [`kanaderu-modloader.user.js`](kanaderu-modloader.user.js)를 둘 다 씁니다. 관리자에서는 최소화 파일을 쓰세요. 비최소화 파일은 코드 확인용입니다.
