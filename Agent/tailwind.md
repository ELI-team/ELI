# Tailwind 연동

## 기본 설치와 선택형 연동을 분리해요

`eli-design`은 UI 소스 설치 도구예요. `packages/tailwind`의 `@eli-design/tailwind`는 별도 선택 패키지이며 UI·기본 CLI·하네스에 자동으로 포함하지 않아요. 이 패키지는 v3 플러그인, v4 CSS 테마, Node.js 자동 설정 도구를 제공해요. 현재 0.1.0은 미게시 후보예요. 로컬 구현·검사와 npm 게시를 구분해요.

Tailwind를 쓰지 않는 앱에는 추가 패키지·CSS import·설정·reset을 요구하지 않아요. Tailwind 사용자는 기존 utility로 UI를 수정할 수 있고 ELI 토큰 클래스는 선택해서 사용해요. 컴포넌트의 className 적용 대상과 인라인 우선순위는 [컴포넌트 기준](components.md#필요한-곳만-바꿀-수-있어요)을 따라요.

## 레이어와 토큰 원본을 유지해요

UI 컴포넌트·공통 타이포그래피는 네이티브 `components.eli` 레이어를 사용해요. 공통 순서는 `theme, eli-tailwind-base, base, components, utilities`예요. CSS 진입점에서 공통 레이어 파일을 먼저 연결해 로딩 순서에 따른 역전을 막아요. 기존 사용자 레이어 순서와 충돌하면 자동으로 재정렬하지 않아요.

v3는 `@layer components`를 전처리하므로 UI 파일에서 이 구문을 다시 사용하지 않아요. 자동 설정은 v3의 Preflight를 `eli-tailwind-base`에 감싸고 v4는 기존 native base·utilities를 사용해요. 전역 reset을 UI에 추가하지 않아요.

플러그인·테마는 UI의 색상·레이아웃·타이포그래피 CSS에서 생성해요. 토큰값을 별도로 관리하지 않고 `--eli-*`를 참조해요. 클래스는 `bg-eli-background-default`, `text-eli-foreground-strong`, `p-eli-4`, `rounded-eli-2`, `eli-label-large`처럼 구분해요. 기존 color·font·spacing·breakpoint를 교체하지 않아요. 확정되지 않은 dark mode·motion 값도 만들지 않아요.

## 자동 연결을 명시적으로 실행해요

게시 후 진입점은 `npx @eli-design/tailwind@latest setup`과 `status --json`이에요. Node 지원 범위는 기본 CLI와 같아요. 기존 Tailwind가 설치·설정된 React Vite·Next.js App Router 앱과 `.eli` 소스 설치 기록을 확인해요. 호환 UI 범위는 생성한 `compatibility.json`에서 관리하고 오래된 UI 소스를 조용히 수정하지 않아요.

- 실제 설치된 Tailwind 버전을 소비 앱에서 해석해요. npx 캐시나 설치 도구의 transitive dependency를 앱 버전으로 오인하지 않아요. Yarn PnP도 앱의 resolver를 사용해요.
- `setup`은 실행한 패키지 버전을 프로젝트의 개발 의존성으로 고정해요. 프로젝트의 npm·pnpm·Yarn·Bun을 사용하며 Tailwind 자체를 설치·업그레이드하거나 PostCSS 설정을 대체하지 않아요.
- `--cwd`, `--css`, `--config`로 대상 앱과 파일을 지정할 수 있어요. 후보가 여러 개면 추측하지 않아요. 경로·기존 레이어·변경 계획을 확인한 뒤 패키지와 설정을 연결해요.
- 설정 파일을 실행하지 않아요. 정적인 ESM·CommonJS·TypeScript 객체만 분석하고 함수·동적 조합은 `needs-review`로 반환해요. 무관한 설정·사용자 클래스·플러그인은 보존해요.
- `--dry-run`은 패키지·lockfile·설정·기록을 쓰지 않아요. JSON 표준 출력에는 결과만 쓰고 패키지 매니저 출력은 섞지 않아요.
- `.eli/tailwind.json`에 버전·경로·관리 구역과 해시를 기록해요. 반복 실행은 중복 추가하지 않고 사용자 수정과 충돌하면 쓰기 전에 중단해요. `.eli/config.json`·`.eli/lock.json`은 바꾸지 않아요.
- 설정 쓰기 실패는 해당 설정을 복구해요. 먼저 성공한 개발 의존성 설치는 남을 수 있으므로 결과에 명시해요. 전원 장애와 패키지 매니저 전체 상태까지 되돌린다고 약속하지 않아요.

## 업그레이드와 하네스 계약을 구분해요

`status --json`은 읽기 전용으로 `not-configured`, `ready`, `version-changed`, `needs-review`를 알려줘요. `setup --dry-run --json`은 경로·변경 전후·해시를 반환해요. 해석할 수 없는 설정은 오류 코드 `NEEDS_REVIEW`와 후보·필요한 변경을 반환하며 종료 코드는 1이에요. 하네스가 사람이 읽는 메시지를 파싱하게 하지 않아요.

v3에서 v4로 바꾼 뒤 setup을 다시 실행하면 ELI의 v3 연결만 정리하고 v4 테마로 전환해요. 공식 업그레이더가 관리 구역을 통째로 제거한 경우는 다시 연결할 수 있고, 관리 구역이 일부 수정됐다면 확인을 요청해요. 사용자 설정을 강제로 복원하거나 Tailwind 자체 업그레이드를 수행하지 않아요. v4에서 v3로의 자동 되돌리기는 제공하지 않아요.

백그라운드 감지·postinstall·사용자 scripts 자동 추가는 하지 않아요. 하네스는 작업 후 status를 확인하고 필요한 경우 같은 setup을 호출해요. 스킬의 설치 판단·미게시 처리·실행 범위는 [하네스 참고 문서](../packages/harness/skills/eli/references/tailwind.md)에서 관리해요. 사용자 구현 요청에 필요한 설치는 기존 권한 안에서 이어 실행하고, 단순 설명 요청이나 미게시·비호환 상태에는 안내만 해요. 스킬 안내 추가만으로 실제 에이전트 세션 검증이 완료됐다고 하지 않아요.

## 검증하고 릴리스해요

`pnpm test:tailwind`, `pnpm test:tailwind:consumer`, `pnpm test:tailwind:package-managers`로 설정 처리·실제 소스 소비·설치 도구를 구분해 확인해요. 최소·최신 버전과 실제 검사 결과는 패키지 README·검증 보고서에 기록해요. CI 구성만으로 실제 기기 검수를 완료했다고 하지 않아요.

독립 버전으로 관리하고 UI 콘텐츠의 CSS 레이어 변경은 공개 호환성 변경으로 기록해요. 기존 공개 태그와 데이터를 덮어쓰지 않아요. tarball·설정 도구·생성 CSS 크기를 각각 측정하고 기본 CLI의 파일·의존성이 변하지 않았는지 확인해요. 새 파서의 라이선스도 동봉해요. [검증](testing.md#tailwind-연동을-확인해요)과 [릴리스 절차](../handbook/releasing.md)를 함께 따라요.

참고: [SEED Tailwind](https://seed-design.io/react/getting-started/styling/tailwind-css), [Tailwind v3 레이어](https://v3.tailwindcss.com/docs/adding-custom-styles#using-multiple-css-files), [v4 변경점](https://tailwindcss.com/docs/upgrade-guide#adding-custom-utilities), [v4 theme inline](https://tailwindcss.com/docs/theme#referencing-other-variables).
