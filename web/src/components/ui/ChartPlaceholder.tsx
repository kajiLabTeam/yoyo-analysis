import { css } from '#/styled-system/css';

interface ChartPlaceholderProps {
  height: string;
}

export function ChartPlaceholder({ height }: ChartPlaceholderProps) {
  return (
    <div
      className={css({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        maxWidth: '900px',
        margin: '16px auto 32px',
        color: '#9ca3af',
        fontSize: '15px',
        backgroundColor: '#f9fafb',
        border: '1px dashed #d1d5db',
        borderRadius: '16px',
      })}
      style={{ height }}
    >
      グラフ（未実装）
    </div>
  );
}
