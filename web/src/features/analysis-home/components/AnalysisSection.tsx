import type { AnalysisState } from '../hooks/useAnalysis';
import type { HistorySaveState } from '../hooks/useHistorySave';
import { AnalysisProgress } from './AnalysisProgress';
import { AnalysisResultView } from './AnalysisResultView';
import { ErrorMessage } from './ErrorMessage';
import { SaveHistoryStatus } from './SaveHistoryStatus';

interface AnalysisSectionProps {
  state: AnalysisState;
  saveState: HistorySaveState;
}

export function AnalysisSection({ state, saveState }: AnalysisSectionProps) {
  switch (state.status) {
    case 'idle':
      return null;
    case 'analyzing':
      return <AnalysisProgress />;
    case 'failed':
      return <ErrorMessage message={state.message} />;
    case 'done':
      return (
        <>
          <AnalysisResultView result={state.result} />
          <SaveHistoryStatus state={saveState} />
        </>
      );
  }
}
