<div align="center">

<picture>
  <source media="(max-width: 1280px) and (prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset=".github/assets/readme-hero-mobile-dark.png">
  <source media="(max-width: 1280px) and (prefers-reduced-motion: reduce)" srcset=".github/assets/readme-hero-mobile-light.png">
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset=".github/assets/readme-hero-desktop-dark.png">
  <source media="(prefers-reduced-motion: reduce)" srcset=".github/assets/readme-hero-desktop-light.png">
  <source media="(max-width: 1280px) and (prefers-color-scheme: dark)" srcset=".github/assets/readme-hero-mobile-dark.gif">
  <source media="(max-width: 1280px)" srcset=".github/assets/readme-hero-mobile-light.gif">
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/readme-hero-desktop-dark.gif">
  <img src=".github/assets/readme-hero-desktop-light.gif" alt="디자인의 첫 단추, ELI. 작은 조각 하나가 규칙이 되고, 규칙이 모이면 하나의 화면이 돼요. ELI가 처음부터 맞춰 끼워 둘게요. 디자이너가 없어도, 디자인을 몰라도 괜찮아요. 엘리는 AI 에이전트 안에서 일하는 디자이너예요. 서비스가 무엇인지 듣고, 디자인 방향을 정하고, 화면을 만들 때마다 그 방향을 지켜요. 그래서 AI가 만든 티가 나지 않는, 이 서비스만의 화면이 나와요.">
</picture>

<p align="center">
<a href="https://eli-design.dev">공식 웹사이트</a> · <a href="https://storybook.eli-design.dev">Storybook</a> · <a href="packages/cli/README.md#컴포넌트-사용하기">컴포넌트 사용 예시</a> · <a href="#함께-개발해요">기여 방법</a>
</p>

</div>

## 시작하는 방법은 한 줄이에요

쓰고 있는 AI 에이전트(Claude Code, Codex)에게 이렇게 말해요.

```text
https://github.com/ELI-team/ELI 를 읽고 이 프로젝트에 ELI를 설치해줘
```

