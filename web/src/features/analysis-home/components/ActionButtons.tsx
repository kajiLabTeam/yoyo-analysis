import { Button } from '#/components/ui/Button';

import type { SensorStatus } from '../types';
import { IdleActions } from './IdleActions';
import { SensingActions } from './SensingActions';

interface ActionButtonsProps {
  isStartInactive: boolean;
  canDownloadSamples: boolean;
  status: SensorStatus;
  onSensingStarted: () => void;
  onSensingReset: () => void;
  onSamplesCsvDownloaded: () => void;
  onCsvSelected: (files: readonly File[]) => void;
  onSensingStopped: () => void;
  onSensingCancelled: () => void;
  onSensingRestarted: () => void;
}

export function ActionButtons({
  isStartInactive,
  canDownloadSamples,
  status,
  onSensingStarted,
  onSensingReset,
  onSamplesCsvDownloaded,
  onCsvSelected,
  onSensingStopped,
  onSensingCancelled,
  onSensingRestarted,
}: ActionButtonsProps) {
  switch (status) {
    case 'connecting':
      return <Button disabled>接続中…</Button>;
    case 'sensing':
      return (
        <SensingActions
          onSensingStopped={onSensingStopped}
          onSensingCancelled={onSensingCancelled}
          onSensingRestarted={onSensingRestarted}
        />
      );
    case 'idle':
    case 'stopped':
      return (
        <IdleActions
          isStartInactive={isStartInactive}
          hasSensed={status === 'stopped'}
          canDownloadSamples={canDownloadSamples}
          onSensingStarted={onSensingStarted}
          onSensingReset={onSensingReset}
          onSamplesCsvDownloaded={onSamplesCsvDownloaded}
          onCsvSelected={onCsvSelected}
        />
      );
  }
}
