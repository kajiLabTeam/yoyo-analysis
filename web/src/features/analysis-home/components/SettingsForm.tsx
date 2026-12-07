import { SelectField } from '#/components/ui/SelectField';
import { css } from '#/styled-system/css';

import { HAND_OPTIONS, PLAYER_OPTIONS, TRICK_OPTIONS } from '../options';
import { AutoModeToggles } from './AutoModeToggles';
import { DebugModeToggle } from './DebugModeToggle';

interface SettingsFormProps {
  isAutoRestartEnabled: boolean;
  isAutoStopEnabled: boolean;
  onAutoRestartChanged: (isEnabled: boolean) => void;
  onAutoStopChanged: (isEnabled: boolean) => void;
  isDebugMode: boolean;
  onDebugModeChanged: (isDebugMode: boolean) => void;
}

export function SettingsForm({
  isAutoRestartEnabled,
  isAutoStopEnabled,
  onAutoRestartChanged,
  onAutoStopChanged,
  isDebugMode,
  onDebugModeChanged,
}: SettingsFormProps) {
  return (
    <div
      className={css({
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        maxWidth: '480px',
        margin: '0 auto 32px',
        padding: '28px',
        border: '1px solid #e5e7eb',
        borderRadius: '16px',
        boxShadow: '0 1px 3px rgba(17, 24, 39, 0.06)',
      })}
    >
      <SelectField id='handSelect' label='使用する手' options={HAND_OPTIONS} />
      <SelectField id='trickSelect' label='技能評価するトリック' options={TRICK_OPTIONS} />
      <SelectField id='playerSelect' label='比較する競技プレイヤー' options={PLAYER_OPTIONS} />
      <AutoModeToggles
        isAutoRestartEnabled={isAutoRestartEnabled}
        isAutoStopEnabled={isAutoStopEnabled}
        onAutoRestartChanged={onAutoRestartChanged}
        onAutoStopChanged={onAutoStopChanged}
      />
      <DebugModeToggle isDebugMode={isDebugMode} onDebugModeChanged={onDebugModeChanged} />
    </div>
  );
}
