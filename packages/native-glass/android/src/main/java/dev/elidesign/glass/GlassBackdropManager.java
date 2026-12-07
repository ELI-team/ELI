package dev.elidesign.glass;

import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.ViewManagerDelegate;
import com.facebook.react.viewmanagers.EliGlassBackdropManagerDelegate;
import com.facebook.react.viewmanagers.EliGlassBackdropManagerInterface;
import java.util.Collections;
import java.util.Map;

final class GlassBackdropManager extends SimpleViewManager<GlassBackdropView>
    implements EliGlassBackdropManagerInterface<GlassBackdropView> {
  private final ViewManagerDelegate<GlassBackdropView> delegate = new EliGlassBackdropManagerDelegate<>(this);

  @Override protected ViewManagerDelegate<GlassBackdropView> getDelegate() { return delegate; }
  @Override public String getName() { return "EliGlassBackdrop"; }
  @Override protected GlassBackdropView createViewInstance(ThemedReactContext context) { return new GlassBackdropView(context); }
  @Override public void setTargetTag(GlassBackdropView view, int tag) { view.setTargetTag(tag); }
  @Override public void setRadius(GlassBackdropView view, float radius) { view.setRadius(radius); }
  @Override public Map<String, Object> getExportedCustomDirectEventTypeConstants() {
    return Collections.singletonMap("topReadyChange", Collections.singletonMap("registrationName", "onReadyChange"));
  }
}
