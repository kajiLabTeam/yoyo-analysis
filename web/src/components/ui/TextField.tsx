import { css } from '#/styled-system/css';

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  maxLength?: number;
  errorMessage?: string;
  onValueChanged: (value: string) => void;
}

export function TextField({
  id,
  label,
  value,
  maxLength,
  errorMessage,
  onValueChanged,
}: TextFieldProps) {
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
      <input
        id={id}
        type='text'
        value={value}
        maxLength={maxLength}
        aria-invalid={errorMessage !== undefined}
        aria-describedby={errorMessage === undefined ? undefined : `${id}Error`}
        onChange={(event) => onValueChanged(event.target.value)}
        className={css({
          width: '100%',
          padding: '10px 12px',
          fontSize: '16px',
          backgroundColor: '#fff',
          border: '1px solid #d1d5db',
          borderRadius: '10px',
          '&[aria-invalid=true]': { borderColor: '#dc2626' },
          '&:focus': {
            outline: 'none',
            borderColor: '#2563eb',
            boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.15)',
          },
        })}
      />
      {errorMessage && (
        <p id={`${id}Error`} className={css({ fontSize: '13px', color: '#dc2626' })}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
