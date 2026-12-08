package dev.elidesign.glass;

import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.views.view.ReactViewGroup;
import com.facebook.react.views.view.ReactViewManager;

final class GlassTargetManager extends ReactViewManager {
  @Override public String getName() { return "EliGlassTarget"; }

  @Override public ReactViewGroup createViewInstance(ThemedReactContext context) {
    return new GlassTargetView(context);
  }
}
