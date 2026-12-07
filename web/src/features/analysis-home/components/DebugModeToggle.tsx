import { InfoTooltip } from '#/components/ui/InfoTooltip';
import { css } from '#/styled-system/css';

interface DebugModeToggleProps {
  isDebugMode: boolean;
  onDebugModeChanged: (isDebugMode: boolean) => void;
}

export function DebugModeToggle({ isDebugMode, onDebugModeChanged }: DebugModeToggleProps) {
  return (
    <div className={css({ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '15px' })}>
      <label
        className={css({ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' })}
      >
        <input
          type='checkbox'
          checked={isDebugMode}
          onChange={(event) => onDebugModeChanged(event.target.checked)}
        />
        デバッグモード
      </label>
      <InfoTooltip
        label='デバッグモード'
        description='センサーに接続せず，記録済みのデータ（CSV）を再生してセンシングを試せます．計測中に「静止」「衝撃」を送り，自動やり直し・自動終了を確認できます．'
      />
    </div>
  );
}
