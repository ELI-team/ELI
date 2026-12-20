# ELI React Native

React Native 0.88의 New Architecture에 맞춘 네이티브 소스 후보예요. Expo SDK 58과 bare React Native가 첫 검수 대상이에요. 공개 npm 태그에서의 설치와 실기기 지원은 릴리스 후 검증한 범위에 맞춰 안내해요.

## 로컬 후보 설치

저장소에서 `pnpm build:registry:native`와 `pnpm build:cli`를 실행해요. 앱 안에서 빌드한 CLI를 Node로 실행하고 레지스트리의 절대 경로를 지정해요.

```sh
node /path/to/ELI/packages/cli/dist/cli.mjs list --platform native --registry /path/to/ELI/.artifacts/native-registry
node /path/to/ELI/packages/cli/dist/cli.mjs add button drawer --platform native --registry /path/to/ELI/.artifacts/native-registry
node /path/to/ELI/packages/cli/dist/cli.mjs status --platform native --json
```

앱에 `src`가 있으면 `src/components/ui`, 그 외에는 `components/ui`가 기본 위치예요. 실제 진입 파일은 설치 결과와 `.eli/native.lock.json`에서 확인해요. 선택한 항목을 조립하는 데 필요한 소스와 공통 토큰도 설치돼요.

```tsx
import { Button } from './components/ui/button';

<Button icon={null} onPress={save}>저장</Button>
```

## 설치 항목

| 목적 | 설치 ID |
| --- | --- |
| 탭 탐색 | `navigation-bar`, `navigation-bar-item`, `navigation-bar-glass`, `navigation-bar-glass-item` |
| 드로어 | `drawer`, `navigation-drawer-category`, `navigation-drawer-menu`, `navigation-drawer-item` |
| 플로팅 액션 | `fab`, `fab-menu`, `fab-menu-segment` |
| 폼·선택 | `button`, `icon-button`, `checkbox`, `radio`, `toggle`, `text-field`, `textarea`, `select`, `slider`, `chip`, `segment-control` |
| 콘텐츠 탐색 | `tab`, `menu-item` |
| 피드백·진행 | `modal`, `snackbar`, `alert`, `badge`, `indicator`, `spinner` |
| 구역·설명 | `divider`, `tooltip` |

현재 웹과 같은 32개 설치 ID를 제공해요. Select를 설치하면 MenuItem도 함께 추가돼요. Tooltip은 앱에서 터치·접근성 환경에 맞춰 표시 여부와 위치를 연결해요. 같은 화면의 Tab 전환 역시 앱에서 관리해요.

네이티브의 스타일 재정의에는 `style`을 사용해요. 입력은 `value`와 `onChangeText`로 연결하고, Navigation Bar는 `value`와 `onValueChange`로 선택을 연결해요. CSS 글꼴 파일은 복사하지 않으며 기본 글꼴은 OS가 제공해요. 네이티브 Pretendard 적용과 세부 시각 차이는 검수 항목이에요.

Glass 바는 불투명 표면으로 바로 사용해요. 앱의 실제 배경을 흐리게 하려면 [선택형 Glass 모듈](../native-glass/README.md)을 연결해요. [소비 앱 예시](../../tests/native/consumer/App.tsx)에서 배경·선택·입력·오버레이 연결을 볼 수 있어요.

Glass 바에 문자열 아이콘을 전달하면 ELI의 `foreground-strong` 전경색을 사용해요. SVG나 Text 요소를 아이콘으로 전달할 때는 아이콘의 색과 대비를 앱에서 확인해요. 기본에는 `outlinedIcon`, 선택에는 `filledIcon`으로 채움이 다른 아이콘을 전달해요.

검수 앱은 `SafeAreaProvider`의 inset으로 Glass 바와 FAB를 배치해요. 예시를 복사하려면 앱에 `react-native-safe-area-context`를 연결해요. Expo에서는 `npx expo install react-native-safe-area-context`를 사용해요. [Expo safe area 안내](https://docs.expo.dev/versions/latest/sdk/safe-area-context/)

순수 Expo Go에서 추가 항목과 FAB·Select를 확인하려면 [검수 앱](../../tests/native/consumer/ExpoGoApp.tsx)을 독립 Expo SDK 58 프로젝트의 `App.tsx`로 복사하고 로컬 후보에서 `add --all --platform native`를 실행해요. 프로젝트 루트의 `components/ui` 경로를 사용해요.

검수 결과와 남은 기기별 시험은 [첫 검수 기록](../../handbook/audits/2026-12-06-react-native.md)과 [Expo 지원 범위 확대 검수](../../handbook/audits/2026-12-20-native-component-coverage.md)를 참고해요.
