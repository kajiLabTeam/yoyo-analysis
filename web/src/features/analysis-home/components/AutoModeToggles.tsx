import { css } from '#/styled-system/css';

import { AutoModeToggle } from './AutoModeToggle';

interface AutoModeTogglesProps {
  isAutoRestartEnabled: boolean;
  isAutoStopEnabled: boolean;
  onAutoRestartChanged: (isEnabled: boolean) => void;
  onAutoStopChanged: (isEnabled: boolean) => void;
}

export function AutoModeToggles({
  isAutoRestartEnabled,
  isAutoStopEnabled,
  onAutoRestartChanged,
  onAutoStopChanged,
}: AutoModeTogglesProps) {
  return (
    <div
      className={css({
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        paddingTop: '20px',
        borderTop: '1px solid #f3f4f6',
        textAlign: 'left',
      })}
    >
      <AutoModeToggle
        label='自動やり直し'
        isChecked={isAutoRestartEnabled}
        onChecked={onAutoRestartChanged}
        description='センシング中に強い衝撃（投げ損ねなど）を検出すると，計測データを破棄して最初から計測をやり直します．'
      />
      <AutoModeToggle
        label='自動終了 & 解析開始'
        isChecked={isAutoStopEnabled}
        onChecked={onAutoStopChanged}
        description='センシング開始から 5 秒以上経ち，手の動きが 3 秒間止まると，「センシング終了」を自動で押して解析を始めます．'
      />
    </div>
  );
}
