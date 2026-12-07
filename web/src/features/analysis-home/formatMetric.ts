interface FormatMetricParams {
  value: number | null;
  digits: number;
  unit?: string;
}

/** 指標を小数 digits 桁の文字列にして unit を付ける．値がなければ "-" を返す． */
export function formatMetric({ value, digits, unit = '' }: FormatMetricParams): string {
  return value === null ? '-' : `${value.toFixed(digits)}${unit}`;
}
