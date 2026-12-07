import type { AnalysisState } from '../hooks/useAnalysis';
import { AnalysisProgress } from './AnalysisProgress';
import { AnalysisResultView } from './AnalysisResultView';
import { ErrorMessage } from './ErrorMessage';
import { SaveHistoryForm } from './SaveHistoryForm';

interface AnalysisSectionProps {
  state: AnalysisState;
}

export function AnalysisSection({ state }: AnalysisSectionProps) {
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
          <SaveHistoryForm result={state.result} samples={state.samples} />
        </>
      );
  }
}
