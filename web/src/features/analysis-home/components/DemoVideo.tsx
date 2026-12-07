import { css } from '#/styled-system/css';

import { DEMO_VIDEO_URL } from '../demoVideo';

export function DemoVideo() {
  return (
    <section>
      <h2 className={css({ fontSize: '24px', fontWeight: '700', margin: '48px 0 16px' })}>
        デモ動画
      </h2>
      <div
        className={css({
          width: 'min(100%, 960px)',
          aspectRatio: '16 / 9',
          margin: '0 auto 24px',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(17, 24, 39, 0.1)',
        })}
      >
        <iframe
          src={DEMO_VIDEO_URL}
          title='デモ動画'
          allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
          referrerPolicy='strict-origin-when-cross-origin'
          allowFullScreen
          loading='lazy'
          className={css({ width: '100%', height: '100%', border: '0', display: 'block' })}
        />
      </div>
    </section>
  );
}
