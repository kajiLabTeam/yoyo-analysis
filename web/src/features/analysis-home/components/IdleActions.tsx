import { CsvFileButton } from './CsvFileButton';
import { Button } from '#/components/ui/Button';
import { ButtonLink } from '#/components/ui/ButtonLink';

interface IdleActionsProps {
  isStartInactive: boolean;
  hasSensed: boolean;
  onSensingStarted: () => void;
  onSensingReset: () => void;
  onCsvSelected: (files: readonly File[]) => void;
}

export function IdleActions({
  isStartInactive,
  hasSensed,
  onSensingStarted,
  onSensingReset,
  onCsvSelected,
}: IdleActionsProps) {
  const isStartBlocked = !hasSensed && isStartInactive;

  return (
    <div>
      <Button
        variant='primary'
        isInactive={isStartBlocked}
        tooltip={isStartBlocked ? 'ユーザ名を入力してください' : undefined}
        onClick={hasSensed ? onSensingReset : onSensingStarted}
      >
        {hasSensed ? 'もう一度センシング' : '接続 & センシング開始'}
      </Button>
      <CsvFileButton onCsvSelected={onCsvSelected} />
      <ButtonLink to='/history'>履歴を見る</ButtonLink>
    </div>
  );
}
