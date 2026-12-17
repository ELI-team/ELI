# 검증 기준

## 기본 검사를 실행해요

고정한 Node.js·pnpm 환경에서 `pnpm install --frozen-lockfile`로 설치하고, 일상 브라우저 검증을 처음 실행하는 환경에서는 `pnpm exec playwright install chromium`으로 고정된 Playwright용 Chromium을 준비해요. 전체 브라우저 행렬은 `pnpm exec playwright install chromium firefox webkit`으로 엔진을 준비해요. 브라우저 바이너리는 개발 검사에만 사용하며 배포 패키지에는 포함하지 않아요. 검증은 변경 위험도에 맞춰 실행하고 실제로 실행한 범위만 기록해요.

공개 props·import 경로·상태 로직·이벤트·키보드·포커스·접근성, 공통 토큰, 빌드 설정, 의존성, SSR·클라이언트 경계, 패키징 결과처럼 여러 소비자에게 영향을 주는 핵심 변경에는 `pnpm check`를 실행해요. 이 명령은 타입 검사, 린트, Storybook 빌드, 브라우저 소비 검사, Next.js 소비 검사와 용량 측정을 순서대로 실행해요.

공개 UI 동작을 수정하면 사용자가 조작하는 순서로 재현해 수정 전 실패와 수정 후 통과를 확인해요. `pnpm check`, `pnpm test:registry`, `pnpm test:ui:consumer`로 내부 빌드와 선택 설치 소스를 검증해요. 두 소비 경로의 공통 동작은 같은 회귀 시나리오를 사용해요. 복합 컨트롤의 키보드 검사는 진입·내부 이동·다음과 이전 컨트롤로 이탈·포커스 복귀를 확인하고, 선택이나 액션 콜백이 실제 조작에서만 실행되는지도 확인해요.

문서 문구, 주석, JSDoc, Storybook 설명이나 기존 토큰을 사용하는 고립된 CSS 선언처럼 공개 계약과 핵심 동작을 바꾸지 않는 수정에는 매번 `pnpm check`를 반복하지 않아도 돼요. 변경 diff와 적용 범위를 확인하고 필요한 최소 검증만 선택해요. 전체 검사를 생략했다면 PR에 변경 위험이 낮다고 판단한 근거와 실제 확인 범위를 적고, 실행하지 않은 검사를 통과했다고 표현하지 않아요.

문서만 바뀌었다면 링크·명령어·규칙의 일관성을 확인해요. 하지 않은 검사를 통과했다고 적지 않아요.

컴포넌트 사용 가이드 JSON을 추가·변경하면 [변환 절차](../handbook/component-guide-json.md)에 따라 스키마·원문 해시·공개 이름·선택값·조합 참조와 원문 의미를 확인해요. 템플릿·각 초안의 구조 검증, 사용자 검토, 실제 MCP 도구 연결·초안 필터링 검사는 서로 구분해요. 문서 틀 준비만으로 조회나 하네스 동작 검사가 완료됐다고 기록하지 않아요.

개발자가 보완한 사용 예시는 설명 대상 UI의 레지스트리에서 복원한 소스로 타입 검사하고 import·CSS 연결이 빌드되는지 확인해요. 예시 파일 위치와 상대 import 전제를 명시하며, 미병합 UI 후보를 설명하면 검증한 커밋·선행 PR을 기록해요. 공개된 버전에서 검증한 것으로 대신 표현하지 않아요. 예시만 바뀌고 UI가 같다면 해당 예시 검사만 실행하며 전체 UI 검사를 반복하지 않아요. 타입 검사·빌드 통과와 실제 브라우저 조작·사용자 승인은 구분해요.

## 문서 웹페이지를 확인해요

문서 구성의 기준은 [독스 페이지 지침](docs-pages.md)이에요. `pnpm test:docs`에는 웹 문서 데이터와 실제 설치 소스로 예시 코드를 타입 검사하는 회귀 검사도 포함해요. `pnpm test:docs:pages`는 공통 문서 블록의 설치 명령·복사·목차·실제 예시 동작을 프로덕션 앱에서 확인해요. 모든 등록 문서의 필수 구역·고유 앵커·하위 API·설치 항목과 표시 코드의 타입을 함께 확인해요. 구역이나 예시가 없는 경우 임의의 대체 컴포넌트나 빈 구역이 표시되지 않아야 해요. 검사는 컴포넌트 라이브러리의 배포 검사와 구분해요.

