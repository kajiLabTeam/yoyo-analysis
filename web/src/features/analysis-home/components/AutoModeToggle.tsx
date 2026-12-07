import { InfoTooltip } from '#/components/ui/InfoTooltip';
import { css } from '#/styled-system/css';

interface AutoModeToggleProps {
  label: string;
  description: string;
  isChecked: boolean;
  onChecked: (isChecked: boolean) => void;
}

export function AutoModeToggle({ label, description, isChecked, onChecked }: AutoModeToggleProps) {
  return (
    <div className={css({ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '15px' })}>
      <label
        className={css({ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' })}
      >
        <input
          type='checkbox'
          checked={isChecked}
          onChange={(event) => onChecked(event.target.checked)}
        />
        {label}
      </label>
      <InfoTooltip label={label} description={description} />
    </div>
  );
}
