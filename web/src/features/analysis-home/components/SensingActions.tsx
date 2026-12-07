import { Button } from '#/components/ui/Button';

interface SensingActionsProps {
  onSensingStopped: () => void;
  onSensingCancelled: () => void;
  onSensingRestarted: () => void;
}

export function SensingActions({
  onSensingStopped,
  onSensingCancelled,
  onSensingRestarted,
}: SensingActionsProps) {
  return (
    <div>
      <Button variant='primary' onClick={onSensingStopped}>
        センシング終了
      </Button>
      <Button onClick={onSensingRestarted}>やり直す</Button>
      <Button variant='danger' onClick={onSensingCancelled}>
        中止
      </Button>
    </div>
  );
}
