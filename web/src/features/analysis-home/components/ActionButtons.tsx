import { Button } from '#/components/ui/Button';
import { ButtonLink } from '#/components/ui/ButtonLink';

export function ActionButtons() {
  return (
    <div>
      <Button variant='primary'>接続 & センシング開始</Button>
      <Button>CSVから解析</Button>
      <Button disabled>センシング終了</Button>
      <ButtonLink to='/history'>履歴を見る</ButtonLink>
    </div>
  );
}