예시가 설명하는 컴포넌트와 props·기본값의 연결, 예시 중복과 전체 속성 누락을 데이터 검사로 확인해요. 브라우저에서는 [Properties 표시 기준](docs-pages.md#properties는-선택을-먼저-돕고-전체-속성을-분리해요)의 제목·크기·목차·속성 상시 표시·분류와 구분선이 실제 화면에 적용되는지 확인해요. 조립 관계와 설치 의존성은 별도로 검사하며, 문서에 안내한 설치 항목의 재귀 의존 파일로 예시 import가 모두 해결되어야 해요.

`apps/docs/frontend`의 실제 페이지, Next.js 라우트, 의존성, Server·Client Component 경계나 빌드 설정을 바꾸면 `pnpm build:docs`로 프로덕션 빌드를 확인해요. 개발 서버에서만 보이는 결과로 완료하지 않아요. 빌드 결과에서 각 경로가 정적 사전 렌더링인지 요청 시점 동적 렌더링인지 확인하고 의도와 다르면 원인을 검토해요.

프로덕션 서버의 첫 HTML을 DOM으로 읽어 제목, 본문과 주요 탐색 콘텐츠가 실제 요소로 제공되는지 확인해요. 브라우저 JavaScript를 비활성화해도 핵심 문서를 읽고 링크로 이동할 수 있어야 해요. Client Component가 있다면 hydration 이후에도 같은 콘텐츠와 구조가 유지되고 콘솔에 hydration 오류가 없는지 확인해요. 상세 문서 구조와 탐색 변경은 `pnpm test:docs`와 Chromium·WebKit의 `pnpm test:docs:pages`로 확인해요. 목차의 각 링크가 본문 제목 하나에 연결되고 문서 전환 뒤 목차·현재 항목이 갱신되면서 왼쪽 탐색 위치가 유지되는지 확인해요.

사용자 동작이 있는 페이지는 실제 브라우저에서 키보드와 터치로 확인해요. 링크 이동, 검색, 코드 복사, Sidebar 열기·닫기처럼 변경한 핵심 흐름을 확인하고, 반응형 UI를 바꾸면 모바일과 데스크탑 너비를 함께 확인해요. 자동 접근성 검사와 실제 키보드·기기 확인 범위는 구분해 기록하고 제외한 규칙이나 아직 확인하지 않은 범위를 완료로 표현하지 않아요.

`pnpm test:docs:mobile`은 프로덕션 앱의 홈·Foundation 탭·등록된 모든 컴포넌트 문서를 Chromium·WebKit의 320·375·390·767px에서 확인해요. 페이지 전체의 가로 넘침, 비교 예시·타이포 값의 잘림, 고정 헤더·모바일 목차 숨김과 짧은 가로 화면의 닫기·포커스·배경 복원을 확인해요. 긴 코드·표의 필요한 내부 스크롤은 유지하고 페이지 넘침과 구분해요. 한 번 빌드한 뒤에는 `node tests/docs/mobile.mjs`로 검사를 이어 실행해 빌드를 반복하지 않아요. 결과는 `.artifacts/docs-mobile`에 남기며 실기기·가상 키보드 검수는 별도로 기록해요.

폴더 구조와 지침만 바꾸고 실행 코드가 달라지지 않았다면 문서 링크, 의존 방향, 빈 폴더의 역할과 `git diff --check`를 확인해요. 이 경우 `pnpm build:docs`나 패키지 용량 검사를 실행하지 않아도 돼요. 페이지 구성과 코드 배치 기준은 [문서 프론트엔드 지침](docs-frontend.md)을 따라요.

## 소비자 입장에서 확인해요

`pnpm test:packaging`은 실제 tarball의 크기·파일 목록·공개 경로를 확인해요. 비공개 소비 앱에 tarball을 설치하고, `package.json`에 공개된 모든 컴포넌트가 별도 CSS import 없이 Vite에서 CSS와 토큰을 연결하는지 확인해요. 새 공개 경로를 추가할 때는 소비·SSR·CSS 검증 대상에도 함께 추가해요.

같은 tarball을 SSR용으로 번들하고 모든 공개 컴포넌트를 `react-dom/server`로 렌더링해 브라우저 전역 없이 초기 HTML을 만들 수 있는지 확인해요. Hook이나 사용자 이벤트가 있는 컴포넌트는 배포 JS 첫 줄에 `'use client'`가 유지되는지도 확인해요. 이 검증은 공통 SSR 안전성을 확인하며 Next.js·Remix 같은 프레임워크별 통합 테스트를 대신하지 않아요.

`pnpm test:next`는 실제 tarball을 Next.js 16.4.6 App Router 소비 앱에 풀어 프로덕션 빌드를 실행해요. Server Component에서 ELI의 정적·클라이언트 컴포넌트를 그룹 경로로 직접 가져오고, 별도 Client Component에서는 이벤트와 상태를 연결해 클라이언트 경계를 확인해요. 빌드된 CSS와 서버 HTML뿐 아니라 Chromium에서 hydration 이후 Button·Select 상호작용과 콘솔 오류도 확인해요. Next.js나 React 버전을 바꿀 때는 소비 앱의 고정 버전도 함께 갱신하고 결과를 기록해요.

Vite 검증용 소비 앱은 저장소의 개발용 React·React DOM·Vite를 사용해요. React 버전별 독립 설치나 `test:next`가 맡는 Next.js의 RSC·hydration 검증을 대신하지 않아요. 테스트·Storybook이 실제 tarball에 들어가면 실패해요.

`pnpm dev`로 Storybook을 열어 모든 공개 컴포넌트의 디자인 조합·상태와 `직접 바꿔보기`의 Controls 반영을 확인해요. Story 구성과 확인 방법은 [컴포넌트 구현 규칙](components.md#storybook을-함께-확인해요)을 따라요.

`pnpm test:browser`는 `test:packaging`이 만든 실제 tarball 소비 앱을 Chromium에서 열어요. Checkbox·Toggle·Select·SegmentControl·TextField·TextArea·Tab의 클릭·입력·선택·키보드·포커스, 브라우저 콘솔 오류, axe의 자동 접근성 위반을 확인해요. Modal의 닫기·재열기·포커스 순환과 복귀·배경 잠금과 복원도 검사해요. 외부 Button 클래스의 Default·Hover·Pressed·Disabled 계산 스타일도 읽어 ELI 기본 스타일보다 우선하는지 검증해요. Tooltip 트리거처럼 명세가 확정되지 않은 동작, VoiceOver 수동 검토와 모든 컴포넌트의 전체 키보드 조합을 대신하지 않아요.

컴포넌트 설치 이름이나 variant API를 바꾸면 문서 목록·새 경로·이전 경로의 서버 리다이렉트·검색 결과·설치 명령·복사·실제 예시를 함께 확인해요. 미배포 후보를 설치한 문서 앱은 레지스트리 해시·설치 기록·디스크의 모든 소유 파일이 일치하는지 대조해요. 공개 게시 완료나 다른 브랜치의 예정 기능 검증으로 대신하지 않아요.

## 선택 설치 데이터를 확인해요

`pnpm test:ui:consumer`는 CLI로 전체 공개 소스를 추가하고 고정 레지스트리의 바이트·진입점과 비교한 뒤 Vite 프로덕션 앱에서 타입·CSS·에셋 연결을 검사해요. Chromium·Firefox·WebKit과 Android·iOS 터치 에뮬레이션에서 폼 검증·제출·초기화, 선택·탐색·Modal 동작, 좁은 세로와 짧은 가로 화면, 콘솔·에셋 오류를 확인해요. axe는 기존 색상 대비 기준선 검사에 맡긴 규칙을 제외하고 검사해요. 빌드 의존성은 저장소의 고정 버전을 사용하므로 독립 패키지 매니저 설치와 Next.js SSR 검사는 기존 명령으로 확인해요. 레지스트리 CI도 이 검사를 실행해요. 화면을 직접 여는 방법과 기기별 확인 순서는 [실사용 검수](../handbook/component-consumer-checklist.md)를 따라요.

UI 소스·공개 exports·레지스트리 규격·생성기를 바꾸면 `pnpm test:registry`를 실행해요. 일반 `pnpm check`의 tarball 검사와 대상이 다르며 관련 PR의 별도 레지스트리 CI에서도 확인해요. 전체 npm 설치 검사는 그대로 유지해요.

- `pnpm build:registry`로 생성하고 목록·상세 JSON Schema, 파일과 항목의 SHA-256, 릴리스 버전, 실제 참조 경로를 확인해요.
- Button만 선택했을 때 형제 컴포넌트·Modal·하네스가 없고 조합 컴포넌트에는 필요한 하위 컴포넌트가 있는지 확인해요.
- catalog에서 설치 ID를 지정하면 목록·진입 파일·상대 import·MCP 조회·사용 예시가 같은 ID를 사용하는지 확인해요. 여러 역할을 variant로 합치면 필요한 내부 파일은 포함하되 기존 역할을 별도 공개 항목으로 중복 제공하지 않아요.
- 파일 소유권과 공통 토큰 중복, 누락 파일·미선언 외부 의존성·개발 파일·잘못된 경로를 검사해요.
- 조립 기준 하나만 요청한 소비 프로젝트에서도 모든 부품을 import·빌드·사용할 수 있어야 해요. 부품 먼저 설치·부모와 부품 동시 요청·재실행의 중복 방지를 확인하고, 서로를 참조하는 설치 관계가 무한 탐색으로 이어지지 않는지 확인해요. 자기 참조와 부품의 무결성 오류는 쓰기 전에 거부해요. 범위와 공개 CLI 호환성은 [조립 설치 계약](registry.md#조립-부품도-같은-설치-그래프로-연결해요)을 따라요.
- 생성 JSON만 복원한 소비 앱에서 모든 공개 컴포넌트의 타입·Vite 빌드·CSS 연결을 확인해요. 대표 Next.js 앱에서는 빌드·SSR·hydration·Button/Select 상호작용을 확인해요. UI는 복원한 로컬 소스에서 가져와요.
- UI 레지스트리 검사는 하네스 종류 예약과 자동 포함 방지만 확인해요. 별도 하네스 설치는 아래 CLI 검사와 구분해요.

배포 JSON의 규격과 릴리스 절차는 [레지스트리 지침](registry.md)에서 관리해요. 생성물의 크기는 같은 작업 폴더의 소스 기준으로 측정하고 npm tarball 크기와 구분해요.

최초 추가의 자동 초기화는 설정 없음·기존 설정·손상·고아 기록·사용자 지정 경로·파일 충돌·의존성 오류·I/O 실패·미리보기를 확인해요. 실패 후 새 설정만 남지 않아야 하며 기존 의존성·lockfile·별칭을 보존해요.

설치 도구를 바꾸면 `pnpm test:cli`로 실제 tarball 설치·다운로드·파일 쓰기·설정·기록·해시·경로·충돌 보호·구조화된 결과를 확인해요. `pnpm test:cli:consumer`는 실제 CLI로 소스를 추가한 뒤 전체 공개 컴포넌트의 타입·Vite·CSS와 대표 Next.js SSR·hydration을 검사해요. 레지스트리 CI에 두 명령을 연결해요. 별도 `pnpm test:cli:package-managers`는 같은 CLI 후보를 여섯 소비 환경의 임시 실행 도구로 호출해 앱 의존성·lockfile 보존과 소스 소비를 검사해요. [CLI 실행 행렬](package-managers.md#cli-실행-행렬도-구분해요)의 로컬 tarball 결과와 실제 게시 후 공개 명령 확인을 구분해요. 기존 UI tarball 행렬이 CLI까지 검증한 것은 아니에요.

최종 CLI tarball 자체를 검사할 때는 재빌드하는 위 명령 대신, 격리 설치한 bin의 절대 경로를 `ELI_CLI_BINARY`에 지정해 `node tests/registry/consumer.mjs --cli`를 실행해요. 공개 콘텐츠를 받을 때는 `ELI_REGISTRY_URL`도 지정해 같은 로컬 스냅샷과 대조해요. 게시 순서와 npm 담당자에게 전달할 고정 파일은 [릴리스 절차](../handbook/releasing.md#npm-게시만-위임할-수-있게-준비해요)에서 관리해요.

`pnpm test:cli`에는 실제 tarball의 하네스 선택 설치 검사도 포함해요. React·UI 없이 설치, 에이전트 선택, 기존 훅·설정 보존, 중복 등록 방지, dry-run, 수정·누락·해시·경로·다른 버전 거부와 다중 설정 실패 복구를 확인해요. 소스 UI 설치 후 실제로 복사한 훅을 실행해 로컬 기록을 인식하는지도 확인해요. 여섯 실행 행렬에서도 하네스 설치·재사용·상태를 확인하고 앱의 package.json·lockfile이 바뀌지 않아야 해요.

문서 앱의 생성 스크립트·조회 계층·MCP 도구를 바꾸면 `pnpm test:docs`를 실행해요. 컴포넌트 JSDoc의 `###` 제목이나 `{이름}Props` 타입 구조를 바꿀 때도 실행해요. 생성 데이터가 그 형태에 의존해요. 이 검사는 조회 함수까지만 확인하고 MCP 전송과 실제 에이전트 연결은 확인하지 않아요.

`pnpm test:harness`는 훅과 스킬·초안의 형식을 확인해요. Claude Code·Codex가 스킬을 실제로 따르는지, Codex의 사용자 신뢰, 원격 MCP의 문서 조회는 자동 파일 설치 검사로 대체하지 않아요. 하네스 콘텐츠와 업데이트 범위의 기준은 [하네스 구조](harness.md)를 따라요.

컴포넌트 가이드를 실제로 활용하는지 담당자와 확인할 때는 [실제 에이전트 실행 체크리스트](../handbook/harness-guide-acceptance.md)를 사용해요. 공개 MCP 조회 사전 확인과 실제 세션의 선택·설치·기능 연결 결과를 구분해 기록해요.

- 개별·다중 선택은 필요한 항목만 받고 전체 소스 추가는 명시적인 선택일 때만 수행하는지 확인해요. 전체 소스에도 하네스가 자동으로 포함되지 않아야 해요.
- 같은 파일의 중복 추가, 사용자 수정 파일 덮어쓰기, 다른 릴리스의 공유 파일 혼합을 막는지 확인해요.
- 설치 기록의 소비 방식·버전·항목·파일 경로·해시가 실제 파일과 일치하고, 그 경로로 만든 import가 CSS·타입·SSR까지 연결되는지 확인해요.
- 하네스가 실제 소스 설치 기록에서 경로와 버전을 읽는지 확인해요. 내부 tarball로 수행하는 호환성 검사는 별도로 기록해요. MCP·하네스 자체의 동작 검사는 담당자와 별도로 연결해요.
- 실제 다운로드 요청에서 전체 UI 패키지·저장소나 요청과 무관한 항목을 먼저 받지 않는지 확인해요. 토큰·공유 파일은 한 번만 추가해야 해요.
- 비대화형 실행·구조화된 결과·변경 미리보기·오류와 종료 코드가 [설치 도구 계약](registry.md#하네스가-설치-도구를-호출해요)을 지키는지 확인해요. 입력 누락이나 충돌로 중단했을 때 성공으로 보고하거나 설치 기록만 완료로 남기면 안 돼요.
- 기존 타입·Vite·Next.js 소비 검사와 별도로 실제 설치 도구를 실행한 결과를 검증해요. 지원 패키지 매니저별 실행 경로·외부 의존성 설치·기존 lockfile 보존도 함께 확인해요.

공개 타입을 보완할 때는 허용해야 하는 사용법뿐 아니라 실제로 렌더링할 수 없는 HTML 속성도 소비 앱의 TypeScript에서 거부되는지 확인해요. 입력 참조는 대상 요소·교체·제거 시 정리를 검사하고, 숫자 입력은 표시·네이티브 값·콜백을 대조해요. 동적 목록은 항목 삭제·빈 목록·제어 값 유지와 비활성 항목의 키보드·포인터 처리를 함께 확인해요. 같은 회귀 시나리오를 tarball과 선택 설치 소스 양쪽에 적용해요.

## 브라우저와 모바일 환경을 구분해 확인해요

데스크톱 지원 목표는 최신 안정 Chrome·Edge·Safari와 Firefox예요. GitHub Actions의 브라우저 행렬은 실제 Chrome·Edge 채널과 Playwright가 고정한 Chromium·Firefox·WebKit에서 같은 tarball 소비 검사를 실행해요. `pnpm test:browsers`는 로컬에서 Chromium·Firefox·WebKit과 Android Chromium·iOS WebKit 기기 조건을 순서대로 확인하고, 일상 `pnpm check`는 실행 비용을 고려해 Chromium 대표 검사만 실행해요.

Android와 iOS 자동 검사는 Playwright의 Pixel·iPhone 기기 설정으로 화면 크기, 사용자 에이전트, 터치 입력을 재현해요. 이 결과는 실제 Android Chrome, iOS Safari나 운영체제 WebView를 실행한 것이 아니므로 실기기 통과로 기록하지 않아요. 릴리스 전에는 최소한 최신 안정 macOS Safari, iOS Safari와 Android Chrome에서 대표 소비 화면의 터치·입력·스크롤·가상 키보드·화면 회전과 콘솔 오류를 수동 확인해요. 실제 기기나 기기 클라우드를 사용할 수 없다면 미검증 범위로 남기고 지원 완료라고 표현하지 않아요.

키보드·Hover·Pressed 계산 스타일은 데스크톱 대상에서 확인하고, 모바일 대상에서는 탭·터치로 같은 작업을 완료할 수 있는지 확인해요. axe 색상 대비 기준선은 엔진별 계산 차이로 중복된 기준선을 만들지 않도록 Chromium 대표 환경에서만 추적하고, 색상 대비를 제외한 자동 접근성 규칙과 브라우저 콘솔 오류는 모든 자동 대상에서 확인해요.

색상 대비 기준선은 Chromium의 기존 위반 대상을 검수 예시·구성 요소·내용으로 식별해 비교해요. React가 생성한 ID와 페이지 전체의 요소 순서는 식별 기준에서 제외해요. 기존 위반이 없어지고 다른 위반이 생겨 전체 개수가 같아도 실패해야 해요. 위반을 해결하면 해당 대상과 근거를 검증 코드 및 [컴포넌트 감사 보고서](../handbook/audits/2026-11-component-audit.md#자동-접근성-기준선)에 함께 갱신해요. 내부 UI와 선택 설치 소비자의 색상 대비 외 axe 규칙은 모두 통과해야 해요.

검사 보고서에는 브라우저 시작 실패와 앱 시나리오 실패를 구분해 기록해요. 실행 환경에서 브라우저를 열 수 없으면 그 환경은 미검증으로 남기고, 정상 환경에서 실행한 같은 후보의 결과를 별도로 연결해요.

실제 Safari에서 검수할 때는 같은 후보를 설치한 소비 앱을 열고 확인한 항목과 동작을 기록해요. 전체 검수라면 레지스트리의 모든 공개 항목에서 기본 표시·CSS와 해당 상호작용을 확인해요. 대표 독스 탐색 결과와 전체 UI 소비 검수는 범위를 따로 적어요. 조작 순서는 [실사용 검수](../handbook/component-consumer-checklist.md)를 따라요.

`pnpm test:packaging`은 외부 `className`이 루트 요소에 전달되고 상태별 CSS가 최종 번들에 포함되는지 확인하고, 실제 계산 스타일은 `test:browser`가 맡아요. Storybook에 스타일 도구별 전용 Story를 추가하지 않아요. 현재 `pnpm check`는 소스 단위의 `.test.tsx`를 실행하지 않으며, 실제 tarball 소비 관점의 통합 검사를 우선해요. `apps/storybook`의 설정 파일은 통합 타입 검사에 포함해요.

### 모바일 Glass를 실기기에서 확인해요

현재 구현된 `NavigationBarGlass`를 [모바일 Glass 기준](components.md#모바일-glass는-주요-조작-영역에-사용해요)의 첫 후속 검수 사례로 삼아요. 아래 항목은 Glass 구현을 추가하거나 변경할 때 확인해요.

- Chromium과 WebKit의 모바일 화면에서 밝은 배경·어두운 배경·사진 위의 대비를 확인해요. 스크롤로 배경이 달라지는 경우도 비교해요. 필터 미지원 경로에서는 `backdrop-filter`와 반투명 배경이 함께 적용되지 않는 상태를 재현해 불투명 표면을 확인해요. 양쪽 경로에서 선택·키보드 포커스 표시·가로 넘침을 확인해요.
- 최신 안정 버전의 실제 iOS Safari와 Android Chrome에서 탭·스크롤·화면 회전과 브라우저 하단 UI가 나타나거나 숨을 때를 검수해요. 하단 내비게이션이 안전 영역(safe area)과 겹치거나 콘텐츠·탭을 가리지 않아야 해요. 기기에서 변경할 수 있는 투명도·대비·모션 설정을 바꿔 확인하고, 브라우저에 전달되지 않는 설정은 검수 결과에 기록해요.
- 두 환경에서 같은 탐색과 조작을 완료하고 가독성 기준을 충족해야 해요. 블러나 하이라이트의 미세한 표현 차이는 허용해요. 실제 기기·OS·브라우저 버전과 확인한 배경·설정을 기록하고, 에뮬레이션 결과와 구분해요.

## 상호작용 성능을 별도로 확인해요

`pnpm size`가 측정하는 패키지 다운로드 용량과 브라우저에서 클릭·입력·선택할 때의 반응성은 서로 다른 지표예요. 패키지가 작다는 이유만으로 상호작용이 빠르다고 판단하지 않아요. 컴포넌트 구현 원칙은 [컴포넌트 구현 규칙](components.md#빠른-동작을-기본값으로-제공해요)을 따라요.

초기 대표 시나리오는 옵션 250개가 있는 Select를 열고 방향키로 이동한 뒤 선택하는 동작과 Checkbox 100개를 한 번에 선택하거나 해제하는 동작이에요. 실제 사용 범위가 달라지면 디자이너와 합의한 최대 규모를 시나리오에 반영해요.

`pnpm test:performance`는 실제 tarball의 프로덕션 Vite 빌드를 Chromium에서 열고 Select 125개·250개와 Checkbox 100개 시나리오를 측정해 `.artifacts/performance/baseline.json`에 기록해요. 이 파일은 기기별 측정 결과라 Git에 올리지 않고, 비교가 필요한 PR에 환경과 중앙값을 직접 적어요.

아래 지표를 각각 기록해요.

- 전체 처리 시간: 한 동작으로 메인 스레드가 작업한 총시간
- 최장 멈춤 시간: 사용자 입력에 응답하지 못한 가장 긴 연속 구간
- 확장 비율: 같은 동작에서 항목 125개 대비 250개가 걸린 시간의 비율

성능 결과는 프로덕션 빌드에서 같은 Chromium 버전과 4배 CPU 제한을 사용해 세 번 측정한 중앙값으로 비교해요. 전체 처리 시간은 브라우저의 메인 스레드 작업 시간으로, 최장 멈춤 시간은 Long Animation Frames처럼 긴 작업 구간을 확인할 수 있는 브라우저 측정값으로 기록해요. 측정 환경과 브라우저 버전도 결과와 함께 남겨요.

[Design Systems Should Be Fast by Default](https://denodell.com/blog/design-systems-should-be-fast-by-default)에서 제안한 전체 300ms 이하, 최장 멈춤 100ms 이하, 확장 비율 2.5 미만은 초기 참고값으로만 사용해요. ELI의 기준선과 실행 환경이 안정되기 전에는 이 수치로 PR을 실패시키지 않아요. 자동 측정 도입 상태는 [개선 제안](../handbook/improvements.md#배포-안정성-검사를-보완해요)에서 관리하고, 기준선을 수집한다는 이유로 일반 `pnpm check`의 필수 실패 조건이라고 표현하지 않아요.

### 성능 개선 수치를 기록해요

성능 변경의 PR이나 연결된 감사 기록에 비교한 커밋 또는 빌드, 재현 순서, 환경, 측정 횟수, 지표와 단위를 적어요. 같은 조건에서 측정한 변경 전후 중앙값과 증감을 남기고, 느려진 조건과 확인하지 못한 환경도 기록해요. 탐색 개선에서 미리 요청하는 데이터가 달라지면 요청 순서와 횟수 또는 전송량도 비교해요. 로컬 미리보기, 실제 배포, 실기기 결과는 각각의 측정 환경을 표시해요.

## 실제 배포 전 검증을 완성해요

매 npm 릴리스 전에는 저장소 안에서 빌드되는지만 확인하지 않고, 생성한 tarball을 사용자가 쓰는 조건에 가까운 환경에서 확인해야 해요. `0.x` 배포와 공식 홍보용 `1.0.0`에도 같은 원칙을 적용해요. npm 게시 완료와 검증 완료는 별개예요. 아직 자동화하지 않은 검사는 통과한 것으로 기록하지 않고 [개선 제안](../handbook/improvements.md#배포-안정성-검사를-보완해요)에서 도입 상태를 관리해요.

아래 검사는 자동화하거나 같은 범위를 수동으로 확인한 근거를 릴리스 PR에 남긴 뒤 배포해요.

- 저장소의 상위 `node_modules`를 참조할 수 없는 임시 경로에서 tarball을 설치해요.
- 소비 앱이 React와 React DOM을 직접 선언하고, `--legacy-peer-deps` 없이 지원하는 peer dependency 조합을 설치해요.
- 같은 tarball을 npm·pnpm·Yarn·Bun으로 각각 설치하고 타입 검사와 소비 빌드를 실행해요. Yarn은 Classic·Modern `node-modules`·Modern PnP를 분리해요. 전체 행렬과 설치 원칙은 [패키지 매니저 지원](package-managers.md)을 따라요. 하나라도 실패하면 초기 배포 준비가 끝난 것으로 보지 않아요.
- Vite 소비 빌드와 `pnpm test:next`의 Next.js App Router 빌드·서버 렌더링·클라이언트 경계·브라우저 hydration을 확인해요.
- `pnpm test:browsers`와 브라우저 호환성 CI로 대표 컴포넌트의 클릭·입력·선택·키보드·포커스 이동, 터치와 외부 클래스 계산 스타일을 확인해요.
- CLI·UI 후보를 내보내기 전에 같은 설치 파일로 전체 소스 소비 검사를 통과하고 보고서를 남겨요. 실패한 환경을 해결한 뒤 진행해요. 준비와 공개 후 확인 절차는 [릴리스 절차](../handbook/releasing.md#2-최종-후보를-한-번-만들고-고정해요)를 따라요.
- 실제 macOS Safari, iOS Safari와 Android Chrome에서 대표 흐름을 수동 확인하고 기기·OS·브라우저 버전을 기록해요.
- 화면 낭독기가 읽는 설명·역할·상태와 키보드 조작을 확인하고, 주요 Story의 모바일·데스크탑 화면 차이를 검토해요.

저장소 개발과 lockfile 관리는 pnpm만 사용해요. 소비자 패키지 매니저 검증의 버전·격리 방식·lockfile 규칙은 [패키지 매니저 지원](package-managers.md)에서 관리하고, README에 안내한 범위와 자동 행렬을 함께 갱신해요.

`pnpm test:package-managers`는 한 번 만든 tarball을 npm·pnpm·Yarn Classic·Yarn Modern의 `node-modules`·strict PnP·Bun 소비 앱에 설치해 타입 검사와 Vite 빌드를 실행해요. 네트워크 설치와 여섯 환경 준비 비용이 크므로 일반 `pnpm check`에는 중복해서 넣지 않고, 관련 파일이 바뀌는 PR의 GitHub Actions 행렬과 릴리스 준비에서 필수로 확인해요.

Node.js·React·브라우저 지원 범위를 늘릴 때는 새 조합을 검증 대상에 추가해요. 모든 조합을 임의로 약속하지 않고 README와 peer dependency에 명시한 범위만 지원해요.

## 다운로드 용량을 반드시 확인해요

배포 코드·CSS·의존성·빌드 설정이 바뀌면 `pnpm size`를 실행해요. 최신 빌드에 대해 `npm pack --dry-run --json`으로 측정해요.

- 압축 패키지 크기: 내부 UI 빌드의 tarball 자체 크기예요. 사용자 소스 설치의 다운로드량과 구분해요.
- 압축 해제 크기: 이 패키지 파일의 합계예요. 파일 시스템이나 전체 node_modules 크기는 아니에요.
- 포함 파일 수: 개발 파일이 섞이지 않았는지 확인해요.

결과는 `.artifacts/package-size.json`과 `.artifacts/package-size.txt`에 저장해요. 이 파일은 Git에서 제외하므로 PR에 수치를 직접 기록해요. 용량 측정 실패는 검증 실패예요.

```text
대상: 내부 UI workspace (manifest의 name·version)
압축 크기: 실제 측정값 B
압축 해제 크기: 실제 측정값 B
포함 파일: 실제 측정값 개
실행 의존성 변경: 없음 또는 변경 이유
버전 변경 유형: 없음 / patch / minor / major
```

React·추가 의존성까지 합친 다운로드 크기나 브라우저 번들 크기로 표현하지 않아요. 최초 빈 패키지 크기를 완성된 라이브러리 크기로 안내하지 않아요. 임의의 상한은 두지 않고 증가 이유를 검토해요. 이전 릴리스 자동 비교와 Storybook 용량 표시는 후속 작업이에요.

현재 내부 UI 빌드 형식을 확인할 때는 `pnpm test:packaging`으로 원본 UI tarball을 검사해요. 내부 빌드 검사로 CLI 릴리스 검사를 대신하지 않고, CLI 릴리스는 위 설치 도구·소스 소비·최종 파일 기준을 따라요. 게시 후에는 npm의 게시 버전·배포 태그·integrity와 실제 설치 결과를 확인하고 릴리스 기록에 남겨요. 저장소에는 npm 게시 자동화가 없으며, Storybook 배포만으로 npm에 게시되지 않아요.

기존 검사 명령은 자체 tarball을 만들어요. 실제 게시할 최종 파일을 고정한 뒤 수행하는 설치·무결성 확인은 별도 릴리스 검증이며, 앞의 검사 결과만으로 대신하지 않아요. 최종 후보와 실행 기록·배포 후 확인 순서는 [릴리스 절차](../handbook/releasing.md)를 따라요.

## 소스 설치의 전체 다운로드량을 확인해요

`pnpm size`는 UI tarball만 측정하고, `pnpm test:registry`는 생성 데이터와 복원한 소스의 소비를 확인해요. 설치 흐름의 측정은 별도 `pnpm size:cli`에서 확인해요. 이 명령은 작업 폴더에서 만든 CLI 후보를 격리된 로컬 npm·UI·하네스 HTTP 레지스트리에서 실제 npm exec로 실행하고 도구·실행 의존성 tarball·npm 메타데이터·선택한 UI·하네스 JSON의 응답 본문 바이트를 합산해요.

`size:cli`의 identity와 gzip level 9는 비교를 위한 서버 조건이에요. 공개 npm·GitHub CDN의 실제 전송량이나 상·하한으로 안내하지 않아요. 도구 tarball 해시·콘텐츠 버전·의존성 무결성·메타데이터 스냅샷·실행 환경·범주별 바이트·요청 로그를 `.artifacts/cli-download-size/report.json`에 기록하고 요약은 `report.md`에 남겨요. 원본 소스 파일의 크기는 별도 필드로 기록하며 JSON 본문에 중복 합산하지 않아요.

하네스 단독과 Button·하네스 조합도 같은 조건으로 측정하고 하네스 JSON 전송량을 UI와 별도 범주로 기록해요. 하네스만 선택한 경우 UI 요청이 없고, UI만 선택한 경우 하네스 요청이 없어야 해요. 하네스 단독 앱에는 React를 준비하지 않아요.

각 콜드는 빈 npm 캐시와 새 소비 앱에서 init과 추가 명령을 실행해요. 재실행은 같은 앱·캐시에서 추가 명령만 반복해요. React는 이미 설치된 조건이라 새 앱 의존성 다운로드는 0이에요. 준비용 의존성 다운로드는 측정 실행에 다시 더하지 않아요. 실행 의존성에 전이·선택 의존성이 생기면 누락이 없도록 측정 그래프를 보완하고, 현재 지원하지 않는 그래프를 통과로 표시하지 않아요.

최초 다운로드 총량은 **설치 도구와 그 npm 의존성 + 목록·선택 항목·의존 항목 JSON + 소비 앱에 새로 필요한 npm 의존성**으로 확인해요. 파일 내용이 JSON 안에 있으면 그 소스 크기를 전송량에 다시 더하지 않아요. 네트워크 전송량·압축 해제 후 파일 크기·브라우저 번들 크기는 별도로 기록해요.

- Button 하나, 조합 컴포넌트, 여러 컴포넌트 연속 추가, 전체 소스 추가를 같은 도구·콘텐츠 버전에서 비교해요.
- 캐시가 비어 있는 최초 실행과 캐시를 재사용하는 실행을 분리해요. 이미 설치되어 만족하는 React 등은 재설치하지 않고 새로 받은 의존성 범위를 적어요.
- 선택한 항목·공유 파일·각 다운로드 범주·측정 환경을 기록해요. UI 파일만 작다는 이유로 설치 경험 전체가 가볍다고 판단하지 않아요.
- 실행 도구가 UI 전체나 하네스를 포함하지 않는지 확인해요. 소스 선택 배포가 다른 방식보다 항상 작다고 단정하지 않고 같은 조건의 실측 결과를 사용해요.

HTTP 헤더·TLS·TCP, Node.js·npm 자체 설치, 공개 npm 이름·태그 조회 차이, GitHub Release 탐색·리디렉션과 다른 패키지 매니저의 캐시 정책은 별도 범위예요. 게시 후 공개 명령의 전송량을 다시 확인하기 전에는 전체 사용자의 최초 다운로드량으로 일반화하지 않아요. 근거 없이 용량 상한이나 CI 통과 기준을 만들지 않아요.

## 문서 앱 배포를 확인해요

문서 웹사이트 UI를 바꾸면 `pnpm test:docs:frontend`로 설치 소스를 사용하는 임시 Next.js 화면의 SSR·hydration·키보드·내부 스크롤·폰트·로컬 에셋과 웹사이트 Story를 확인해요. 검수 앱은 `.artifacts`에서 생성하고 종료 시 제거해요. 기본 자동 대상은 Chromium·WebKit이며 `DOCS_BROWSERS=chrome,webkit`처럼 실제 설치된 채널을 지정할 수도 있어요. Edge 앱 검사는 `edge`를 지정해 실제 실행했을 때만 완료로 기록해요. 자동 엔진 검수로 실제 Safari·모바일 기기 검수를 대신하지 않아요. UI 원본·설치 도구·배포물이 같다면 이 웹사이트 검사 때문에 전체 CLI·패키징 검사를 반복하지 않아요.

실제 Foundation 경로와 탐색을 바꾸면 `pnpm test:docs:foundation`으로 프로덕션 페이지의 초기 HTML·JavaScript 없는 화면·탭 URL·키보드·Drawer 이동·반응형 스크롤을 확인해요. 색상 토큰 원본을 바꾼 경우에는 웹사이트 검사만으로 대신하지 않고 전체 UI·레지스트리·문서 데이터 검증도 수행해요.

컴포넌트 문서·모바일 탐색·필터 동작을 바꾸면 `pnpm test:docs:components`로 상세 경로의 SSR·없는 경로의 404·좁은 화면의 넘침과 메뉴·검색·모달·바텀시트의 전환·Dim·포커스·모션 줄이기를 확인해요. 공통 오버레이의 기본 스타일과 모션을 나눠 관리하고, 전환 시간만이 아니라 마지막 배치와 닫힌 뒤의 배경·포커스 복원도 확인해요. Storybook 프레임 경계는 `test:docs:frontend`에서 별도로 확인해요.

문서 앱과 원격 MCP는 Storybook과 다른 Worker `eli`로 배포해요. 설정은 `apps/docs/wrangler.jsonc`에 있어요. 저장소 루트의 `wrangler.jsonc`는 Storybook용이므로 루트에서 `wrangler deploy`를 실행하면 Storybook 설정을 읽어요. 문서 앱은 반드시 `apps/docs`에서 배포해요.

Cloudflare Workers Builds의 설정은 아래와 같아요. 루트 디렉터리는 저장소 루트로 두고 일반 변수 `PNPM_VERSION=12.8.1`을 추가해요.

| 항목 | 값 |
| --- | --- |
| Build command | `pnpm --filter @eli/docs build:worker` |
| Deploy command | `cd apps/docs && npx wrangler deploy` |
| Non-production branch deploy command | `cd apps/docs && npx wrangler versions upload` |

배포 전에는 `pnpm --filter @eli/docs preview`로 로컬 Workers 런타임에서 띄워 `/mcp`에 `tools/list`와 도구 호출을 보내 확인해요. 배포한 뒤에는 대표 웹 경로의 응답 본문과 `https://eli-design.dev/mcp`의 도구 응답을 각각 확인해요. 가이드 제공 범위를 바꾸면 해당 주제를 직접 호출하고, 그 결과를 확인한 뒤 관련 하네스를 릴리스해요.

## Storybook 배포를 확인해요

Cloudflare Workers Builds는 연결된 Git 저장소의 `main` 푸시마다 Storybook을 빌드하고 `wrangler.jsonc`에 지정된 정적 파일을 기존 Worker `eli-lds-storybook`에 배포해요. 작업 브랜치의 빌드를 막으려면 Cloudflare의 Preview Builds를 꺼요. 프로젝트 규칙대로 PR을 병합하면 `main`에 푸시되지만, `main`에 직접 푸시해도 빌드가 실행돼요.

Cloudflare 대시보드에서 **Workers & Pages → eli-lds-storybook → Settings → Build**를 열어 Git 저장소가 `ELI-team/ELI`, 프로덕션 브랜치가 `main`, 루트 디렉터리가 저장소 루트인지 확인해요. **Build command**는 `pnpm build:storybook`, **Deploy command**는 `npx wrangler deploy`로 지정하고 **Enable Preview Builds**를 꺼요. **Build Variables and Secrets**에 일반 변수 `PNPM_VERSION=12.8.1`을 추가해요. Node.js는 저장소 루트의 `.node-version`을 따라요. GitHub Actions 비밀 값은 필요 없어요.

저장소 이전 후에는 Cloudflare의 연결 저장소와 GitHub App 권한도 새 조직을 기준으로 확인해요. 공개 도메인의 기존 화면이 열린다는 사실만으로 새 저장소의 자동 배포 연결까지 완료됐다고 판단하지 않아요.

설정을 마친 뒤 PR을 `main`에 병합해 Cloudflare **Deployments**에서 빌드 성공과 `https://storybook.eli-design.dev`의 실제 Storybook 화면을 확인해요. 실패한 빌드는 설정을 수정한 후 **Retry**로 다시 실행할 수 있어요. 이 설정은 npm 패키지를 게시하지 않아요.

실행 의존성을 번들에 포함하면 실제 tarball을 저장소 밖의 독립 폴더에서도 실행하고, 외부 패키지 없이 필요한 기능이 동작하는지 확인해요. 버전 검사 결과는 고정된 원본 라이브러리와 비교하고 제3자 라이선스·다운로드 요청도 확인해요. 별도 의존성이 없다는 사실과 번들에 제3자 코드가 없다는 뜻을 구분해요.

## 폰트 기본 제공을 확인해요

공식 원본의 WOFF2 해시·OFL 동봉·공통 파일 단일 설치와 v1/v2 호환을 확인해요. 잘못된 base64·원본 해시·경로·버전을 쓰기 전에 거부하고, status가 원본 바이트의 사용자 수정을 감지하는지 확인해요. `test:registry`의 폰트 소비 검사는 실제 번들에서 원본 로딩과 기존 Variable/Pretendard 이름 우선·추가 요청 방지를 Chromium·WebKit으로 확인해요. Next.js의 기존 폰트 변수 연결·SSR/hydration도 소비 검사에 포함해요. 폰트가 들어가는 최초 다운로드량은 기존 UI-only 수치와 다시 측정해요.

## Tailwind 연동을 확인해요

`pnpm test:tailwind:user-flow`는 저장소 의존성을 링크하거나 `.eli` 기록을 직접 만들지 않고, 저장소 밖의 임시 Vite(Tailwind v3)·Next.js(Tailwind v4) 앱에서 npm 설치 → 기본 CLI의 init/add → 선택형 setup → 프로덕션 빌드 → 브라우저 조작을 이어 확인해요. 후보 tarball·콘텐츠만 로컬 서버에서 제공하고 일반 의존성은 npm에서 받아요. `ELI_USER_BROWSERS=chrome,webkit`은 설치된 Chrome 채널과 WebKit으로 실행하며 실제 Safari·모바일 기기 검수와 구분해요. 종료 시 임시 앱을 제거하고 명령 기록·결과·화면은 `.artifacts/tailwind/user-flow/`에 보존해요.

`pnpm test:tailwind:all-components`는 레지스트리의 모든 공개 항목을 실제 CLI로 설치하고 Vite·Next.js의 v3·v4 화면을 비교해요. 같은 브라우저에서 Tailwind가 없는 화면을 기준으로 ELI가 선언한 기본 스타일의 계산값과 SVG 내용을 확인해요. 보이지 않는 0px 테두리 색상과 애니메이션의 순간 진행값은 차이에서 제외하며, 선택·입력·메뉴·포커스 및 각 공개 className의 utility 전달은 따로 조작해 확인해요. 이 검사의 의존성 재사용과 user-flow의 독립 npm 설치를 구분해 기록해요.

[연동 기준](tailwind.md)을 바꾸면 `pnpm test:tailwind`로 정적 설정 분석·중복 방지·사용자 수정 보존·업그레이드·실패 복구를 확인해요. `pnpm test:tailwind:consumer`는 실제 UI JSON과 연동 tarball을 사용하는 Vite·Next.js의 빌드·타입·SSR·hydration과 Chromium·WebKit 계산 스타일을 확인해요. `pnpm test:tailwind:package-managers`는 같은 tarball의 npm·pnpm·Yarn Classic·Yarn Modern node-modules/PnP·Bun 설치·버전 감지를 확인해요.

최소·최신 검사 버전, 기본·상태·반응형 클래스, 투명도·타이포그래피·사용자 prefix·theme·플러그인, Preflight와 CSS 로딩 순서, 일반 CSS·CSS Modules를 구분해 검사해요. 파서·설정 도구가 브라우저 번들에 없고 기본 CLI가 달라지지 않았는지도 확인해요. tarball·설정 실행 파일·생성 CSS의 크기를 각각 기록하며 실제 모바일 기기 검수를 자동 검사로 대신하지 않아요.

## React Native 설치와 실기기를 확인해요

[네이티브 구조 기준](native.md)에 따라 `pnpm test:native`로 공개 항목의 타입과 조립 설치, 웹·네이티브 경로 분리와 충돌을 검증해요. 앱 루트별 기본 경로와 두 플랫폼의 동일 앱 설치를 포함해요. 웹 CLI 계약 변경도 함께 검사해요.

실제 설치 소스로 Expo와 bare React Native의 iOS·Android 앱을 빌드해요. Glass 선택 모듈을 연결한 빌드와 기본 불투명 표면을 각각 검수해요. 실기기에서 iOS 26 미만과 Android 12 이상의 블러, 밝은·어두운·사진 배경의 대비, 화면 회전, 스크롤, safe area와 보조 설정을 확인해요. 탭과 드래그, 입력 지우기, Slider 터치, Drawer·FAB·Modal 닫기와 포커스 복귀, Android 뒤로 가기, VoiceOver·TalkBack, 글자 확대와 키보드를 검사해요. 빌드·가상 기기·실기기 결과를 구분하고 기기와 OS 버전을 기록해요.
