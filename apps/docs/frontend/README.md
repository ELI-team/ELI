# 문서 웹사이트 프론트엔드

Foundation·컴포넌트 상세 문서와 모바일 메뉴·검색·필터 예시를 구현했어요. [공개 주소와 확인 범위](../../../Agent/architecture.md#저장소와-공개-주소를-구분해요)를 참고해요. 로컬 홈은 Foundation 진입 버튼을 제공하고 홈 디자인과 데스크톱 검색은 남아 있어요.

폴더와 SSR은 [프론트엔드 지침](../../../Agent/docs-frontend.md), 문서 구성은 [독스 페이지 지침](../../../Agent/docs-pages.md), 검사 범위는 [검증 기준](../../../Agent/testing.md#문서-웹페이지를-확인해요)을 따라요.

## 화면 책임별로 나눠요

```text
frontend/
├── pages/
│   ├── components/
│   │   ├── ComponentPage.tsx   # 공통 문서 조립
│   │   ├── data/              # 웹 출력용 조회·가공
│   │   ├── sections/          # 공통 문서 블록
│   │   └── examples/          # 컴포넌트별 예시·상태·스타일
│   ├── foundation/
│   │   ├── color/
│   │   ├── typography/
│   │   ├── layout/
│   │   └── common/            # 공유 제목·섹션·토큰 조회
│   └── home/                  # 임시 진입 화면
├── features/                  # 코드 표시·문서 목록·목차·메뉴·검색
├── layouts/                   # Header·Footer·DocsLayout
└── shared/
    ├── styles/
    └── ui/                    # 설치한 ELI 소스와 웹 전용 공통 UI
```

`app/(docs)`는 Foundation과 컴포넌트 문서에 공통 레이아웃을 제공해요. 각 페이지는 본문과 목차를 조립하고 실제 예시의 상태는 해당 예시 폴더가 소유해요. 서버 문서와 MCP는 같은 `content/query.ts`를 읽으며 화면 배치 정보를 승인 가이드 JSON에 추가하지 않아요.

## 설치한 ELI 소스를 사용해요

문서 앱은 로컬 후보에서 설치한 **UI 0.3.0 스냅샷**을 사용해요. 설치 위치·요청 항목·실제 진입 경로·해시는 [설정](../.eli/config.json)과 [설치 기록](../.eli/lock.json)이 기준이에요. 공개 UI와 번호가 같아도 파일은 다를 수 있어요. UI 원본의 후속 변경은 다음 콘텐츠 릴리스 때 소스·설치 기록·관련 예시와 안내를 함께 갱신해요.

```bash
pnpm build:registry
pnpm build:cli
node packages/cli/dist/cli.mjs status --cwd apps/docs --json
```

레지스트리 주소는 `apps/docs` 기준 `../../.artifacts/registry/registry.json`이에요. 원본이 달라지면 임시 소비 프로젝트에 같은 CLI로 실제 설치해 확인한 뒤 소스와 기록을 함께 이전해요. 해시만 고치거나 기존 수정 파일을 덮어쓰지 않아요. Overlay·Table 등 CLI 비소유 파일은 보존해요. 웹과 Storybook은 CLI로 설치한 소스를 함께 사용해요.

현재 설치 스냅샷에는 원본 Pretendard Variable과 OFL 라이선스가 포함돼요. 기존 앱이 연결한 Pretendard Variable을 우선 사용하고 코드용 Geist Mono도 전역 스타일에서 한 번 연결해요. 기존 폰트 패키지와 설정을 유지해요. 폰트·조립 설치 후보의 공개 순서는 [릴리스 절차](../../../handbook/releasing.md#cli와-ui-소스-콘텐츠를-배포해요)를 따라요.

## 구현한 화면과 표시 기준

- Foundation은 Color의 Primitive·Semantic 탭, Typography 미리보기·사양, Layout의 Scale·padding·gap·Radius·토큰 표를 제공해요. 토큰과 공통 클래스를 설치본에서 재사용해요.
- 컴포넌트 상세 문서는 영문 이름·기본 예시·설치·Properties·상태와 이벤트·전체 속성·선택 기준·접근성을 공통 블록으로 조립해요. 내용이 없는 구역은 생략해요.
- 필수 pill은 예시의 속성명 옆에 표시해요. 기본값·소유 컴포넌트는 설명 아래에 유지하고 정보가 없으면 빈 행을 만들지 않아요. `className`은 전체 속성의 마지막에 표시해요.
- 조립형 UI의 구성도와 하위 컴포넌트 속성은 같은 문서에서 확인해요. FAB·Drawer의 공식 부품은 로컬 콘텐츠 후보에서 루트 항목 하나로 설치돼요. 공개 버전의 설치 범위와 구분해요.
- 문서 목록·경로·한글 검색 별칭·Mobile 표시의 기준은 `features/docs-catalog`예요. FAB는 모바일 전용 제한이 확정되지 않아 Mobile 표시를 보류해요.
- CodeBlock은 6줄 미리보기, 펼친 뒤 최대 10줄과 내부 스크롤·문법 강조·원문 복사를 제공해요. 긴 표와 설치 명령도 필요한 내부 스크롤을 유지해요. 짧은 Layout 표에는 모바일 최소 너비를 강제하지 않아요.
- Header·Footer·Table·CodeBlock은 웹사이트 내부용이에요. [Header](https://www.figma.com/design/DIjojLTlnfHkamoMAjrGOE/ELI--LDS-?node-id=1079-21335)·[Footer](https://www.figma.com/design/DIjojLTlnfHkamoMAjrGOE/ELI--LDS-?node-id=1028-19614)·[Table](https://www.figma.com/design/DIjojLTlnfHkamoMAjrGOE/ELI--LDS-?node-id=1077-52113)·[CodeBlock](https://www.figma.com/design/DIjojLTlnfHkamoMAjrGOE/ELI--LDS-?node-id=1079-22724)의 전달된 시안을 기준으로 해요.

## 모바일과 상호작용

헤더는 화면에 고정하고 데스크톱 탐색은 본문과 독립적으로 스크롤해요. 목차는 넓은 화면에서만 제공해요. 선택한 문서는 첫 화면부터 상단에 표시해요. 메뉴에 포커스하거나 마우스를 올려도 컴포넌트 문서를 미리 요청하지 않아요. 문서를 선택하면 바로 이동을 시작해요. 다른 문서를 고르면 아직 진행 중인 이동을 새 선택으로 대체하고, 같은 목적지를 반복해서 골라도 중복 요청하지 않아요.

컴포넌트 문서에서는 데스크톱 사이드바가 준비되거나 모바일 메뉴를 열면 유휴 시간에 Typography를 한 번 미리 받아요. 브라우저가 데이터 절약 모드 또는 2G 연결을 보고하면 자동 요청을 생략해요. 브라우저는 `/_next/static/` 아래의 빌드 정적 파일을 재사용해요. 측정 조건과 수치는 [Typography 이동 성능 검수](../../../handbook/audits/2026-12-15-typography-navigation-performance.md)와 [독스 연속 이동 검수](../../../handbook/audits/2026-12-15-docs-navigation-followup.md)에 있어요.

모바일 메뉴·검색은 Header의 컨테이너 경계 밖에서 오버레이로 표시해요. 필터는 모바일 바텀시트와 데스크톱 중앙 모달을 사용하며 성별 단일 선택·소재 복수 선택을 칩에 반영해요. Dim·닫힘 전환·모션 줄이기·포커스 순환과 복귀·배경 잠금을 함께 관리해요. 필터 Dim 클릭은 자동 닫기로 연결하지 않아요.

좁은 화면에서는 비교 예시의 Grid 열과 Typography 단위가 가용 폭 안에서 줄어들거나 줄바꿈돼요. padding·gap 예시와 캡션은 중앙 정렬하고 낮은 화면의 바텀시트는 닫기 버튼과 내용에 접근할 수 있도록 내부에서 스크롤해요. 페이지의 가로 넘침을 숨기는 방식으로 처리하지 않아요.

## 실행과 검증

```bash
pnpm dev:docs
pnpm test:docs
pnpm typecheck
pnpm lint
pnpm build:docs
node tests/docs/mobile.mjs
node tests/docs/components.mjs
node tests/docs/foundation.mjs
node tests/docs/pages.mjs
```

문서 브라우저 검사는 프로덕션 빌드 후 실행해요. `pnpm test:docs:mobile`은 빌드와 모바일 검사를 함께 실행하는 단축 명령이에요. 변경을 모아서 빌드한 경우에는 위처럼 Node 검사만 이어 실행해 빌드를 반복하지 않아요. Storybook의 웹사이트 예제도 같은 설치본을 사용해요.

상세 페이지 검사는 초기 HTML, 목차 대상, 현재 메뉴 표시와 문서 이동 후 좌측 탐색 위치를 확인해요. 전체 검사 기준은 [검증 지침](../../../Agent/testing.md)에 있어요.

모바일 검사는 Chromium·WebKit의 320·375·390·767px와 짧은 가로 화면을 대상으로 해요. 전체 경로의 서버 HTML·넘침·표·코드·미리보기·헤더와 주요 열기·닫기·포커스·배경 복원을 확인해요. 자동 기기 조건 검사를 실제 iOS Safari·Android Chrome의 가상 키보드·기기 검수로 기록하지 않아요. 결과는 `.artifacts/docs-mobile`에 남겨요.

실제 macOS Safari에서는 Button과 Tooltip 사이를 오가며 좌측 탐색 스크롤 유지와 현재 메뉴 표시를 확인했어요. 전체 공개 UI의 Safari 검수는 별도 소비 앱에서 수행했어요. [컴포넌트 감사 기록](../../../handbook/audits/2026-11-component-audit.md)을 참고해요.

## 남은 작업

- 홈 디자인과 데스크톱 검색 시안 반영
- 전달받은 복사 아이콘 적용
- 독스 전체의 실제 Safari 검수, iOS·Android 실기기와 가상 키보드 검수, 기존 색상 대비 검토
- 로컬 후보의 정식 콘텐츠 릴리스와 공개 설치 주소 이전
- CLI 자동 초기화 후보의 게시와 공개 CLI 설치 검증
- 후속 Worker 배포 시 [웹 경로와 MCP 응답](../../../Agent/testing.md#문서-앱-배포를-확인해요)의 변경 반영 확인

릴리스·검증 이력은 기존 [릴리스 기록](../../../handbook/releasing.md)과 Git 이력에서 확인해요. 로컬 구현·검증 완료를 공개 배포 완료로 안내하지 않아요.
