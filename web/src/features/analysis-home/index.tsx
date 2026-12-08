import { useState } from 'react';

import { PageContainer } from '#/components/ui/PageContainer';
import { downloadSamplesCsv } from '#/features/sensor-csv';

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
import { useHistorySave } from './hooks/useHistorySave';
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
  const [userName, setUserName] = useState('');
  const [hasTriedStart, setHasTriedStart] = useState(false);
  const analysis = useAnalysis();
  const historySave = useHistorySave();

  async function handleSensingFinish(samples: readonly SensorSample[]) {
    historySave.reset();
    const result = await analysis.analyze({ samples, settings });
    if (result) await historySave.save({ result, samples, userName });
  }

  function handleSensingStart() {
    if (userName.trim() === '') {
      setHasTriedStart(true);
      return;
    }
    analysis.reset();
    historySave.reset();
    return start();
  }

  async function handleCsvSelected(files: readonly File[]) {
    try {
      const samples = await readRecordingFiles(files);
      historySave.reset();
      loadSamples(samples);
      // 表示するだけなので履歴には保存しない
      await analysis.analyze({ samples, settings });
    } catch (error) {
      analysis.fail(error instanceof Error ? error.message : String(error));
    }
  }

  function handleSamplesCsvDownload() {
    downloadSamplesCsv({ samples: getSamples(), baseName: 'sensing' });
  }

  function handleSensingReset() {
    analysis.reset();
    historySave.reset();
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
    getSamples,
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
          userName={userName}
          hasUserNameError={hasTriedStart && userName.trim() === ''}
          onUserNameChanged={setUserName}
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
        isStartInactive={userName.trim() === ''}
        canDownloadSamples={sampleCount >= 2}
        status={status}
        onSensingStarted={handleSensingStart}
        onSensingReset={handleSensingReset}
        onSamplesCsvDownloaded={handleSamplesCsvDownload}
        onCsvSelected={handleCsvSelected}
        onSensingStopped={stop}
        onSensingCancelled={cancel}
        onSensingRestarted={restart}
      />
      <AnalysisSection state={analysis.state} saveState={historySave.state} />
      {!hasSensed && <DemoVideo />}
    </PageContainer>
  );
}
