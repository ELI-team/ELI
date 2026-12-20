# React Native 소스 설치와 검수

## 웹과 디자인을 공유해요

React Native 원본은 `packages/ui-native`에서 관리해요. 웹과 토큰·시안·variant 이름·플랫폼에 의존하지 않는 상태 계산을 공유해요. 렌더링과 상호작용은 `Pressable`, `TextInput`, `onPress`, `onChangeText` 등 네이티브 API를 사용해요. 내비게이션 컴포넌트는 선택값을 전달하며 실제 화면 이동은 소비 앱이 연결해요.

`pnpm build:registry:native`는 웹 UI의 CSS 토큰 원본과 네이티브 TSX에서 `.artifacts/native-registry`에 설치 데이터를 만들어요. `native-v<콘텐츠 버전>` Release를 사용하며, 웹과 별도로 버전을 고정해요. 항목 ID와 조립 설치 계약은 웹과 같아요. 지원 항목은 실제 네이티브 목록을 기준으로 안내해요.

## 앱 루트를 기준으로 설치해요

플랫폼을 생략하면 웹을 선택해요. 네이티브는 `list --platform native`로 조회하고 `add <id> --platform native`로 추가해요. `status --platform native --json`으로 네이티브 기록의 진입 파일과 상태를 확인해요. 같은 기본 경로 규칙을 적용해 앱에 `src`가 있으면 `src/components/ui`, 그 외에는 `components/ui`에 설치해요. 사용하는 파일에서 로컬 경로로 import해요.

모노레포에서는 대상 앱 안에서 실행하거나 `--cwd`로 앱 루트를 지정해요. 한 앱에서 두 플랫폼을 사용하면 두 번째 플랫폼의 최초 설치에 별도 `--dir`을 지정해요. 설치 폴더와 상하위 폴더가 겹치면 저장 전에 중단해요. 네이티브 설정·기록은 `.eli/native.config.json`과 `.eli/native.lock.json`에 저장해요. 하네스는 대상 앱과 플랫폼을 먼저 확인하고, 로컬 네이티브 타입을 읽어 props와 import를 결정해요.

## 스마트폰 상호작용을 연결해요

웹에서 재사용하는 상태·선택·진행 계산은 네이티브 생성 과정에서 공유해요. 터치 환경에는 hover를 전제하지 않으며 설명 툴팁의 표시 조건과 위치는 소비 앱이 결정해요. 상태를 전달하는 라벨과 진행 표시는 화면 낭독기가 읽을 수 있도록 네이티브 역할과 값을 연결해요.

별도 네이티브 Modal 위에 조작 요소를 다시 표시하는 경우 원래 요소는 닫힐 때까지 배치 기준으로 유지하고 화면과 접근성 탐색에서는 숨겨요. Modal과 기준 요소를 같은 좌표 기준으로 측정해 시스템 바와 safe area가 달라도 표시가 어긋나지 않는지 검증해요.

## Glass 배경을 선택해요

네이티브 Glass 바는 기본적으로 불투명 표면에서 동작해요. 실제 블러는 선택형 Fabric 모듈을 `renderBackdrop`에 연결하고 앱을 다시 빌드해요. 슬롯은 장식용이며 바의 선택 상태와 이벤트는 UI가 관리해요. iOS는 UIKit의 `UIBlurEffect`, Android 12 이상은 앱이 지정한 배경 뷰에 `RenderEffect`를 적용해요. 블러나 배경을 사용할 수 없거나 투명도 감소 환경에서는 불투명 표면을 사용해요. 앱에서 safe area를 적용해요. 연결 예시는 [Glass 모듈 안내](../packages/native-glass/README.md)를 참고해요.

## 검증한 범위를 공개해요

첫 검증 조합은 Expo SDK 58과 bare React Native 0.88의 New Architecture예요. [검증 기준](testing.md#react-native-설치와-실기기를-확인해요)으로 결과를 확인하고, 실제 게시와 기기별 통과 여부를 확인한 범위만 공개해요. 현재 플랫폼 명령은 미게시 후보예요.
