# 설치된 ELI를 확인해요

프로젝트의 UI 소스와 하네스 설치 기록을 확인해요. 하네스는 UI와 별도로 선택 설치해요. 원격 MCP는 `harness --agent claude`가 프로젝트의 `.mcp.json`에 등록하고 Codex는 따로 등록해요.

## 소스 방식

- `.eli/config.json`은 UI 레지스트리 주소·목록 해시·콘텐츠 버전·설치 폴더를 고정해요.
- `.eli/lock.json`의 `mode`가 `source`인지 확인해요. `entries`의 `id`, `path`, `export`로 실제 로컬 파일을 가져와요. 경로는 프로젝트 루트 기준이며 사용하는 파일과의 상대 경로나 프로젝트가 실제로 설정한 별칭으로 연결해요.
- `npx eli-design@latest status --json`으로 UI와 하네스의 파일 상태를 확인해요. 파일의 `modified`·`missing`을 정상 설치와 구분하고 사용자 변경을 보존해요. 설치 기록만으로 실제 파일이 그대로라고 가정하지 않아요.
- UI는 `npx eli-design@latest init` 후 필요한 항목만 `add`로 추가해요. 전체는 사용자가 원할 때만 `add --all`을 사용해요. React는 소비 앱이 먼저 준비해요.
- 스킬과 훅의 설치 기록은 `.eli/harness.json`이에요. `installerVersion`은 설치 도구, `version`은 하네스 버전이에요. UI 콘텐츠 버전과 같아야 한다고 판단하지 않아요. 복사한 `eli` 스킬의 `VERSION`은 하네스 버전과 비교해요.
- 하네스 설치는 `npx eli-design@latest harness --agent claude`, `--agent codex` 또는 `--agent all`로 명시적으로 선택해요. UI 추가 명령에는 하네스가 따라오지 않아요. Codex 훅은 등록 후 사용자가 `/hooks`에서 확인하고 신뢰해야 해요.
- 하네스는 `npx eli-design@latest harness --update`로 최신 버전으로 옮겨요. 설치 당시와 같은 파일만 바꾸고, 직접 수정한 파일이 있으면 아무것도 바꾸지 않아요. 절차는 `eli-update` 스킬을 따라요. UI 소스를 다른 버전으로 옮기는 명령은 아직 없어요. 전체 패키지 설치나 강제 파일 복사로 대신하지 않아요.
- 원격 MCP `get_versions`의 `ui.latest`·`ui.docs`는 UI 콘텐츠 버전이에요. `.eli/config.json`에 고정된 콘텐츠 버전과 비교해요. 설치 도구(`eli-design`)의 npm 버전이나 하네스 버전과 비교하지 않아요. `harness.minimum`은 `.eli/harness.json`의 `version`과 비교해요. `get_versions`는 하네스의 최신 버전을 알려주지 않아요. 하네스의 최신 버전은 `harness --update --dry-run`으로 확인해요.

`DESIGN.md`에는 UI 소비 방식, 실제 import 위치, UI 콘텐츠·설치 도구·하네스 버전과 마지막으로 확인한 날짜를 구분해 적어요. 설치된 로컬 UI와 MCP 문서가 맞지 않으면 확인 없이 문서의 props를 코드에 적용하지 않아요.

### React Native 후보 앱을 확인해요

- 대상 앱의 `package.json`에서 Expo 또는 React Native를 확인해요. 웹과 네이티브가 함께 있으면 사용자가 지정한 앱과 플랫폼을 사용해요.
- 네이티브를 지원하는 검증된 CLI에서 `list --platform native`, `add <id> --platform native`, `status --platform native --json`을 사용해요. 미게시 후보를 공개 `@latest`로 안내하지 않아요.
- `.eli/native.config.json`과 `.eli/native.lock.json`에서 콘텐츠와 로컬 진입 파일을 확인해요. 앱 루트 하나에 양쪽을 설치하면 두 번째 플랫폼에 별도 `--dir`이 필요해요.
- 네이티브 props는 로컬 타입과 검증된 네이티브 안내에서 확인해요. 웹 이벤트나 DOM·CSS 예시를 적용하지 않아요. Glass 모듈 연결과 재빌드는 사용자 요청에 따라 진행해요.

## 원격 문서가 없을 때

원격 MCP의 주소와 연결 방법은 `eli` 스킬의 "원격 MCP에 연결해요"에 있어요. 스킬 설치·훅 등록·로컬 설치 상태 확인과 원격 문서 조회를 구분해요. 도구가 세션에 보이지 않으면 같은 절의 조회 스크립트로 읽어요. 방금 등록한 세션에서는 보이지 않는 것이 정상이에요. 스크립트로도 읽지 못하면 컴포넌트 선택 기준·props·토큰 값을 지어내지 않고, 문서가 필요한 단계를 건너뛴 이유와 함께 미완료로 보고해요.

연결은 됐지만 가이드가 `not_found`이거나 요청한 섹션이 응답에 없으면 그 내용이 아직 제공되지 않는 거예요. 설치는 이 문서, 글꼴은 `eli-design-system` 스킬의 `fonts.md`를 기준으로 진행하고, 원격 기준 없이 진행한 단계를 보고에 적어요.

Tailwind를 쓰는 앱의 선택형 연동은 같은 폴더의 `tailwind.md`를 따라요. 필요한 패키지의 실제 게시·호환 상태와 사용자 요청 범위를 확인해 안내하거나 setup을 실행해요. UI나 하네스 설치에 자동으로 따라오는 의존성이 아니에요.
