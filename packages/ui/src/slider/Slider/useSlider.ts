import { useState } from 'react';
import { sliderScale } from './sliderScale.js';
import type {
  SliderRangeProps,
  SliderRangeValue,
  SliderStandardProps,
} from './Slider.types.js';

type UseSliderOptions = {
  max: number | undefined;
  min: number | undefined;
  step: number | undefined;
} & (
  | { [K in 'defaultValue' | 'onValueChange' | 'value']-?: SliderStandardProps[K] } & { variant: 'standard' }
  | { [K in 'defaultValue' | 'onValueChange' | 'value']-?: SliderRangeProps[K] } & { variant: 'range' }
);

type SliderValue = number | SliderRangeValue;

/* 네이티브 range와 표시 값에 같은 간격을 적용해 서로 다른 값이 보이지 않게 해요. */
export function useSlider(options: UseSliderOptions) {
  const { min, max, step, normalize, normalizeRange } = sliderScale(options.min, options.max, options.step);
  const defaultStandardValue = normalize(min + (max - min) * 0.6);
  const defaultRangeValue: SliderRangeValue = normalizeRange([
    min + (max - min) * 0.27,
    min + (max - min) * 0.6,
  ]);

  const [internalValue, setInternalValue] = useState<SliderValue>(() =>
    options.variant === 'range'
      ? normalizeRange(options.defaultValue ?? defaultRangeValue)
      : normalize(options.defaultValue ?? defaultStandardValue),
  );
  const resolvedValue = options.value ?? internalValue;
  const standardValue = typeof resolvedValue === 'number'
    ? normalize(resolvedValue) : defaultStandardValue;
  const rangeValue = Array.isArray(resolvedValue)
    ? normalizeRange(resolvedValue as SliderRangeValue) : defaultRangeValue;

  const setStandardValue = (nextValue: number) => {
    if (options.variant !== 'standard') return;
    const next = normalize(nextValue);
    if (options.value === undefined) setInternalValue(next);
    options.onValueChange?.(next);
  };

  /* 두 Handle이 교차하지 않도록 정규화한 값으로 범위를 제한해요. */
  const setRangeValue = (index: 0 | 1, nextValue: number) => {
    if (options.variant !== 'range') return;
    const normalized = normalize(nextValue);
    const next: SliderRangeValue = index === 0
      ? [Math.min(normalized, rangeValue[1]), rangeValue[1]]
      : [rangeValue[0], Math.max(normalized, rangeValue[0])];
    if (options.value === undefined) setInternalValue(next);
    options.onValueChange?.(next);
  };

  return { max, min, step, rangeValue, setRangeValue, setStandardValue, standardValue };
}
