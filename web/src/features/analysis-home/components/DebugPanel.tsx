import { Button } from '#/components/ui/Button';
import { css } from '#/styled-system/css';

import type { DebugMotion } from '../hooks/useSensor';

interface DebugPanelProps {
  motion: DebugMotion;
  isSensing: boolean;
  onMotionChanged: (motion: DebugMotion) => void;
  onImpactTriggered: () => void;
}

export function DebugPanel({
  motion,
  isSensing,
  onMotionChanged,
  onImpactTriggered,
}: DebugPanelProps) {
  return (
    <section
      className={css({
        maxWidth: '480px',
        margin: '0 auto 24px',
        padding: '16px',
        backgroundColor: '#fffbeb',
        border: '1px dashed #f59e0b',
        borderRadius: '16px',
      })}
    >
      <h2 className={css({ fontSize: '14px', fontWeight: '700', color: '#b45309' })}>
        デバッグ操作（擬似センサー）
      </h2>
      <p className={css({ fontSize: '13px', color: '#6b7280', marginBottom: '8px' })}>
        現在の動き: {motion === 'still' ? '静止' : '記録データを再生中'}
      </p>
      <Button disabled={!isSensing || motion === 'still'} onClick={() => onMotionChanged('still')}>
        静止
      </Button>
      <Button
        disabled={!isSensing || motion === 'swinging'}
        onClick={() => onMotionChanged('swinging')}
      >
        再生
      </Button>
      <Button variant='danger' disabled={!isSensing} onClick={onImpactTriggered}>
        衝撃
      </Button>
    </section>
  );
}
