# eli-design

필요한 ELI React 컴포넌트만 프로젝트에 추가해요. 컴포넌트와 함께 필요한 토큰·아이콘도 가져오고, 추가한 코드는 직접 수정할 수 있어요.

[웹사이트](https://eli-design.dev) · [Storybook](https://storybook.eli-design.dev) · [GitHub](https://github.com/ELI-team/ELI)

## 시작하기

기존 React 프로젝트의 루트에서 실행해요. CLI를 전역으로 설치할 필요는 없어요.

```bash
npx eli-design@latest add button
```

이 안내의 자동 초기화는 CLI **0.7.0 이상** 기준이에요. 설정이 없으면 `add`가 초기 설정과 선택 소스를 함께 만들어요. 이전 CLI 0.6.0은 먼저 `init`이 필요해요. 실제 사용 중인 CLI 버전은 `--version`으로 확인해요.

- Node.js: 24.21.0 이상의 24.x 또는 26 이상
- UI를 추가할 프로젝트: React `^19.3.0` 설치 필요
- npm·pnpm·Yarn·Bun 프로젝트에서 사용할 수 있어요.

## 컴포넌트 사용하기

기본 경로는 `src` 폴더가 있으면 `src/components/ui`, 없으면 `components/ui`예요. 설치가 끝나면 출력되는 파일 경로에서 import해요.

아래는 UI 콘텐츠 0.4.0 후보를 설치한 `src/App.tsx`에서 Button을 사용하는 예시예요. 공개 UI 콘텐츠 0.3.0에서는 `<Button>저장하기</Button>`처럼 문구를 태그 사이에 넣어요.

```tsx
import { Button } from './components/ui/button';

export default function App() {
  return <Button label="저장하기" onClick={() => console.log('저장하기')} />;
}
```

기본 CSS와 토큰은 함께 연결돼 있어 별도로 import하지 않아도 돼요. 폰트가 없는 v1 콘텐츠는 Pretendard를 앱에서 직접 연결해요. UI 0.4.0의 v2 콘텐츠에는 Pretendard Variable 원본·라이선스·CSS 로딩이 포함되고 기존 Pretendard를 우선 사용해요. 기존 설정이나 package.json을 자동 변경하지 않으며, 실제 설치한 콘텐츠 버전과 font 폴더를 확인해요.

기존 `@/* → src/*` 별칭이 설정된 앱에서는 `@/components/ui/button`으로 가져올 수도 있어요. CLI가 별칭이나 TypeScript·빌드 설정을 추가·변경하지 않아요.

## 원하는 스타일로 바꾸기

크기·형태는 기본 props로 고르고, 다른 스타일이 필요하면 `className`이나 설치한 소스를 수정해요. ELI 토큰을 반드시 사용할 필요는 없어요. 아래는 Tailwind CSS가 설정된 앱에서 기본 크기에 너비를 추가한 예시예요.

```tsx
<Button label="버튼" size="medium" className="w-full" />
```

클래스의 적용 위치는 컴포넌트마다 달라요. Button은 버튼 자체, TextField는 바깥 래퍼에 적용돼요. 인라인 스타일과 전용 색상·크기 props는 일반 클래스보다 우선할 수 있어요. 색상을 바꾼 뒤에는 Hover·Pressed·Disabled와 키보드 포커스도 확인해요. [적용 위치·우선순위와 상태별 스타일 예시](https://github.com/ELI-team/ELI/blob/main/packages/ui/README.md#컴포넌트-스타일을-바꿔요)를 참고해요.

## 다른 컴포넌트 추가하기

사용할 수 있는 컴포넌트를 확인해요.

```bash
npx eli-design@latest list
```

하나씩 또는 여러 개를 함께 추가할 수 있어요. 필요한 하위 컴포넌트와 공통 파일도 함께 추가해요.

```bash
npx eli-design@latest add select
npx eli-design@latest add modal select
```

UI 0.4.0 콘텐츠에서 `add fab`는 FAB 메뉴 구성을, `add drawer`는 Drawer의 Category·Menu·Item을 함께 설치해요. 기존 고정 버전의 설치 범위를 바꾸지는 않아요.

전체 컴포넌트가 필요할 때만 `--all`을 사용해요. 하네스는 포함하지 않아요.

```bash
npx eli-design@latest add --all
```

## 설치 위치 바꾸기

원하는 위치가 있다면 최초 추가 또는 명시적인 초기화에서 지정해요. 이미 설정된 프로젝트에서는 기존 설치 위치·콘텐츠 버전을 유지해요.

```bash
npx eli-design@latest add button --dir src/shared/ui
# 소스를 추가하기 전에 위치만 정하려면
npx eli-design@latest init --dir src/shared/ui
```

기존 설정과 소스를 자동으로 이동하지 않아요. `.eli/config.json`, `.eli/lock.json`과 추가한 소스를 Git에 함께 저장해요.

## 설치 상태 확인하기

설치한 컴포넌트와 파일의 수정·누락 여부를 확인해요. 같은 파일은 재사용하고 사용자가 수정한 파일은 덮어쓰지 않아요.

```bash
npx eli-design@latest status
```

UI·하네스별 버전과 파일 상태를 한글로 보여줘요. 직접 수정했거나 누락된 파일은 경로와 함께 표시하고 다음 확인 방법을 안내해요. 직접 수정은 오류가 아니며, `status`는 파일·설정·설치 기록을 바꾸거나 네트워크로 최신 버전을 조회하지 않아요.

자동 초기화도 같은 트랜잭션으로 처리해요. 잘못된 항목·의존성·충돌이나 쓰기 오류가 있으면 새 설정과 파일을 남기지 않아요. `--dry-run`은 설정도 생성하지 않아요. 손상된 설정·기록은 덮어쓰지 않고 복구를 안내해요.

자동화에서는 `status --json`으로 파일별 `unchanged`·`modified`·`missing` 상태를 읽어요. 상태 조회에 성공하면 수정·누락 파일이 있어도 종료 코드 `0`이며, 복구가 완료됐다는 뜻은 아니에요.

파일을 추가하기 전에 변경 내용을 미리 볼 수도 있어요.

```bash
npx eli-design@latest add modal --dry-run
```

`@latest`는 실행 도구의 최신 버전을 사용한다는 뜻이에요. 이미 추가한 컴포넌트 소스를 자동으로 업데이트하지는 않아요.

## React Native 소스 설치 후보

`list --platform native`, `add button --platform native`, `status --platform native --json`은 로컬 개발 CLI와 네이티브 레지스트리에서 검증하는 명령이에요. 플랫폼을 생략하면 웹 레지스트리를 사용해요. 앱 루트와 기본 폴더를 그대로 쓰며 한 앱에서 양쪽을 쓰면 두 번째 플랫폼의 최초 설치에 별도 `--dir`을 지정해요. 지원하는 props와 로컬 검수 방법은 [네이티브 UI 안내](../ui-native/README.md)를 확인해요.

## AI 에이전트용 하네스 설치하기

Claude Code·Codex에서 사용할 스킬과 훅은 따로 선택해요. 하네스만 설치할 때는 React나 UI 초기 설정이 필요하지 않아요.

```bash
# Claude Code
npx eli-design@latest harness --agent claude

# Codex
npx eli-design@latest harness --agent codex

# 둘 다 사용하기
npx eli-design@latest harness --agent all
```

기존 에이전트 설정을 보존하며 훅을 추가해요. 설치 후 표시되는 안내에 따라 스킬을 다시 불러오고, Codex는 `/hooks`에서 훅을 확인·신뢰해요. `--agent claude`는 프로젝트의 `.mcp.json`에 문서 서버 `eli-docs`를 등록해요. 이미 있는 항목과 다른 서버는 바꾸지 않아요. 등록한 MCP 도구는 다음 세션부터 보이고, 설치한 세션에서는 안내된 조회 스크립트로 같은 문서를 읽어요. Codex는 안내된 `codex mcp add` 명령으로 등록해요.

설치 기록은 `.eli/harness.json`에 저장해요. `status --json`으로 수정·누락을 확인할 수 있어요.

설치한 하네스를 새 버전으로 옮길 때는 `--update`를 써요.

```bash
npx eli-design@latest harness --update --dry-run   # 지금 버전과 최신 버전, 바뀔 파일 미리 보기
npx eli-design@latest harness --update
```

설치 당시와 같은 파일만 새 내용으로 바꾸고 이미 설치한 에이전트를 모두 함께 옮겨요. 직접 수정한 스킬·훅이 하나라도 있으면 아무것도 바꾸지 않고 그 파일을 알려줘요. 수정을 버릴 파일은 지운 뒤 다시 실행해요. 강제로 덮어쓰는 옵션은 없어요.

## 자동화에서 사용하기

`--json`을 붙이면 결과를 JSON으로 받아요. 성공은 종료 코드 `0`과 `ok: true`, 실패는 종료 코드 `1`과 `ok: false`로 구분해요.

```bash
npx eli-design@latest add button --dry-run --json
npx eli-design@latest status --json
```

다른 폴더에서 실행하려면 명령 뒤에 `--cwd <프로젝트 경로>`를 붙여요.

최초 `add --json`의 `initialization`은 함께 만들 설정의 경로와 내용을 알려줘요. 미리보기에서는 예정 내용이며 파일은 쓰지 않아요. 기존 설정으로 추가할 때는 이 필드가 없어요. 기존 `files`는 계속 UI 파일만 나열하고 `record`는 설치 기록 경로예요. `--registry`·`--content-version`·`--dir`은 최초 추가에서만 지정할 수 있어요.
