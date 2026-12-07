import { css } from '#/styled-system/css';

export function AppTitle() {
  return (
    <h1
      className={css({
        fontSize: '34px',
        fontWeight: '800',
        lineHeight: '1.3',
        letterSpacing: '-0.02em',
        margin: '32px 0 40px',
      })}
    >
      ルーピング・アーチ系トリック
      <br />
      技能評価システム
    </h1>
  );
}
