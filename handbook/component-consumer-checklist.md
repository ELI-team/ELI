# 컴포넌트 실사용 검수

Storybook에서는 디자인과 개별 상태를 확인해요. 실사용 검수 화면에서는 CLI로 추가한 로컬 소스를 실제 폼·메뉴·오버레이로 조립해 조작해요.

## 검수 화면을 열어요

저장소의 고정 Node.js·pnpm 환경에서 의존성을 설치한 뒤 실행해요.

```bash
pnpm install --frozen-lockfile
pnpm test:ui:consumer --preview
```

터미널에 표시된 로컬 URL을 브라우저에서 열어요. 상단의 프로필 저장 폼과 아래의 모든 공개 컴포넌트를 직접 조작할 수 있어요. 같은 네트워크의 실기기에서 보려면 아래 명령의 `<검수 앱 경로>`에 터미널에 표시된 검수 앱 경로를 넣고, 실기기에서 개발 컴퓨터의 LAN 주소와 출력된 포트로 접속해요.

```bash
pnpm exec vite preview "<검수 앱 경로>" --host 0.0.0.0
```

신뢰하는 네트워크에서 테스트용 데이터만 사용하고 검수가 끝나면 서버를 종료해요. 공개 버전의 설치 경험도 확인하려면 별도의 React 앱에서 실제 공개 명령으로 필요한 소스를 추가하고 로컬 진입 파일을 import해요. 명령과 지원 환경은 [CLI 사용법](../packages/cli/README.md)을 따라요.

## 실제 사용 순서로 조작해요

| 흐름 | 기대 결과 |
| --- | --- |
| 가입·설정 폼 | 잘못된 이메일과 미동의 상태에서 제출이 막혀요. 정상 값은 한 번만 제출되고 비활성 필드는 빠져요. 지우기와 초기화가 정상 동작해요. |
| 탐색과 선택 | Select는 Enter·Space로 열 때 현재 선택이나 첫 활성 옵션에 포커스하고 방향키·Home·End로 내부를 이동해요. Tab·Shift+Tab으로 값 변경 없이 이탈하고 Escape로 트리거에 복귀해요. Drawer를 접는 도중에는 Tab이 하위 메뉴로 들어가지 않는지 확인해요. 탐색의 선택 표시와 Slider 값도 확인해요. |
| 오버레이 | Modal의 Tab 순환·포커스 복귀·배경 잠금 해제를 확인해요. FAB Menu의 Tab은 메인 버튼에서 활성 액션으로 이동해요. Escape는 메인 버튼으로 돌아가고, 액션은 한 번 실행된 뒤 닫히며 소비 앱이 옮긴 포커스를 유지해요. |
| 실기기 입력 | iOS Safari·Android Chrome에서 텍스트를 입력하고 가상 키보드를 띄워요. 확대·회전·짧은 화면에서도 주요 버튼에 닿을 수 있고 화면 전체가 가로로 넘치지 않아야 해요. |
| 화면 낭독기 | VoiceOver 또는 TalkBack에서 컨트롤의 이름·역할·선택/확장 상태가 읽히고, 오버레이를 닫은 뒤 어디로 돌아가는지 확인해요. |

결과는 확인한 CLI·UI 버전, 브라우저·기기·OS, 재현 순서와 함께 남겨요. 막힌 흐름은 실패, 실제 기기나 장비가 없어서 확인하지 못한 흐름은 미검증으로 적어요.

macOS Safari에서 Tab이 버튼을 건너뛰는 설정이라면 Option+Tab으로 버튼까지 탐색해요. [Safari 키보드 단축키](https://support.apple.com/guide/safari/keyboard-shortcuts-and-gestures-cpsh003/mac)

닫힘 전환은 애니메이션이 끝나기 전과 끝난 뒤를 각각 확인해요. [접근성과 상태 기준](../Agent/components.md#접근성과-상태를-확인해요)과 [macOS Safari 검수 사례](audits/2026-11-component-audit.md#macos-safari-전체-소스-소비-검수)를 참고해요.

## 자동 검사를 실행해요

```bash
pnpm exec playwright install chromium firefox webkit
pnpm test:ui:consumer
```

각 실행은 `.artifacts/component-consumer/` 아래에 새 검수 앱을 만들어요. 브라우저 행렬의 `report.json`에는 레지스트리 해시와 환경별 결과가 남아요. 실패 결과는 브라우저 실행·시나리오 단계로 구분하고 화면을 연 경우 스크린샷도 남겨요. [자동 검사와 릴리스 기준](../Agent/testing.md#실제-배포-전-검증을-완성해요)을 함께 확인해요.
