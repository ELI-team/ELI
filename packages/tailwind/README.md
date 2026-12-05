# @eli-design/tailwind

ELI의 색상·간격·폰트 토큰을 Tailwind v3·v4 클래스로 사용하고, 기존 프로젝트에 자동 연결해요.

**0.1.0은 준비 중인 미게시 후보예요.** 아래 명령은 npm 게시 후 사용할 수 있어요. 일반 ELI 소스 설치에는 이 패키지가 필요하지 않아요.

## 자동 연결

먼저 `eli-design`으로 필요한 UI를 추가하고, Tailwind가 이미 동작하는 React Vite·Next.js App Router 앱에서 실행해요.

```bash
npx @eli-design/tailwind@latest setup
```

앱의 실제 Tailwind 버전을 감지해 v3 플러그인 또는 v4 테마를 연결해요. 이 패키지만 프로젝트의 개발 의존성으로 고정 설치하며 기존 Tailwind·색상·폰트·플러그인·breakpoint는 바꾸지 않아요.

모노레포나 CSS가 여러 개인 프로젝트는 위치를 지정해요.

```bash
npx @eli-design/tailwind@latest setup --cwd apps/web --css src/app/globals.css
```

v3 설정이 여러 개면 `--config tailwind.config.ts`도 지정해요. 동적으로 만든 설정은 실행하지 않고 확인할 변경을 알려줘요.

미리보기와 상태 조회는 파일을 변경하지 않아요.

```bash
npx @eli-design/tailwind@latest setup --dry-run --json
npx @eli-design/tailwind@latest status --json
```

## 클래스 사용

사용자의 기존 Tailwind 클래스도 그대로 사용할 수 있어요. ELI 토큰은 `eli-`가 들어간 이름으로 구분해요.

```tsx
<Button className="w-full rounded-xl bg-violet-600 hover:enabled:bg-violet-700">
  저장
</Button>

<div className="bg-eli-background-default text-eli-foreground-strong p-eli-4 rounded-eli-2 eli-label-large">
  ELI 토큰 사용
</div>
```

- 색상: `bg-eli-blue-500`, `text-eli-foreground-brand`, `border-eli-border-divider`
- 투명도: `bg-eli-blue-500/50`
- 간격·크기: `p-eli-4`, `gap-eli-2`, `w-eli-8`
- 반경·폰트: `rounded-eli-2`, `font-eli-sans`, `font-eli-semibold`
- 타이포그래피: `eli-heading-h1`, `eli-body-medium`, `eli-label-large`

className이 적용되는 요소는 컴포넌트마다 달라요. Button의 내부 텍스트는 별도 타이포그래피를 사용하므로 루트의 `text-xl`만으로 바뀌지 않아요. `backgroundColor`·`width`·`height`나 인라인 스타일을 함께 지정하면 일반 클래스보다 우선할 수 있어요.

## v3에서 v4로 바꾼 경우

Tailwind 자체 업그레이드를 마친 뒤 같은 setup을 다시 실행해요. 이전 ELI 플러그인 연결을 정리하고 v4 테마를 연결해요. 백그라운드에서 자동으로 변경하지 않아요.

`.eli/tailwind.json`은 ELI가 추가한 구역과 버전을 기록해요. 해당 구역을 직접 수정해 충돌하면 자동으로 덮어쓰지 않아요. 사용자 설정의 다른 부분은 수정할 수 있어요. 설정 적용에 실패하면 해당 변경은 복구하지만 먼저 설치한 개발 의존성은 남을 수 있어요.

## 지원 환경

- Node.js 24.21.0 이상의 24.x 또는 26 이상
- Tailwind v3.4.19 이상인 v3 계열, v4 계열
- UI 소스 콘텐츠 0.4.x 후보의 네이티브 레이어·토큰
- npm·pnpm·Yarn Classic·Yarn Modern(node-modules/PnP)·Bun

초기 검사 대상은 v3.4.19·v4.0.17·v4.3.5예요. 자동 검사 범위와 실제 모바일 기기·Safari 검수는 구분해요. Tailwind가 지원하는 브라우저보다 오래된 브라우저까지 지원한다고 안내하지 않아요.

플러그인·테마를 직접 연결할 때의 진입점은 `@eli-design/tailwind/v3`와 `@eli-design/tailwind/v4.css`예요. 자동 설정 사용자는 별도 import를 작성하지 않아도 돼요.
