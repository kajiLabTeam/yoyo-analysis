import { css } from '#/styled-system/css';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  id: string;
  label: string;
  options: readonly SelectOption[];
  value: string;
  onValueChanged: (value: string) => void;
}

export function SelectField({ id, label, options, value, onValueChanged }: SelectFieldProps) {
  return (
    <div
      className={css({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: '6px',
        textAlign: 'left',
      })}
    >
      <label
        htmlFor={id}
        className={css({ fontSize: '14px', fontWeight: '600', color: '#374151' })}
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onValueChanged(event.target.value)}
        className={css({
          width: '100%',
          padding: '10px 12px',
          fontSize: '16px',
          backgroundColor: '#fff',
          border: '1px solid #d1d5db',
          borderRadius: '10px',
          cursor: 'pointer',
          '&:focus': {
            outline: 'none',
            borderColor: '#2563eb',
            boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.15)',
          },
        })}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
