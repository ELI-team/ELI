---
title: Tailwind CSS 연동
description: 기존 Tailwind 클래스로 ELI를 수정하고 선택형 토큰 연동을 자동 연결해요.
---

# Tailwind CSS 연동

ELI는 일반 CSS로 동작하고 Tailwind를 필수로 요구하지 않아요. 기존 Tailwind 앱에서는 className으로 스타일을 바꿔요. 내부 입력창·대화상자처럼 별도 요소가 있는 컴포넌트는 className 적용 대상을 먼저 확인해요. 인라인 스타일과 전용 크기·색상 props의 우선순위도 유지돼요.

## 선택형 연동은 준비 중이에요

`@eli-design/tailwind` 0.1.0은 미게시 후보예요. UI 0.4.x 후보와 함께 검사하며 공개 UI 0.3.0이나 이전 소스를 자동 이전하지 않아요. 다음 명령은 게시 후 사용할 수 있어요.

```bash
npx @eli-design/tailwind@latest setup
```

이미 Tailwind가 설정된 React Vite·Next.js App Router 앱에서 실제 설치 버전을 감지해 v3 플러그인·v4 테마와 레이어를 자동 연결해요. 기존 Tailwind를 업그레이드하거나 프로젝트의 색상·폰트·breakpoint를 교체하지 않아요. 선택 패키지는 개발 의존성이며 기본 eli-design에 자동 포함되지 않아요.

```tsx
<Button label="저장" className="w-full bg-violet-600 hover:enabled:bg-violet-700" />
<div className="bg-eli-background-default text-eli-foreground-strong p-eli-4 rounded-eli-2 eli-label-large">ELI 토큰</div>
```

## 설치 상태를 확인해요

setup의 `--cwd`, `--css`, `--config`로 경로를 지정할 수 있어요. `--dry-run --json`은 변경 없이 계획을 반환해요. status --json은 설치된 Tailwind·연결 기록과 파일 상태를 알려줘요.

하네스는 Tailwind 앱에서 연동이 필요한지 먼저 판단해요. 게시·호환 상태를 확인한 뒤 설명 요청에는 설치 방법을 안내하고, 구현에 필요한 설치까지 요청받았다면 setup 미리보기를 확인하고 이어 실행해요. 이미 연결된 패키지는 로컬 status로 확인하고 불필요하게 다시 설치하지 않아요. 미게시·비호환·사용자 설정 충돌을 강제로 해결하거나 백그라운드 훅으로 설치하지 않아요.

v3에서 v4로 전환할 때 ELI가 관리한 구역만 바꾸며 사용자 수정과 충돌하면 needs-review로 반환해요. Tailwind 자체 업그레이드는 공식 도구와 앱 담당자 범위예요. 실제 에이전트 세션에서의 실행 확인과 스킬 안내 제공은 구분해요.

설정 파일을 실행하거나 동적인 코드를 추측하지 않아요. 후보가 여러 개이거나 충돌하면 필요한 경로·변경을 확인한 뒤 적용해요. 기본 props·설치 소스·프로젝트 규칙에 맞는 변경을 먼저 검토하고, 클래스 사용 자체를 위반으로 판단하지 않아요.
