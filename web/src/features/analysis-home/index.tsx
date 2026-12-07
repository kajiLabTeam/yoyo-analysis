import { useState } from 'react';

import { PageContainer } from '#/components/ui/PageContainer';

import { ActionButtons } from './components/ActionButtons';
import { AnalysisSection } from './components/AnalysisSection';
import { AppTitle } from './components/AppTitle';
import { DebugPanel } from './components/DebugPanel';
import { DemoVideo } from './components/DemoVideo';
import { ErrorMessage } from './components/ErrorMessage';
import { NoticeToast } from './components/NoticeToast';
import { SensingCharts } from './components/SensingCharts';
import { SensingStatus } from './components/SensingStatus';
import { SettingsForm } from './components/SettingsForm';
import { useAnalysis } from './hooks/useAnalysis';
import { useSensor } from './hooks/useSensor';
import { readRecordingFiles } from './recording';
import type { AnalysisSettings, SensorSample } from './types';

const INITIAL_SETTINGS: AnalysisSettings = {
  hand: 'right',
  trick: 'inside_loop',
  player: 'okada',
};

export function AnalysisHome() {
  const [isAutoRestartEnabled, setIsAutoRestartEnabled] = useState(true);
  const [isAutoStopEnabled, setIsAutoStopEnabled] = useState(true);
  const [isDebugMode, setIsDebugMode] = useState(false);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const analysis = useAnalysis();

  function handleSensingFinish(samples: readonly SensorSample[]) {
    analysis.analyze({ samples, settings });
  }

  function handleSensingStart() {
    analysis.reset();
    return start();
  }

  async function handleCsvSelected(files: readonly File[]) {
    try {
      const samples = await readRecordingFiles(files);
      loadSamples(samples);
    } catch (error) {
      analysis.fail(error instanceof Error ? error.message : String(error));
    }
  }

  function handleSensingReset() {
    analysis.reset();
    resetSensor();
  }

  const {
    status,
    notice,
    errorMessage,
    sampleCount,
    recentSamples,
    debugMotion,
    start,
    stop,
    cancel,
    reset: resetSensor,
    restart,
    loadSamples,
    changeDebugMotion,
    triggerDebugImpact,
  } = useSensor({
    isAutoRestartEnabled,
    isAutoStopEnabled,
    isDebugMode,
    onSensingFinished: handleSensingFinish,
  });
  const isSensing = status === 'sensing';
  const hasSensed = isSensing || status === 'stopped';

  return (
    <PageContainer>
      {notice && <NoticeToast message={notice} />}
      <AppTitle />
      {!hasSensed && (
        <SettingsForm
          settings={settings}
          onSettingsChanged={setSettings}
          isAutoRestartEnabled={isAutoRestartEnabled}
          isAutoStopEnabled={isAutoStopEnabled}
          onAutoRestartChanged={setIsAutoRestartEnabled}
          onAutoStopChanged={setIsAutoStopEnabled}
          isDebugMode={isDebugMode}
          onDebugModeChanged={setIsDebugMode}
        />
      )}
      {hasSensed && <SensingStatus isSensing={isSensing} sampleCount={sampleCount} />}
      {isSensing && <SensingCharts samples={recentSamples} />}
      {hasSensed && isDebugMode && (
        <DebugPanel
          motion={debugMotion}
          isSensing={isSensing}
          onMotionChanged={changeDebugMotion}
          onImpactTriggered={triggerDebugImpact}
        />
      )}
      {errorMessage && <ErrorMessage message={errorMessage} />}
      <ActionButtons
        status={status}
        onSensingStarted={handleSensingStart}
        onSensingReset={handleSensingReset}
        onCsvSelected={handleCsvSelected}
        onSensingStopped={stop}
        onSensingCancelled={cancel}
        onSensingRestarted={restart}
      />
      <AnalysisSection state={analysis.state} />
      {!hasSensed && <DemoVideo />}
    </PageContainer>
  );
}
