import { css } from '#/styled-system/css';

interface NoticeToastProps {
  message: string;
}

export function NoticeToast({ message }: NoticeToastProps) {
  return (
    <div
      role='status'
      className={css({
        position: 'fixed',
        top: '20%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 100,
        padding: '14px 28px',
        fontSize: '24px',
        fontWeight: '600',
        color: '#fff',
        backgroundColor: 'rgba(17, 24, 39, 0.85)',
        borderRadius: '12px',
        pointerEvents: 'none',
      })}
    >
      {message}
    </div>
  );
}
