import { Button } from '#/components/ui/Button';
import { ButtonLink } from '#/components/ui/ButtonLink';

interface IdleActionsProps {
  hasSensed: boolean;
  onSensingStarted: () => void;
}

export function IdleActions({ hasSensed, onSensingStarted }: IdleActionsProps) {
  return (
    <div>
      <Button variant='primary' onClick={onSensingStarted}>
        {hasSensed ? 'もう一度センシング' : '接続 & センシング開始'}
      </Button>
      <Button>CSVから解析</Button>
      <ButtonLink to='/history'>履歴を見る</ButtonLink>
    </div>
  );
}
