package dev.elidesign.glass;

import android.graphics.Canvas;
import android.graphics.RenderNode;
import android.os.Build;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.views.view.ReactViewGroup;
import java.util.Collections;
import java.util.Set;
import java.util.WeakHashMap;

final class GlassTargetView extends ReactViewGroup {
  private RenderNode content;
  private final Set<GlassBackdropView> backdrops = Collections.newSetFromMap(new WeakHashMap<>());

  GlassTargetView(ThemedReactContext context) { super(context); }

  RenderNode getContent() { return content; }
  void addBackdrop(GlassBackdropView view) { backdrops.add(view); }
  void removeBackdrop(GlassBackdropView view) { backdrops.remove(view); }

  @Override protected void dispatchDraw(Canvas canvas) {
    if (Build.VERSION.SDK_INT < 31 || !canvas.isHardwareAccelerated() || getWidth() == 0 || getHeight() == 0) {
      super.dispatchDraw(canvas);
      return;
    }

    // 자식을 한 번만 기록하고, 같은 RenderNode를 원래 위치와 배경 효과에서 사용해요.
    if (content == null) content = new RenderNode("ELI glass target");
    content.setPosition(0, 0, getWidth(), getHeight());
    Canvas recording = content.beginRecording(getWidth(), getHeight());
    try { super.dispatchDraw(recording); }
    finally { content.endRecording(); }
    canvas.drawRenderNode(content);
    for (GlassBackdropView backdrop : backdrops) backdrop.refresh();
  }

  @Override protected void onDetachedFromWindow() {
    super.onDetachedFromWindow();
    if (Build.VERSION.SDK_INT >= 31 && content != null) content.discardDisplayList();
    content = null;
  }
}
