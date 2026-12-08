package dev.elidesign.glass;

import android.graphics.Canvas;
import android.graphics.RenderEffect;
import android.graphics.RenderNode;
import android.graphics.Shader;
import android.os.Build;
import android.view.View;
import android.view.ViewParent;
import android.view.ViewTreeObserver;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.UIManagerHelper;
import com.facebook.react.uimanager.events.Event;
import com.facebook.react.uimanager.events.EventDispatcher;

final class GlassBackdropView extends View {
  private final ThemedReactContext context;
  private final ViewTreeObserver.OnPreDrawListener targetListener = () -> { connectTarget(); return true; };
  private final int[] origin = new int[2];
  private final int[] targetOrigin = new int[2];
  private int targetTag;
  private float radius = 2.4f;
  private boolean ready;
  private GlassTargetView target;
  private RenderNode backdrop;

  GlassBackdropView(ThemedReactContext context) {
    super(context);
    this.context = context;
    setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
  }

  void setTargetTag(int tag) {
    targetTag = tag;
    if (isAttachedToWindow()) connectTarget();
  }

  void setRadius(float radius) {
    this.radius = radius;
    if (Build.VERSION.SDK_INT >= 31 && backdrop != null) setRenderRadius();
    invalidate();
  }

  @Override protected void onAttachedToWindow() {
    super.onAttachedToWindow();
    if (Build.VERSION.SDK_INT >= 31) {
      backdrop = new RenderNode("ELI glass backdrop");
      setRenderRadius();
      getViewTreeObserver().addOnPreDrawListener(targetListener);
    }
  }

  @Override protected void onDetachedFromWindow() {
    if (getViewTreeObserver().isAlive()) getViewTreeObserver().removeOnPreDrawListener(targetListener);
    if (target != null) target.removeBackdrop(this);
    target = null;
    if (Build.VERSION.SDK_INT >= 31 && backdrop != null) backdrop.discardDisplayList();
    backdrop = null;
    super.onDetachedFromWindow();
  }

  private void connectTarget() {
    View candidate = targetTag > 0 ? getRootView().findViewById(targetTag) : null;
    // 배경과 바가 서로를 그리는 순환 참조를 막아요.
    for (ViewParent parent = getParent(); parent != null; parent = parent.getParent()) {
      if (parent == candidate) { candidate = null; break; }
    }
    GlassTargetView next = candidate instanceof GlassTargetView ? (GlassTargetView) candidate : null;
    if (target != next) {
      if (target != null) target.removeBackdrop(this);
      target = next;
      if (target != null) target.addBackdrop(this);
      invalidate();
    }
    refreshAvailability();
  }

  void refresh() {
    boolean wasReady = ready;
    refreshAvailability();
    if (wasReady != ready) invalidate();
  }

  private void refreshAvailability() {
    boolean available = Build.VERSION.SDK_INT >= 31 && isHardwareAccelerated() && target != null
        && target.getContent() != null && target.getContent().hasDisplayList();
    if (ready == available) return;
    ready = available;
    EventDispatcher dispatcher = UIManagerHelper.getEventDispatcherForReactTag(context, getId());
    if (dispatcher != null) dispatcher.dispatchEvent(new ReadyEvent(UIManagerHelper.getSurfaceId(context), getId(), available));
  }

  private void setRenderRadius() {
    float px = Math.max(0.1f, radius * getResources().getDisplayMetrics().density);
    backdrop.setRenderEffect(RenderEffect.createBlurEffect(px, px, Shader.TileMode.CLAMP));
  }

  @Override protected void onDraw(Canvas canvas) {
    super.onDraw(canvas);
    if (Build.VERSION.SDK_INT < 31 || !canvas.isHardwareAccelerated() || !ready || backdrop == null || target == null) return;
    getLocationInWindow(origin);
    target.getLocationInWindow(targetOrigin);
    int width = getWidth();
    int height = getHeight();
    if (width == 0 || height == 0) return;
    backdrop.setPosition(0, 0, width, height);
    Canvas recording = backdrop.beginRecording(width, height);
    try {
      recording.translate(targetOrigin[0] - origin[0], targetOrigin[1] - origin[1]);
      recording.drawRenderNode(target.getContent());
    } finally { backdrop.endRecording(); }
    canvas.drawRenderNode(backdrop);
  }

  private static final class ReadyEvent extends Event<ReadyEvent> {
    private final boolean ready;

    ReadyEvent(int surfaceId, int viewTag, boolean ready) {
      super(surfaceId, viewTag);
      this.ready = ready;
    }
    @Override public String getEventName() { return "topReadyChange"; }
    @Override public boolean canCoalesce() { return false; }
    @Override protected WritableMap getEventData() {
      WritableMap event = Arguments.createMap();
      event.putBoolean("ready", ready);
      return event;
    }
  }
}