나머지는 에이전트가 이 문서의 [설치 안내](#ai-에이전트가-읽는-설치-안내)를 읽고 진행해요. 엘리가 서비스에 대해 두 가지를 물어보면 답하고, 만들어 준 디자인 시스템을 보고 마음에 들 때까지 고쳐 달라고 하면 돼요.

> **npm에서 설치할 수 있어요.** `eli-design`으로 필요한 컴포넌트 소스를 추가하고, 스킬·훅은 별도 명령으로 선택해요. 공식 홍보 전에는 `0.x`로 관리하고 공식 홍보를 시작할 때 `1.0.0`으로 전환해요. 컴포넌트 문서 서버는 `https://eli-design.dev/mcp`에서 제공해요. 어디까지 되는지는 [지금 되는 것](#지금-되는-것)에 적어 뒀어요.

React Native는 소스 설치 후보를 준비 중이에요. 범위와 설치 방법은 [React Native 검수 안내](packages/ui-native/README.md)에서 확인할 수 있어요.

## 왜 AI가 만든 화면은 티가 날까요

AI는 매번 처음부터 다시 정해요. 그래서 가장 흔한 선택을 반복해요. 어디서 본 듯한 보라색 그라데이션, 화면마다 조금씩 다른 간격, 이유 없이 들어간 아이콘, 버튼마다 다른 말투가 그렇게 생겨요.

엘리는 정한 것을 적어 두고, 매번 그것을 읽고 일해요.

| 흔한 문제 | 엘리가 하는 일 |
| --- | --- |
| 화면마다 색과 간격이 달라요 | 디자인 토큰을 먼저 만들고, 모든 화면이 토큰만 쓰게 해요 |
| 어디서 본 듯한 디자인이에요 | 서비스의 기획과 닮고 싶은 제품을 듣고 `DESIGN.md`에 방향을 정해요 |
| 버튼마다 말투가 달라요 | `UX-WRITING.md`에 말투와 용어를 정하고 모든 문구가 따르게 해요 |
| 아이콘이 제각각이고 너무 많아요 | `ICON.md`에 스타일을 정하고, 꼭 필요한 자리에만 만들어요 |
| 버튼과 입력창을 매번 새로 만들어요 | 필요한 컴포넌트 소스를 추가하고 설치된 로컬 경로에서 가져와요 |
| 모바일에서 깨지고 넘쳐요 | CSS 단위, 레이아웃, 접근성 기준을 지키고 스스로 점검해요 |

## 엘리가 합류하면 이렇게 진행돼요

```mermaid
flowchart TB
  subgraph R1["처음 셋업"]
    direction LR
    A(["설치 요청"]) --> B["<b>1 · 물어봐요</b><br/>서비스 기획<br/>닮고 싶은 제품"]
    B --> C["<b>2 · 만들어요</b><br/>디자인 문서 3개<br/>디자인 토큰"]
    C --> D["<b>3 · 보여줘요</b><br/>디자인 시스템<br/>미리보기를 띄워요"]
    D -- "고칠 점이 있으면" --> E["문서부터 고쳐서<br/>다시 보여줘요"]
    E --> D
  end
  subgraph R2["마음에 들면"]
    direction LR
    F{"기존 화면이<br/>있나요?"} -- "있어요" --> G["<b>4 · 옮겨요</b><br/>기존 화면 전체를<br/>새 기준으로"]
    G --> H(["준비 끝<br/>만들 화면을<br/>말해요"])
    F -- "없어요" --> H
  end
  R1 --> R2
```

### 새로 시작하는 프로젝트

엘리가 두 가지만 물어요. 어떤 서비스인지, 그리고 당근이나 토스처럼 닮고 싶은 제품이 무엇인지예요. 답을 바탕으로 디자인 방향, 문구 규칙, 아이콘 스타일을 정하고, 디자인 토큰을 만들어요. 그리고 한 페이지에 모아 내 컴퓨터에서 보여줘요. 보고 고칠 점을 말하면 문서부터 고쳐서 다시 보여줘요.

### 이미 진행 중인 프로젝트

같은 과정을 거친 뒤, 이어서 **기존 화면 전체를 새 기준으로 옮겨요.** 문서만 만들고 옛 화면을 그대로 두면 새 화면과 옛 화면이 따로 놀기 때문이에요.

- 새 브랜치에서 작업해서 언제든 되돌릴 수 있어요.
- 직접 쓴 색과 간격을 토큰으로, 자체 구현을 ELI 컴포넌트로, 문구를 정한 말투로 바꿔요.
- 토큰, 단위, 컴포넌트, 문구, 화면 품질 순서로 나눠 고치고, 한 묶음을 끝낼 때마다 프로젝트의 검사를 실행해요.
- 기능과 로직은 바꾸지 않아요. 화면의 모양과 문구의 표현만 옮겨요.
- 모양이 눈에 띄게 달라지는 변경은 고치기 전에 모아서 물어요.

## 엘리에게 시킬 수 있는 일

명령을 외우지 않아도 돼요. "버튼 색 바꿔줘", "문구 좀 다듬어줘"처럼 말하면 엘리가 정해 둔 기준을 읽고 일해요. 직접 부르고 싶을 때는 아래 명령을 써요.

| 명령 | 하는 일 |
| --- | --- |
| `/eli-setup` | 처음 셋업해요. 묻고, 만들고, 다듬고, 기존 화면을 옮겨요 |
| `/eli-doctor` | 설치와 설정이 올바른지 점검하고 다음에 할 일을 알려줘요 |
| `/eli-design-md` | 서비스 기획과 디자인 방향을 `DESIGN.md`에 정리해요 |
| `/eli-design-system` | 글꼴을 연결하고, 디자인 토큰을 만들고, 디자인 시스템 페이지를 띄워 보여줘요 |
| `/eli-verify` | 기준을 따르지 않는 코드와 깨지기 쉬운 화면을 찾아 고쳐요 |
| `/eli-ux-writing` | 문구 규칙을 정하고 화면의 문구를 다듬어요 |
| `/eli-update` | 쓰는 버전을 확인하고, 새 버전이 있으면 알린 뒤 올려요 |
| `/eli-icon` | 화면의 주인공이 되는 커스텀 아이콘을 같은 톤으로 만들어요 |

엘리가 프로젝트에 만드는 문서는 세 개예요. 모두 프로젝트 루트에 있고 직접 고쳐도 돼요.

| 문서 | 담는 내용 |
| --- | --- |
| `DESIGN.md` | 서비스, 사용자, 닮고 싶은 제품, 디자인 원칙, 글꼴, CSS 단위 기준, 토큰 파일의 위치, 쓰는 버전과 마지막으로 확인한 날짜 |
| `UX-WRITING.md` | 말투, 호칭, 버튼과 오류 문구의 형식, 용어, 표기 |
| `ICON.md` | 커스텀 아이콘을 쓰는 자리, 형태와 색, 지금까지 만든 아이콘 |

## 지금 되는 것

| 기능 | 상태 |
| --- | --- |
| 스킬과 훅 설치 | `eli-design harness`에서 에이전트를 선택해요 |
| `DESIGN.md`, `UX-WRITING.md`, `ICON.md` 만들기 | 돼요 |
| CSS, 접근성, React 코드 기준 지키기 | 돼요 |
| 문구 다듬기, 커스텀 아이콘 만들기 | 돼요 |
| 직접 쓴 색상 값을 고칠 때마다 알려주기 (Claude Code) | 돼요 |
| 버전을 확인한 지 오래되면 알려주기 | 돼요 |
| 새 버전 확인하고 올리기 (`/eli-update`) | 하네스·UI 콘텐츠·설치 도구의 버전을 각각 확인하고 하네스를 `harness --update`로 올려요. 설치된 UI 소스를 새 버전으로 옮기는 명령은 아직 없어요 |
| 필요한 컴포넌트 소스 추가 | `eli-design add`로 하나·여러 개·전체를 선택해요 |
| 컴포넌트 문서와 토큰 조회 (원격 MCP) | `https://eli-design.dev/mcp`에서 컴포넌트·토큰·설치·폰트 가이드를 조회해요. 공통 가이드의 로컬 원본과 공개 제공 범위는 [원격 MCP 규격](Agent/mcp-spec.md#구현-상태)에서 확인해요 |
| 디자인 토큰 만들기, 디자인 시스템 페이지, 코드 점검, 기존 화면 옮기기 | 원격 MCP의 문서·토큰으로 진행해요. 공통 가이드가 없는 단계는 원격 기준 없이 진행했다고 알려줘요. 실제 에이전트에서의 전체 흐름은 아직 확인하지 않았어요 |

준비 중인 단계를 만나면 엘리는 추측해서 진행하지 않고, 할 수 있는 데까지 한 뒤 무엇이 남았는지 알려줘요. 스킬과 훅이 실제 프로젝트에서 처음부터 끝까지 동작하는지는 아직 충분히 확인하지 못했어요.

## AI 에이전트가 읽는 설치 안내

기본 설치는 npm의 `eli-design`을 사용해요. [CLI 사용법](packages/cli/README.md)에 설치 명령과 옵션이 있어요.

1. 사용자의 프로젝트 루트와 요청한 설치 범위를 확인해요. UI와 하네스는 각각 선택해요.
2. UI는 React가 설치된 앱에서 `init` 후 요청한 컴포넌트만 `add`로 추가해요. 전체는 명시적으로 원할 때만 `add --all`을 사용해요.
3. 하네스를 요청했다면 Claude Code·Codex 또는 둘 모두를 선택해 `harness --agent claude|codex|all`을 실행하고 출력된 후속 안내를 따라요. 하네스만 설치할 때 UI init이나 React는 필요하지 않아요.
4. 하네스를 설치했다면 새 세션을 열지 않고 같은 세션에서 `eli-setup` 스킬을 읽어 서비스 기획 질문과 디자인 시스템 만들기까지 이어가요. `--agent claude`는 `.mcp.json`에 문서 서버를 등록해요. 방금 등록한 MCP 도구는 그 세션에 보이지 않으므로 설치 안내의 조회 스크립트로 같은 문서를 읽어요.
5. `status --json`과 실제 파일을 대조하고 설치한 것·건너뛴 단계·확인하지 못한 것을 알려요.

## 컴포넌트 사용하기

아래는 npm `latest`인 CLI 0.6.0과 공개된 UI 콘텐츠 0.3.0의 사용 예시예요. 기존 UI 소스는 자동으로 바뀌지 않아요. 하네스는 `harness --update`로 올려요. [릴리스 기록](handbook/releases/0.5.0.md)과 [변경 내역](CHANGELOG.md)을 확인해요.

엘리 없이 직접 사용할 수도 있어요. 기존 React `^19.3.0` 프로젝트에서 실행해요.

```bash
npx eli-design@latest init
npx eli-design@latest add button
```

기본 설치 경로는 `src` 폴더가 있으면 `src/components/ui`, 없으면 `components/ui`예요. 아래는 `src/App.tsx` 기준 예시이며, 실제 import 경로는 설치 결과를 확인해요.

```tsx
import { Button } from './components/ui/button';

export function SaveButton() {
  return <Button icon={null} onClick={() => console.log('저장했어요')}>저장하기</Button>;
}
```

기본 CSS와 공통 토큰은 컴포넌트에 연결돼 있어 별도 CSS import가 필요 없어요. `className`과 `style`로 일반 CSS·CSS Modules·Tailwind CSS·Emotion·vanilla-extract 스타일을 적용할 수 있어요. [스타일 적용 위치·우선순위와 상태별 예시](packages/ui/README.md#컴포넌트-스타일을-바꿔요)를 확인해요. React는 소비 앱에서 준비해요. 폰트의 현재 공개 상태와 다음 기본 제공 방식은 아래 안내를 확인해요.

기존 `@/* → src/*` 별칭을 쓰는 앱에서는 `@/components/ui/button`으로 가져올 수도 있어요. 원하는 설치 위치는 초기화할 때 `--dir`로 지정해요. [CLI 사용법](packages/cli/README.md)을 참고해요.

### 필요한 컴포넌트 선택하기

```bash
npx eli-design@latest list
npx eli-design@latest add modal select
npx eli-design@latest add --all
```

`list`에서 공개 컴포넌트 ID를 확인해요. `add`는 선택한 컴포넌트와 필요한 토큰·아이콘·하위 컴포넌트만 추가하고 같은 공통 파일은 재사용해요. `--all`은 전체 UI 소스를 추가하며 하네스는 포함하지 않아요.

### 하네스 선택하기

```bash
npx eli-design@latest harness --agent claude
npx eli-design@latest harness --agent codex
```

둘 다 사용하면 `--agent all`을 선택해요. 기존 설정을 보존해 훅을 등록하고 `.eli/harness.json`에 버전과 설치 파일을 기록해요. Codex는 `/hooks`에서 사용자가 훅을 확인·신뢰해야 해요. 실제 에이전트의 스킬 사용과 원격 MCP 동작은 파일 설치 검사와 별도로 확인해요.

CLI 0.2.0은 저장소 이전 뒤로 콘텐츠를 받지 못하고, 하네스만 설치한 프로젝트의 일반 `status` 출력에도 오류가 있어요. 두 문제는 CLI 0.3.1에서 고쳤어요. 지금 npm `latest`는 CLI 0.6.0이에요. 하네스 설치에서 문서 서버까지 등록하고, 설치 기록을 `.eli/` 폴더에 모으고, `harness --update`로 설치한 하네스를 최신으로 옮겨요. `npx eli-design@latest`로 실행해요.

### 다음 설치 릴리스 후보

CLI `0.7.0`·UI 콘텐츠 `0.4.0`을 준비하고 있어요. 아직 npm·GitHub에 게시하지 않았어요. 새 CLI에서는 최초 `add button`이 설정과 소스를 함께 만들고 미리보기·실패 복구도 같은 단위로 처리해요. 기존 설정·수정 파일은 유지해요. 폰트와 조립 부품은 새 UI 콘텐츠에 포함돼요. 현재 공개 CLI 0.6.0의 `init` 필요 여부와 구분해요. [릴리스 준비 기록](handbook/releases/0.7.0.md)을 참고해요.

미게시 UI 후보에서는 Button 문구를 `<Button label="저장하기" />`로 지정해요. 기존 소스를 이전할 때는 태그 사이의 문자열을 `label`로 옮겨요.

### 폰트

현재 공개 UI 콘텐츠 0.3.0은 폰트 파일을 포함하지 않으므로 Pretendard를 앱에서 연결해요. **다음 v2 콘텐츠 후보**는 Pretendard Variable 1.3.9 원본 WOFF2와 OFL 라이선스·CSS 로딩을 함께 제공해요. 아직 게시하지 않았으며 새 CLI·콘텐츠 릴리스 후 적용돼요. 기존에 복사한 소스를 자동으로 바꾸지는 않아요.

새 설치는 기존 `Pretendard Variable`·`Pretendard`를 우선하고 없으면 동봉한 같은 원본을 사용해요. 여러 UI를 추가해도 폰트는 한 번만 복사하고, 폰트 npm 패키지·CDN·별도 CSS import를 요구하지 않아요. CSS 내부 별칭은 기존 웹폰트 등록을 덮어쓰지 않기 위한 구분이며 별도의 글꼴이 아니에요. 기존 파일·전역 진입점·폰트 설정도 변경하지 않아요.

`next/font`로 기존 글꼴이 다른 이름에 등록돼 있다면 앱의 CSS 변수를 연결할 수 있어요. 기존 설정을 제거하거나 ELI가 별칭을 추측할 필요가 없어요.

```css
body {
  --eli-font-family-sans: var(--app-pretendard);
}
```

현재 공개 v1 콘텐츠의 직접 연결 방법은 [Pretendard 공식 안내](https://github.com/orioncactus/pretendard)를 참고해요. 폰트는 [OFL-1.1](https://github.com/orioncactus/pretendard/blob/v1.3.9/LICENSE), UI 코드는 MIT로 구분해요.

### 지원 환경

| 영역 | 기준 |
| --- | --- |
| React | `^19.3.0` |
| 모듈 | ESM과 TypeScript 타입 선언 |
| 프레임워크 | Vite, Next.js App Router 소비 검증 |
| 데스크톱 브라우저 | 최신 안정 Chrome, Edge, Safari, Firefox 지원 목표 |
| 모바일 웹 | Android Chrome, iOS Safari 지원 목표 |
| 패키지 매니저 | npm, pnpm, Yarn Classic, Yarn Modern `node-modules`·PnP, Bun |

브라우저 자동 검사는 실제 Chrome·Edge와 Playwright의 Chromium·Firefox·WebKit에서 실행해요. Android와 iOS 조건은 자동 에뮬레이션하며, 실제 기기의 터치·가상 키보드·보조 기술 확인과 구분해요.

## 저장소에서 개발해요

ELI 자체를 개발할 때는 Vite 프로젝트를 따로 만들지 않아요. 저장소를 내려받으면 Storybook과 개발용 React가 함께 설치돼요.

### 필요한 환경

- Node.js `24.21.0`
- pnpm `12.8.1`

```bash
git clone https://github.com/ELI-team/ELI.git
cd ELI
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

Storybook은 `http://localhost:6006`에서 열려요. Node.js와 pnpm 버전은 `.node-version`과 루트 `package.json`에 고정돼 있어요.

### 자주 사용하는 명령

| 명령 | 하는 일 |
| --- | --- |
| `pnpm dev` | Storybook 개발 서버를 실행해요 |
| `pnpm dev:docs` | 문서·랜딩 페이지 Next.js 개발 서버를 실행해요 |
| `pnpm build:docs` | 문서·랜딩 페이지를 프로덕션 빌드해요 |
| `pnpm build` | ESM·타입·CSS 배포 파일을 만들고 하네스를 패키지에 복사해요 |
| `pnpm typecheck` | TypeScript 타입을 확인해요 |
| `pnpm lint` | 코드 규칙을 확인해요 |
| `pnpm test:harness` | 하네스의 훅 출력과 스킬 형식을 확인해요 |
| `pnpm test:docs` | 공통 문서 데이터·조회·오류 응답과 웹 예시 타입을 확인해요 |
| `pnpm test:docs:mobile` | 프로덕션 독스 전체 경로의 모바일 배치·짧은 가로 화면·주요 열기와 닫기를 확인해요 |
| `pnpm test:packaging` | tarball의 공개 경로·SSR·CSS 연결을 확인해요 |
| `pnpm test:browser` | Chromium에서 상호작용·접근성·계산 스타일을 확인해요 |
| `pnpm test:browsers` | 브라우저 엔진과 모바일 기기 조건을 함께 확인해요 |
| `pnpm test:ui:consumer` | CLI로 받은 전체 UI와 폼·키보드·터치 흐름을 확인해요 |
| `pnpm test:next` | Next.js App Router 소비 환경을 확인해요 |
| `pnpm test:package-managers` | 지원 패키지 매니저의 설치와 소비 빌드를 확인해요 |
| `pnpm size` | 패키지 압축 크기·압축 해제 크기·파일 수를 기록해요 |
| `pnpm size:cli` | 격리된 HTTP 서버에서 CLI 설치 흐름의 콜드·재실행 응답 본문 크기를 측정해요 |
| `pnpm build:tailwind` | UI 토큰에서 선택형 v3 플러그인·v4 테마·자동 설정 도구를 만들어요 |
| `pnpm test:tailwind` | 실제 tarball의 정적 설정 분석·충돌·전환·실패 복구를 확인해요 |
| `pnpm test:tailwind:consumer` | Vite·Next.js의 v3·v4 빌드·SSR·브라우저 스타일을 확인해요 |
| `pnpm test:tailwind:user-flow` | 빈 프로젝트에서 npm·실제 CLI로 설치한 뒤 화면을 조작해요 |
| `pnpm test:tailwind:all-components` | 전체 컴포넌트의 Tailwind 유무에 따른 표시와 핵심 동작을 비교해요 |
| `pnpm test:tailwind:package-managers` | 선택형 패키지의 실제 자동 설치와 PnP를 확인해요 |
| `pnpm build:registry` | 선택 설치용 목록·항목별 JSON을 생성해요 |
| `pnpm build:harness` | UI와 별도의 전체 스킬·훅 JSON을 생성해요 |
| `pnpm build:cli` | UI 콘텐츠를 포함하지 않는 설치 도구를 빌드해요 |
| `pnpm test:cli` | 설치 도구 tarball·선택 다운로드·파일 보호를 확인해요 |
| `pnpm test:cli:consumer` | CLI로 추가한 소스의 타입·Vite·Next.js 소비를 확인해요 |
| `pnpm test:cli:package-managers` | 여섯 패키지 매니저 환경의 CLI 실행·소스 소비·lockfile 보존을 확인해요 |
| `pnpm test:registry` | JSON 규격·의존 파일·선택 설치 소스의 소비 빌드를 검증해요 |
| `pnpm check` | 일상 핵심 검증을 순서대로 실행해요 |

전체 검사 범위와 실행 기준은 [검증 지침](Agent/testing.md)에서 확인해요. `pnpm test:ui:consumer --preview`로 전체 UI와 프로필 폼을 직접 조작할 수 있어요. 실기기 확인 순서는 [실사용 검수](handbook/component-consumer-checklist.md)를 따라요.

### 프로젝트 구조

```text
ELI/
├── Agent/              # 개발·검증·배포 규칙
├── handbook/           # 협업 가이드와 점검 기록
├── apps/docs/          # Foundation·컴포넌트 문서와 원격 MCP의 Next.js 앱
├── apps/storybook/     # 컴포넌트 개발·디자인 확인 앱
├── packages/ui/        # 선택 설치 콘텐츠·내부 빌드의 UI 원본
├── packages/registry/  # 선택 설치 데이터의 생성 정책·JSON 규격
├── packages/cli/       # 선택한 UI 소스를 추가하는 eli-design 실행 도구
├── packages/tailwind/  # 선택형 Tailwind v3·v4 토큰 연동·자동 설정 도구
├── packages/harness/   # 독립 버전의 스킬·훅과 선택 설치 JSON 규격
├── scripts/            # 빌드와 패키지 검사 도구
└── tests/              # 소비 환경·브라우저·성능·하네스 검사
```

사용자는 CLI로 컴포넌트 소스를 추가하고 하네스는 독립 콘텐츠로 선택 설치해요. UI 원본과 내부 workspace는 저장소에서 관리해요. Storybook과 테스트 도구는 배포 패키지에 포함하지 않아요. 엘리의 스킬과 훅은 [하네스 지침](Agent/harness.md), 원격 MCP는 [원격 MCP 규격](Agent/mcp-spec.md), 전체 구조는 [프로젝트 구조 지침](Agent/architecture.md)에서 확인해요.

문서 웹사이트는 [프론트엔드 안내](apps/docs/frontend/README.md)에 따라 ELI 소스를 선택 설치해 공통 UI·Foundation·컴포넌트 상세 페이지 25개를 구현했어요. `pnpm dev:docs`로 로컬 상세 페이지를 확인하고 공통 UI는 Storybook의 `문서 웹사이트` 그룹에서 검수해요. 대표 문서는 공개 사이트에서 확인할 수 있어요. [공개 배포 확인 범위](Agent/architecture.md#저장소와-공개-주소를-구분해요)

디자이너 문서는 원문을 보존하고 코드와 대조한 가이드 JSON으로 관리해요. MCP의 데이터 생성·조회 도구는 구현되어 있으며 승인한 가이드의 내용만 응답에 제공해요. 새 문서의 검토 상태와 검증 범위는 [컴포넌트 가이드·검토 현황](handbook/component-guide-json.md)에서 확인해요. 사용자용 문서 사이트와 하네스의 실제 사용 흐름 검증은 별도로 진행해요.

## 로드맵

다음 기능은 아직 구현되지 않았어요.

- npm 게시 자동화
- 원격 MCP의 버전별 문서 조회
- 문서 사이트의 홈 디자인과 데스크톱 검색
- 버전을 올릴 때 바뀐 API를 찾아 주는 업그레이드 안내

예정된 기능을 현재 사용할 수 있는 기능처럼 안내하지 않아요. 논의 중인 개선안은 [개선 제안](handbook/improvements.md)에서 확인할 수 있어요.

## 함께 개발해요

1. [AGENTS.md](AGENTS.md)에서 작업에 맞는 지침을 확인해요.
2. 최신 `main`에서 목적에 맞는 브랜치를 만들어요.
3. 변경 위험도에 맞는 검증을 실행해요.
4. 한국어 Conventional Commit과 PR 규칙을 따라요.

세부 절차는 [Git 규칙](Agent/branch.md), 컴포넌트 구현은 [컴포넌트 지침](Agent/components.md), 디자인 전달은 [디자이너 협업 가이드](handbook/designer-guide.md)를 참고해요.

미배포 변경은 [CHANGELOG](CHANGELOG.md)의 `Unreleased`에 기록하고 릴리스 준비 때 대상별 구역으로 옮겨요. npm `latest`인 CLI 0.6.0의 고정 파일과 확인 범위는 [변경 내역](CHANGELOG.md)에 있어요. 이전 CLI는 [0.5.0](handbook/releases/0.5.0.md)· [0.2.0](handbook/releases/0.2.0.md)·[0.3.0 후보](handbook/releases/0.3.0.md)·[0.3.1](handbook/releases/0.3.1.md)·[0.4.0](handbook/releases/0.4.0.md)에서 확인해요. UI 콘텐츠 0.3.0과 하네스 0.6.0의 공개 기록은 CHANGELOG와 각 GitHub Release에 있어요. 버전 증가 정책은 [버전 규칙](Agent/versioning.md), 실제 게시·확인·복구 순서는 [릴리스 절차](handbook/releasing.md)에서 관리해요. npm 담당자는 [게시 안내](handbook/npm-publishing.md)에 따라 검증된 파일의 게시와 태그 변경만 맡아요. 일반 PR 병합으로 npm 버전이 자동 갱신되지는 않아요.

## 라이선스

ELI의 코드와 문서는 [MIT 라이선스](LICENSE)예요. 상업적 사용, 수정, 재배포가 모두 가능해요.

ELI의 이름, 로고, 마스코트 캐릭터 "엘리"는 MIT 라이선스의 대상이 아니에요. 사용 기준은 [브랜드 사용 안내](TRADEMARKS.md)에서 확인해요.

## Tailwind 선택형 연동 준비

`@eli-design/tailwind`는 기존 Tailwind v3·v4 앱에 ELI 토큰 클래스와 설정을 자동 연결하는 미게시 후보예요. 기본 eli-design에는 포함되지 않아요. 제공 기능·지원 범위·게시 후 명령은 [선택형 연동 안내](packages/tailwind/README.md)를 참고해요.
