import { css } from '#/styled-system/css';

interface HistoryErrorMessageProps {
  message: string;
}

export function HistoryErrorMessage({ message }: HistoryErrorMessageProps) {
  return (
    <p
      role='alert'
      className={css({
        maxWidth: '480px',
        margin: '16px auto 0',
        padding: '10px 14px',
        fontSize: '14px',
        color: '#b91c1c',
        backgroundColor: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '10px',
      })}
    >
      {message}
    </p>
  );
}
