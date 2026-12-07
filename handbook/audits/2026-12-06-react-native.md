# React Native 첫 검수 · 2026-12-06~07

## 범위

Expo 58.1.1과 bare React Native 0.88.1의 New Architecture 검수 앱에 로컬 CLI로 소스 22개를 설치했어요. 선택형 Glass 모듈은 로컬 tarball로 연결했어요. [검수용 앱](../../tests/native/consumer/App.tsx) · [네이티브 검증 기준](../../Agent/testing.md#react-native-설치와-실기기를-확인해요)

| 검증 | 결과 |
| --- | --- |
| 네이티브 소스·타입·설치 | 6개 통과. 독립 앱 루트, `src` 기본 위치, 공유 파일, 조립 설치, 플랫폼 충돌, 전체 진입점 타입을 확인했어요. |
| 웹 회귀 | 기존 CLI 46개와 `pnpm check`가 통과했어요. |
| Expo iOS·Android | iOS 시뮬레이터 빌드와 Android 디버그 APK 빌드가 통과했어요. iOS 18.4 시뮬레이터에서 첫 화면을 확인했어요. |
| bare iOS·Android | iOS 시뮬레이터 빌드와 Android 디버그 APK 빌드가 통과했어요. iPhone 16 Pro의 iOS 18.4 시뮬레이터에서 설치 소스와 Glass 바가 렌더링되는 것을 확인했어요. |
| Android 11 에뮬레이터 | Expo 첫 화면과 bare 앱의 Glass 대체 표면, 탭·드래그 선택, TextField 입력·지우기, Select 선택, FAB 메뉴 열기와 Modal의 Android 뒤로 가기를 확인했어요. |
| Android 12 에뮬레이터 | bare 앱에서 API 31 RenderEffect 배경의 준비 이벤트와 실제 화면을 확인하고, 블러를 끈 뒤 다시 연결했어요. |
| 공개 설치·실기기 | 후보는 미게시 상태예요. iPhone과 Android 실기기, VoiceOver·TalkBack 검수는 남아 있어요. |

## 설치 용량

Button 목록·상세·공유 JSON은 약 23 KB이며 파일별 gzip 합계는 약 9 KB예요. 전체 네이티브 JSON은 약 101 KB이며 파일별 gzip 합계는 약 42 KB예요. 네이티브 Glass 모듈 tarball은 약 7 KB예요. CLI, React Native, 앱 바이너리는 이 수치에 포함하지 않아요.

## 후속 safe area 검수 · 2026-12-07

검수 앱이 고정 여백 대신 기기의 inset을 사용해 스크롤 영역, Glass 바, FAB를 배치하도록 수정했어요. Android 12 bare 앱에서 세로·가로 화면의 시스템 탐색 영역을 피했고, 회전 뒤에도 탭 선택값이 유지됐어요. 가로 화면에서 Glass의 다른 탭으로 이동하고 FAB 메뉴를 열고 닫았어요. iOS 18.4 bare 앱에서는 세로 화면의 홈 인디케이터와 Glass 바 사이 간격을 확인했어요. iOS 가로 화면과 실기기 조작 검수는 남아 있어요.

## 시각 검토

### Glass 아이콘 대비 · 2026-12-07

Android 12 에뮬레이터와 iOS 18.4 시뮬레이터의 bare React Native 앱에서 같은 Glass 바를 흰색·검은색·[NASA Blue Marble 이미지](https://science.nasa.gov/resource/blue-marble/) 위에 렌더링했어요. 불투명 대체 표면도 포함했어요. 아래 값은 수정 전후 캡처에서 아이콘의 채색 픽셀과 좌우 인접 배경을 읽어 계산한 기본 탭의 최저 대비예요. 캡슐 색은 장식이고, 선택 상태는 채워진 아이콘으로 구분해요. [WCAG 2.2 비텍스트 대비](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

| 배경 | Android 12 | iOS 18.4 |
| --- | --- | --- |
| 밝음 | 2.93 → 20.08 | 2.81 → 19.23 |
| 어두움 | 1.60 → 4.30 | 1.19 → 8.15 |
| 사진 | 1.23 → 5.11 | 1.27 → 8.68 |
| 불투명 대체 표면 | 2.93 → 20.08 | 2.93 → 20.08 |

네이티브 Glass의 기본 아이콘을 `foreground-strong`으로 바꾼 뒤 측정한 모든 기본·선택 아이콘이 3:1 이상이었어요. 선택 아이콘 최저값은 Android 12에서 3.65:1, iOS 18.4에서 6.69:1이었어요. Android의 어두운 배경에서 다른 탭을 눌러 채워진 아이콘과 접근성 선택 상태가 함께 이동하는 것도 확인했어요. 대비 수치는 검수용 문자열 아이콘과 캡처한 배경에 해당해요.

### 남은 시각 검수

네이티브 글꼴은 현재 시스템 기본 글꼴을 사용해요. Pretendard 렌더링, Glass 테두리의 방향성 하이라이트, 굴절 표현, 실제 기기의 배경별 대비를 디자이너와 확인해요. Android에서 별도 시스템 표면으로 그리는 콘텐츠도 확인 대상이에요.
