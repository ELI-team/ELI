# ELI React Native Glass 효과

React Native Glass 바의 배경에 연결하는 선택형 네이티브 모듈이에요. 변경 후보에서만 제공해요.

- Expo 앱은 이 모듈을 포함하는 개발 빌드로 다시 빌드해요. bare 앱은 iOS Pods를 갱신하고 앱을 다시 빌드해요.
- iOS는 UIKit이 뒤쪽 콘텐츠를 흐리게 해요. Android API 31 이상은 `GlassTarget`으로 실제 콘텐츠를 감싸고 해당 View의 태그를 배경에 전달해요. 바와 콘텐츠는 형제로 배치해요.
- 링크한 네이티브 모듈을 `NavigationBarGlass`의 `renderBackdrop`에 연결해요. 효과를 사용할 수 없으면 바가 불투명 표면을 유지해요.

## 연결하기

아래 예시는 대상 View의 레이아웃이 정해졌을 때 네이티브 태그를 얻어요. Glass 바는 Android에서 배경을 다시 그릴 때 자기 자신을 포함하지 않도록 대상의 형제로 두고 화면 하단 위치와 safe area는 앱에서 지정해요.

```tsx
const target = useRef<ComponentRef<typeof GlassTarget>>(null);
const [targetTag, setTargetTag] = useState<number | null>(null);

return (
  <View style={{ flex: 1 }}>
    <GlassTarget
      ref={target}
      style={{ flex: 1 }}
      onLayout={() => setTargetTag(findNodeHandle(target.current) ?? null)}
    >
      {content}
    </GlassTarget>
    <NavigationBarGlass
      items={items}
      style={{ position: 'absolute', bottom: bottomInset, left: 0, right: 0 }}
      renderBackdrop={(onAvailabilityChange) => (
        <GlassBackdrop targetTag={targetTag} onAvailabilityChange={onAvailabilityChange} />
      )}
    />
  </View>
);
```

iOS에서는 대상 태그를 참조하지 않아요. Android의 별도 시스템 표면으로 그리는 영상·지도·WebView는 대상의 일반 View 렌더링과 결과가 다를 수 있어요. 지원 여부가 확인되지 않은 콘텐츠에는 불투명 표면을 사용해요. [검수 앱](../../tests/native/consumer/App.tsx)에서 필요한 import와 연결 전체를 확인할 수 있어요.
