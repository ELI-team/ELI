# Tailwind 선택형 연동 검증

2026-12-01 기준 로컬 검증 기록이에요. `feat/tailwind-integration`에서 작업했으며 선행 PR #134의 CLI 자동 초기화 작업을 변경하거나 병합하지 않았어요. 이번 기록은 npm 게시·원격 CI·실제 모바일 기기 검수 완료를 뜻하지 않아요.

## 후보와 배포 경계

- 선택 패키지: `@eli-design/tailwind` 0.1.0, 미게시
- 호환 UI: 0.4.x 후보. 공개 UI 0.3.0은 자동 이전하지 않아요
- 고정 tarball SHA-256: `d2e1182990600bcd907ecb7c9bb2da199992abd64e38359ed4647f6f05f745e7`
- UI의 CSS 레이어 변경은 0.x의 호환성 변경 MINOR 후보예요. 내부 workspace의 0.4.0 표기는 실제 게시와 구분해요
- 기본 eli-design의 소스·의존성은 변경하지 않았어요. 빌드한 배포 파일 10개의 바이트도 작업 전과 같음을 확인했어요

호환 UI 콘텐츠와 이를 읽는 설치 도구를 먼저 공개한 뒤 선택 패키지를 게시해야 해요. 최종 main SHA 고정·npm 이름의 게시 권한 확인·실제 next/latest 게시와 공개 명령 검증은 [릴리스 절차](../releasing.md#선택형-tailwind-패키지를-배포해요)에 남아 있어요. 하네스의 설치 판단 안내는 아래 추가 점검에 반영했고 실제 에이전트 세션 검수는 남아 있어요.

## 실제 확인한 검사

Node.js 24.21.0·macOS arm64에서 다음을 확인했어요.

| 검사 | 결과 |
| --- | --- |
| `pnpm check` | 타입·린트·Storybook·기존 UI tarball·Chromium 상호작용/접근성·Next.js·용량 통과 |
| `pnpm test:registry` | 규격 검사 13개·공개 소스 전체 타입/Vite/CSS·Next.js·Chromium/WebKit 폰트 검사 통과 |
| 선택 패키지 tarball 검사 | 35개 통과. 정적 ESM/CJS/TS·공개 타입 strict 검사·모든 UI CSS의 v3 개별 처리 포함 |
| 충돌·복구 | 미리보기 무변경·관리 구역 수정 보호·동적 설정 중단·레이어 순서 충돌·쓰기 실패 복구·기존 임시 파일 보존 통과 |
| 경로·전환 | 다중 CSS 후보·사용자 지정 설정 재사용·모노레포 패키지 매니저 감지·v3→v4 감지/연결 정리 통과 |
| 실제 소스 소비 | 아래 여섯 Vite·Next.js 조합의 타입·프로덕션 빌드·화면 통과. Next.js 초기 HTML·hydration 확인 |
| 브라우저 | 여섯 조합 모두 Chromium·WebKit에서 기본·Hover·Pressed·Disabled·Focus·입력·선택·Modal 키보드 닫기/포커스 복귀 확인 |
| CSS 재정의 | 두 CSS 로딩 순서·반응형·인라인 우선순위·사용자 theme/utility·prefix·색상/50·공통 타이포그래피·일반 CSS·CSS Modules 통과 |
| 설치 행렬 | npm 11.19.0·pnpm 12.8.1·Yarn Classic 1.22.22·Yarn Modern 4.18.1 node-modules/PnP·Bun 1.4.4의 자동 설치·정확한 개발 의존성 고정·상태·재실행 통과 |
| 중첩 Yarn PnP | workspace 앱에서 상위 루트의 Yarn과 ZipFS 해석을 사용하고 앱에 새 yarn.lock을 만들지 않는지 확인. 루트의 v4 전환 후 실제 Vite/CSS export 빌드도 통과 |
| 문서 | 공통 문서 검사 30개·독스 프로덕션 빌드 통과. Tailwind 가이드는 로컬 조회에만 반영 |

설정·소비·여섯 설치 행은 위와 같은 SHA의 tarball로 확인했어요. npm 행은 로컬 후보 레지스트리에서 npm exec 진입점도 실행했어요. 브라우저 JS 산출물도 추가로 검사해 설정 도구의 코드가 포함되지 않음을 확인했어요. CI 워크플로는 같은 후보 tarball을 소비 검사에서 설치 행렬로 전달하도록 작성했고 YAML을 확인했지만 원격 실행은 아직 하지 않았어요.

## 용량

| 대상 | 원본 크기 | gzip level 9 |
| --- | ---: | ---: |
| 설정 실행 파일 | 264,791 B | 71,694 B |
| v3 ESM 플러그인 | 15,194 B | 1,475 B |
| v3 CommonJS 플러그인 | 15,196 B | 1,479 B |
| v4 테마 CSS | 10,608 B | 1,362 B |

전체 선택 패키지 tarball은 **81,320 B**, 압축 해제는 **319,042 B**, 포함 파일은 **11개**예요. 실행 dependencies는 없으며 설정 도구에 필요한 파서와 버전 검사 코드를 번들에 포함하고 원문 라이선스를 동봉해요. UI·React·Tailwind·폰트·하네스는 포함하지 않아요. 기본 CLI 다운로드량은 늘리지 않았어요.

아래는 테스트 페이지의 **전체 프로덕션 CSS 합계**예요. 프레임워크·Preflight·설치한 UI·소비 앱 스타일을 포함하므로 선택 패키지 CSS 크기로 해석하지 않아요.

| 프레임워크 | Tailwind | CSS |
| --- | --- | ---: |
| Vite | 3.4.19 | 69,017 B |
| Next.js | 3.4.19 | 29,136 B |
| Vite | 4.0.17 | 68,847 B |
| Next.js | 4.0.17 | 82,061 B |
| Vite | 4.3.5 | 111,299 B |
| Next.js | 4.3.5 | 156,048 B |

기존 내부 UI tarball은 Select 포커스와 하네스 안내 보완 후 압축 2,195,391 B·해제 2,607,883 B·332개 파일로 별도 확인했어요. 이 수치는 선택 설치 전체 다운로드량이 아니에요. 공개 npm/CDN의 전송량, npm 메타데이터·프로토콜 오버헤드, 기존 Tailwind 설치 비용은 이번 선택 패키지 크기에 합산하지 않았어요.

## 남은 범위

실제 Safari 앱·Edge 채널·Android/iOS 실기기·가상 키보드·VoiceOver·실제 Claude Code/Codex 세션은 이번 추가 검사에서 실행하지 않았어요. Chrome 채널 추가 확인은 아래 기록과 구분해요. 에뮬레이션 결과를 실기기 완료로 표시하지 않아요. 설정 도구는 Tailwind 자체 업그레이드와 동적 설정의 임의 실행을 제공하지 않아요. 동작 계약은 [Tailwind 지침](../../Agent/tailwind.md)을 따라요.

로컬 증거는 `.artifacts/tailwind/verification.json`, `unit.log`, `consumer-report.json`, `manager-reports/`, `check.log`, `registry.log`, `docs.log`, `docs-build.log`에 있어요. 생성 파일은 Git에 포함하지 않아요.

## 실제 설치·전체 컴포넌트 추가 확인

같은 0.1.0 tarball로 사용자 흐름을 추가 확인했어요. npm 게시 후의 공개 `latest` 명령 검증을 대신하지 않아요.

- 저장소 밖의 새 Vite·Next.js 프로젝트에 npm으로 실제 React·Tailwind·프레임워크를 설치했어요. 소비 앱에 저장소 node_modules를 링크하지 않았고 설치 스크립트는 비활성화했어요. Next.js의 첫 다운로드는 4분 제한에 걸려 10분으로 늘린 뒤 완료했어요.
- `npm exec`로 기본 CLI의 init → Button 추가 → 입력·선택·Modal 추가 → 명시적인 `add --all`을 실행했어요. 공유 파일과 먼저 설치한 Button이 유지되고 설치 기록의 모든 파일이 unchanged인지 확인했어요.
- 미게시 콘텐츠·선택 패키지만 로컬 서버에서 제공했고 일반 의존성은 공식 npm에서 받았어요. setup 미리보기 → 실제 연결 → 상태 확인 → 프로덕션 빌드 → 재실행을 확인했어요. 선택 패키지만 개발 의존성으로 고정되고 전체 UI 패키지는 필요하지 않았어요.
- Chrome 158.0.8127.38·WebKit 27.2에서 입력·X 지우기와 값 연결, Select 키보드 이동, Checkbox, 사용자 버튼의 Hover·Pressed, Modal의 Positive·Secondary·Dim·Escape 닫기와 포커스 복귀를 확인했어요. 375px에서도 화면 넘침과 콘솔·hydration 오류가 없었어요.
- 실제 조작에서 Select의 초기 포커스 예약이 연속 End/Home 이동을 덮어쓰는 경합을 발견했어요. 다음 키 입력·닫기·비활성화·제거 시 예약을 해제하도록 수정하고 연속 키 입력을 반복 확인했어요. 수정 후 `pnpm check`도 다시 통과했어요. 예시 폼은 `grid-cols-1`로 반응형 열을 명시했어요.

전체 항목은 [별도 검수 코드](../../tests/tailwind/all-components.mjs)로 실제 CLI의 `add --all`에서 설치한 32개 소스를 렌더링해 확인했어요. 이 검사는 빌드 의존성을 재사용하며, 위 독립 npm 설치 검사와 역할이 달라요.

| Tailwind | Vite·Chrome | Vite·WebKit | Next.js·Chrome | Next.js·WebKit |
| --- | --- | --- | --- | --- |
| 3.4.19 | 32개 통과 | 32개 통과 | 32개 통과 | 32개 통과 |
| 4.0.17 | 32개 통과 | 32개 통과 | 32개 통과 | 32개 통과 |
| 4.3.5 | 32개 통과 | 32개 통과 | 32개 통과 | 32개 통과 |

같은 엔진에서 Tailwind 없는 화면과 ELI가 선언한 색상·글꼴·간격·크기·배치 등의 계산값을 비교했고 차이는 없었어요. SVG는 번들러의 data URL·파일 URL 차이를 원본 내용으로 정규화했어요. 보이지 않는 0px 테두리 색상과 애니메이션의 순간 진행값은 비교에서 제외했어요. 스타일 기준 비교에는 모션 줄이기를 사용하며 모든 애니메이션의 타이밍 검수를 뜻하지 않아요.

각 공개 컴포넌트의 className에 `m-[7px]`를 전달해 32개 모두 실제 적용 대상에서 utility가 기본 스타일보다 우선하는지 확인했어요. 클릭·Chip 선택/제거·입력·Radio/Toggle·Slider 키보드·탐색 선택·Drawer 확장·FAB 메뉴·Modal 포커스도 조작했어요. 정적 표시만 제공하는 컴포넌트에 별도 상호작용을 만들어 검사하지 않았어요. 12개 조합 모두 375px의 가로 넘침과 콘솔 오류가 없었어요.

실사용 명령·결과·화면은 `.artifacts/tailwind/user-flow/`, 전체 행렬은 `all-components-report.json`과 `all-*-styles.json`, 수정 후 회귀 검사는 `check-user-flow.log`에 있어요. 임시 npm 소비 앱은 검사 종료 시 제거했어요. 설치된 독스 소스나 기존 소비 앱을 자동으로 갱신한 것은 아니에요.

## 커밋 전 하네스·지침 동기화

eli·eli-setup·설치·CSS 안내에서 공통 Tailwind 참고 문서로 연결했어요. 기존 Tailwind 테마를 프로젝트 토큰으로 인정하고, 사용자가 요청한 구현에 필요한 연동만 실제 게시·호환 상태와 미리보기를 확인해 실행하도록 했어요. 설명 요청에는 안내만 하며 미게시·비호환·충돌 상태를 임의 설치로 해결하지 않아요. 백그라운드 설치 훅은 추가하지 않았어요.

MCP 규격의 허용 주제 목록에 빠진 tailwind도 반영했고 삭제된 전체 npm 패키지의 오래된 하네스 표현을 수정했어요. 설치 판단은 하네스 참고 문서, 도구 계약은 Agent/tailwind.md, 배포 순서는 릴리스 절차에서 나눠 관리해요.

- 하네스·CLI 설치 검사 33개, 문서 검사 30개 통과
- 변경 스킬 두 개의 skill-creator 검증 통과. 검증기의 PyYAML은 임시 가상환경에서만 준비하고 제거
- 하네스 JSON 25개 파일에 새 참고 문서가 포함됨을 확인. JSON 원본 크기 207,526 B이며 전송 프로토콜·압축·설치 도구를 합친 다운로드량은 아님
- 새 Select 지연 프레임 회귀 검사를 포함한 Chrome·WebKit 패키지 소비·axe 검사 통과. 기존 비제어 Modal 테스트는 Safari의 클릭 포커스 정책을 가정하지 않도록 키보드로 열어 복귀를 확인
- 변경 문서의 로컬 링크·앵커 175개, 관련 린트와 git diff --check 통과

증거는 `.artifacts/tailwind/harness-sync.log`, `docs-sync.log`, `select-regression.log`, `select-regression-webkit.log`, `size-final.log`에 있어요. 하네스 참고 문서를 제공한 것이 실제 에이전트 세션에서 설치를 완료했다는 뜻은 아니에요. 하네스 콘텐츠의 기능 안내는 다음 MINOR 대상으로 기록하고 실제 버전 증가는 릴리스에서 결정해요.
