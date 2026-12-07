/** 웹과 네이티브에서 슬라이더의 범위와 눈금을 같은 방식으로 계산해요. */
export function sliderScale(minimum?: number, maximum?: number, increment?: number) {
  const lower = typeof minimum === 'number' && Number.isFinite(minimum) ? minimum : 0;
  const upper = typeof maximum === 'number' && Number.isFinite(maximum) ? maximum : 100;
  const min = Math.min(lower, upper);
  const max = Math.max(lower, upper);
  const step = increment !== undefined && Number.isFinite(increment) && increment > 0
    ? increment : 1;

  const normalize = (value: number) => {
    const clamped = Math.min(Math.max(Number.isFinite(value) ? value : min, min), max);
    const tickLimit = (max - min) / step;
    // 소수 간격 계산 오차로 마지막 유효 눈금이 빠지지 않도록 허용 오차를 적용해요.
    const maxTicks = Math.floor(tickLimit + Number.EPSILON * Math.max(1, tickLimit) * 4);
    const tick = (clamped - min) / step;
    const tolerance = Number.EPSILON * Math.max(1, tick) * 4;
    const ticks = Math.min(Math.round(tick + tolerance), maxTicks);
    return Math.min(max, Math.max(min, Number((min + ticks * step).toPrecision(15))));
  };
  const normalizeRange = (range: readonly [number, number]): readonly [number, number] => {
    const first = normalize(range[0]);
    const second = normalize(range[1]);
    return [Math.min(first, second), Math.max(first, second)];
  };
  return { min, max, step, normalize, normalizeRange };
}
