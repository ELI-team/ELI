#import "EliGlassBackdropView.h"
#import <UIKit/UIKit.h>
#import <react/renderer/components/EliNativeGlassSpec/ComponentDescriptors.h>

using namespace facebook::react;

@implementation EliGlassBackdropView

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
  return concreteComponentDescriptorProvider<EliGlassBackdropComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if ((self = [super initWithFrame:frame])) {
    // Fabric은 처음 마운트하기 전에 이 뷰의 생성 Props를 비교해요.
    static const auto defaultProps = std::make_shared<const EliGlassBackdropProps>();
    _props = defaultProps;
    // 배경만 흐리게 하고 위에 그리는 ELI 컨트롤의 가독성은 유지해요.
    self.contentView = [[UIVisualEffectView alloc] initWithEffect:[UIBlurEffect effectWithStyle:UIBlurEffectStyleSystemUltraThinMaterialLight]];
    self.contentView.userInteractionEnabled = NO;
  }
  return self;
}
@end
