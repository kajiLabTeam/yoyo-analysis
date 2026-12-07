import { css, cx } from '#/styled-system/css';

export type ButtonVariant = 'default' | 'primary' | 'danger';

const baseStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  margin: '4px',
  padding: '10px 20px',
  fontSize: '15px',
  fontWeight: '600',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderRadius: '10px',
  cursor: 'pointer',
  textDecoration: 'none',
  transition: 'background-color 0.15s, border-color 0.15s',
});

const DISABLED_STYLE = {
  backgroundColor: '#f3f4f6',
  color: '#9ca3af',
  borderColor: '#e5e7eb',
  cursor: 'not-allowed',
} as const;

// Panda CSS は静的解析でスタイルを抽出するため，バリアントごとに css() へリテラルで書く
const defaultStyle = css({
  backgroundColor: '#fff',
  color: '#111827',
  borderColor: '#d1d5db',
  '&:hover': { backgroundColor: '#f9fafb', borderColor: '#9ca3af' },
  '&:disabled': DISABLED_STYLE,
  '&[aria-disabled=true]': DISABLED_STYLE,
  '&[aria-disabled=true]:hover': DISABLED_STYLE,
});

const primaryStyle = css({
  backgroundColor: '#2563eb',
  color: '#fff',
  borderColor: '#2563eb',
  '&:hover': { backgroundColor: '#1d4ed8', borderColor: '#1d4ed8' },
  '&:disabled': DISABLED_STYLE,
  '&[aria-disabled=true]': DISABLED_STYLE,
  '&[aria-disabled=true]:hover': DISABLED_STYLE,
});

const dangerStyle = css({
  backgroundColor: '#fff',
  color: '#dc2626',
  borderColor: '#fecaca',
  '&:hover': { backgroundColor: '#fef2f2' },
  '&:disabled': DISABLED_STYLE,
  '&[aria-disabled=true]': DISABLED_STYLE,
  '&[aria-disabled=true]:hover': DISABLED_STYLE,
});

const VARIANT_CLASS_NAMES = {
  default: defaultStyle,
  primary: primaryStyle,
  danger: dangerStyle,
} as const;

/** ボタンと，ボタンの見た目のリンクで共通のクラス名を返す． */
export function createButtonStyle(variant: ButtonVariant): string {
  return cx(baseStyle, VARIANT_CLASS_NAMES[variant]);
}
