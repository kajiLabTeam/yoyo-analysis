import { css } from '#/styled-system/css';

interface ErrorMessageProps {
  message: string;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <p
      role='alert'
      className={css({
        maxWidth: '480px',
        margin: '0 auto 16px',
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
