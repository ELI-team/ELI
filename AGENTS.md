# ELI 작업 지침

ELI는 누구나 쉽게 쓰는 React 디자인 컴포넌트 라이브러리와, AI 에이전트가 디자인 기준을 지키게 하는 하네스예요. 상세 지침은 루트 `Agent/`에서 관리해요.

## 먼저 지켜요

- 저장소와 웹사이트·Storybook의 기준 주소는 [공개 주소 지침](Agent/architecture.md#저장소와-공개-주소를-구분해요)을 따라요. 도메인 준비와 실제 배포 상태를 구분해요.

- 기본 소비 방식은 npm의 `eli-design`으로 필요한 컴포넌트 소스와 의존 파일만 프로젝트에 추가하는 방식이에요. 전체 소스와 하네스는 각각 명시적으로 선택해요. 게시 사실과 실제 검증 범위는 구분해 안내해요.
- 공식 홍보 전에는 실험 단계로 운영해요. UI 원본과 소비 앱의 소스 설치는 [구조 지침](Agent/architecture.md#소스-설치를-기본으로-사용해요)을 따라요.
- 컴포넌트를 import하면 기본 CSS와 공통 토큰이 함께 연결되어야 해요. 사용자에게 별도 CSS import나 전용 플러그인을 요구하지 않아요.
- 실행 의존성은 꼭 필요한 경우에만 추가해요. UI는 소비 앱의 React를 공유하고, 설치 도구에는 UI 실행 의존성을 넣지 않아요.
- Storybook·테스트·개발 도구를 UI 배포 결과물에 포함하지 않아요. 내부 UI workspace에는 기존 하네스 연결이 남아 있지만 소스 선택 설치에 하네스를 자동으로 포함하지 않아요. 담당 범위는 [레지스트리 지침](Agent/registry.md#하네스-담당자와-연결해요)을 따라요.
- 전달받지 않은 디자인 값과 실제 컴포넌트 명세를 임의로 만들지 않아요.
- 배포에 영향을 주는 변경은 [용량 검증 기준](Agent/testing.md#다운로드-용량을-반드시-확인해요)에 따라 확인하고 PR에 결과와 버전 변경 유형을 기록해요. 현재 `pnpm size`의 UI tarball 크기를 설치 도구·선택 소스·추가 의존성의 전체 다운로드량으로 설명하지 않아요.
- `eli-design`은 npm에 게시된 기본 설치 도구예요. 공식 홍보 전에는 `0.x`, 공식 홍보를 시작하는 릴리스는 `1.0.0`으로 관리해요. 단계별 변경 유형과 이후 호환성 기준은 [버전 규칙](Agent/versioning.md)을 따라요.
- 사용자 영향이 있는 변경은 `CHANGELOG.md`의 `Unreleased`에 기록해요. 실제 릴리스는 검증한 배포 파일과 커밋을 고정하고 [릴리스 절차](handbook/releasing.md)에 따라 별도로 진행해요.
- 패키지 다운로드 용량과 실제 브라우저의 상호작용 성능은 별도 기준으로 확인해요. 현실적인 사용량에서도 빠른 동작을 기본값으로 제공해요. 최적화나 성능 개선을 하면 [성능 개선 기록 기준](Agent/testing.md#성능-개선-수치를-기록해요)에 따라 변경 전후 수치를 남겨요.
- 데스크톱 Chrome·Safari·Edge와 Android·iOS 웹 환경을 지원 목표로 두고, 자동 브라우저 행렬과 실제 기기 확인 범위를 구분해요. 에뮬레이션 결과만으로 실기기 호환을 완료했다고 표현하지 않아요.
- 검증은 변경 위험도에 맞춰 실행해요. 문구나 고립된 스타일처럼 영향이 작은 수정마다 전체 검사를 반복하지 않고, 공개 API·동작·빌드·배포에 영향을 주는 핵심 변경은 전체 검사를 실행해요.
- 커밋 전에는 코드·공개 API·폴더 구조·검증 범위를 확인하고 README, `Agent/`, `handbook/`, 관련 `apps/docs/content/`에 동기화할 내용이 있는지 반드시 확인해요. 상세 절차는 [Git 규칙](Agent/branch.md)을 따라요.
- 기존 작업을 보존하고, 수행하지 않은 검증을 통과했다고 적지 않아요.
- 개인 컴퓨터의 도구·홈 설정 문제와 프로젝트 문제를 구분해요. 개인 환경을 위한 우회 코드를 공유 프로젝트에 추가하지 않아요.

## 작업에 맞는 지침을 읽어요

| 작업 | 읽을 문서 |
| --- | --- |
| 코드·설정 변경 | [구조](Agent/architecture.md), [컨벤션](Agent/conventions.md) |
| 컴포넌트·스타일 구현 | [컴포넌트](Agent/components.md) |
| 문서 앱 전체 구조·API·MCP | [문서 앱](Agent/docs.md) |
| 디자이너 문서 전달·컴포넌트 가이드 JSON·사용 예시 | [문서 앱](Agent/docs.md), [변환·검토 절차](handbook/component-guide-json.md), [검증](Agent/testing.md) |
| 원격 MCP 도구·응답 형식·문서 원본 형식 | [원격 MCP 규격](Agent/mcp-spec.md) |
| 하네스·`/eli-...` 명령·로컬 MCP | [하네스](Agent/harness.md) |
| 문서 웹페이지·프론트엔드 | [문서 프론트엔드](Agent/docs-frontend.md), [검증](Agent/testing.md) |
| 독스 페이지 구성·설명·설치·예시·공통 UI | [독스 페이지 작성](Agent/docs-pages.md), [프론트엔드 구조](Agent/docs-frontend.md) |
| 한국어 문서 작성 | [글쓰기](Agent/writing.md) |
| 구현 확인·리뷰 | [검증](Agent/testing.md) |
| 소비자 패키지 매니저·설치 명령 | [패키지 매니저](Agent/package-managers.md) |
| React Native 소스·설치·Glass | [React Native](Agent/native.md), [검증](Agent/testing.md) |
| Tailwind v3·v4 호환·선택형 연동·자동 설정 | [Tailwind 연동](Agent/tailwind.md), [검증](Agent/testing.md) |
| 컴포넌트 선택 설치·배포 JSON·CLI 연동 | [레지스트리](Agent/registry.md), [검증](Agent/testing.md) |
| 공개 API 변경·릴리스 준비 | [버전](Agent/versioning.md), [릴리스 절차](handbook/releasing.md) |
| 브랜치·커밋·PR | [Git 규칙](Agent/branch.md) |

## 지침을 관리해요

상세 규칙은 한 문서를 기준으로 관리하고 다른 문서에서는 링크해요. 구조가 달라지면 README와 관련 지침을 함께 갱신해요. 예정된 기능과 구현된 기능을 구분해요. 지침 작성만으로 CI나 배포가 자동 설정되지는 않아요.

새 컴포넌트를 추가했다는 이유만으로 `Agent/` 문서에 컴포넌트 이름을 나열하지 않아요. 공개 경로의 기준은 `packages/ui/package.json`의 `exports`, 구현 현황은 루트 README와 Storybook이에요. 지침에는 여러 작업에 반복 적용할 규칙과 예외적인 구조만 기록해요.

디자인 전달·공동 검토에는 [디자이너 협업 가이드](handbook/designer-guide.md)를 참고해요. [개선 제안](handbook/improvements.md)은 미확정 작업을 관리하는 문서예요. 제안을 현재 적용 중인 규칙이나 구현된 기능으로 취급하지 않아요.
