import { css } from '#/styled-system/css';

interface CommentListProps {
  title: string;
  items: readonly string[];
}

export function CommentList({ title, items }: CommentListProps) {
  return (
    <div className={css({ marginTop: '12px' })}>
      <div className={css({ fontSize: '14px', fontWeight: '700', color: '#2563eb' })}>{title}</div>
      <ul
        className={css({
          display: 'inline-block',
          textAlign: 'left',
          fontSize: '15px',
          lineHeight: '1.7',
        })}
      >
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
