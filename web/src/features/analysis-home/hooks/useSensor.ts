import { useCallback, useRef, useState } from 'react';

import { INITIAL_AUTO_MODE_STATE, evaluateAutoMode } from '../autoMode';
import type { AutoModeAction, AutoModeState } from '../autoMode';
import type { SimulatedSignal } from '../simulatedSignal';
import { createBluetoothSource } from '../sources/bluetoothSource';
import type { SensorSource } from '../sources/SensorSource';
import { loadRecording } from '../recording';
import { createSimulatedSource } from '../sources/simulatedSource';
import type { SensorSample, SensorStatus } from '../types';

const RESTART_DELAY_MILLISECONDS = 200;
const NOTICE_MILLISECONDS = 500;
const IMPACT_MILLISECONDS = 100;
const RECENT_SAMPLE_LIMIT = 100;

export type DebugMotion = Exclude<SimulatedSignal, 'impact'>;

export interface UseSensorOptions {
  isAutoRestartEnabled: boolean;
  isAutoStopEnabled: boolean;
  isDebugMode: boolean;
  onSensingFinished: (samples: readonly SensorSample[]) => void;
}

export interface UseSensorResult {
  status: SensorStatus;
  notice: string | null;
  errorMessage: string | null;
  sampleCount: number;
  recentSamples: readonly SensorSample[];
  debugMotion: DebugMotion;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  cancel: () => Promise<void>;
  reset: () => void;
  restart: () => Promise<void>;
  loadSamples: (samples: readonly SensorSample[]) => void;
  getSamples: () => readonly SensorSample[];
  changeDebugMotion: (motion: DebugMotion) => void;
  triggerDebugImpact: () => void;
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** センサー（実機または擬似）から加速度・角速度のサンプルを受け取り，自動やり直し・自動終了を行う． */
export function useSensor({
  isAutoRestartEnabled,
  isAutoStopEnabled,
  isDebugMode,
  onSensingFinished,
}: UseSensorOptions): UseSensorResult {
  const [status, setStatus] = useState<SensorStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sampleCount, setSampleCount] = useState(0);
  const [recentSamples, setRecentSamples] = useState<readonly SensorSample[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [debugMotion, setDebugMotion] = useState<DebugMotion>('swinging');

  // 高頻度で届くため，解析用の全サンプルは state にせず ref に溜める
  const samplesRef = useRef<SensorSample[]>([]);
  const autoModeStateRef = useRef<AutoModeState>(INITIAL_AUTO_MODE_STATE);
  const startedAtRef = useRef(0);
  // 停止処理中にも通知が届くため，自動操作の多重実行を防ぐ
  const isAutoActionRunningRef = useRef(false);
  // 通知ハンドラは安定した参照が必要なため，最新の設定と自動操作は ref 経由で参照する
  const optionsRef = useRef({
    isAutoRestartEnabled,
    isAutoStopEnabled,
    isDebugMode,
    onSensingFinished,
  });
  optionsRef.current = { isAutoRestartEnabled, isAutoStopEnabled, isDebugMode, onSensingFinished };
  const runAutoActionRef = useRef<(action: AutoModeAction) => void>(() => {});

  const bluetoothSourceRef = useRef<SensorSource | null>(null);
  const simulatedSourceRef = useRef<SensorSource | null>(null);
  const activeSourceRef = useRef<SensorSource | null>(null);
  const debugMotionRef = useRef<DebugMotion>('swinging');
  const impactUntilRef = useRef(0);

  const handleSamples = useCallback((samples: readonly SensorSample[]) => {
    const accepted: SensorSample[] = [];
    for (const sample of samples) {
      if (isAutoActionRunningRef.current) break;
      const result = evaluateAutoMode({
        sample,
        state: autoModeStateRef.current,
        elapsedSeconds: (performance.now() - startedAtRef.current) / 1000,
        isRestartEnabled: optionsRef.current.isAutoRestartEnabled,
        isStopEnabled: optionsRef.current.isAutoStopEnabled,
      });
      autoModeStateRef.current = result.state;
      if (result.action !== 'none') {
        runAutoActionRef.current(result.action);
        break;
      }
      accepted.push(sample);
    }
    if (accepted.length === 0) return;
    samplesRef.current.push(...accepted);
    setSampleCount(samplesRef.current.length);
    setRecentSamples((current) => [...current, ...accepted].slice(-RECENT_SAMPLE_LIMIT));
  }, []);

  const selectSource = useCallback((): SensorSource => {
    if (optionsRef.current.isDebugMode) {
      simulatedSourceRef.current ??= createSimulatedSource({
        getSignal: () =>
          performance.now() < impactUntilRef.current ? 'impact' : debugMotionRef.current,
        loadRecording,
      });
      return simulatedSourceRef.current;
    }
    bluetoothSourceRef.current ??= createBluetoothSource();
    return bluetoothSourceRef.current;
  }, []);

  const halt = useCallback(async () => {
    await activeSourceRef.current?.stop();
  }, []);

  const start = useCallback(async () => {
    setErrorMessage(null);
    const source = selectSource();
    activeSourceRef.current = source;
    // 接続済みのやり直しでは，画面を接続中の表示に戻さない
    if (!source.isConnected()) setStatus('connecting');
    samplesRef.current = [];
    autoModeStateRef.current = INITIAL_AUTO_MODE_STATE;
    setSampleCount(0);
    setRecentSamples([]);
    try {
      startedAtRef.current = performance.now();
      await source.start(handleSamples);
      setStatus('sensing');
    } catch (error) {
      setStatus('idle');
      // デバイス選択ダイアログを閉じた場合は失敗として扱わない
      if (error instanceof DOMException && error.name === 'NotFoundError') return;
      setErrorMessage(`接続に失敗しました: ${toErrorMessage(error)}`);
    }
  }, [handleSamples, selectSource]);

  const stop = useCallback(async () => {
    await halt();
    setStatus('stopped');
    optionsRef.current.onSensingFinished([...samplesRef.current]);
  }, [halt]);

  const cancel = useCallback(async () => {
    await halt();
    setStatus('idle');
    setSampleCount(0);
    setRecentSamples([]);
  }, [halt]);

  // 停止済みの状態から，最初に開いた画面（待機）へ戻す
  const reset = useCallback(() => {
    setStatus('idle');
    setErrorMessage(null);
    setSampleCount(0);
    setRecentSamples([]);
  }, []);

  const restart = useCallback(async () => {
    await halt();
    await start();
  }, [halt, start]);

  // CSV などセンサー以外から得たサンプルを，センシング終了後と同じ状態にする．履歴保存の対象外とするため，onSensingFinished は呼ばない
  const loadSamples = useCallback((samples: readonly SensorSample[]) => {
    samplesRef.current = [...samples];
    setErrorMessage(null);
    setSampleCount(samples.length);
    setRecentSamples([]);
    setStatus('stopped');
  }, []);

  const getSamples = useCallback(() => [...samplesRef.current], []);

  const changeDebugMotion = useCallback((motion: DebugMotion) => {
    debugMotionRef.current = motion;
    setDebugMotion(motion);
  }, []);

  const triggerDebugImpact = useCallback(() => {
    impactUntilRef.current = performance.now() + IMPACT_MILLISECONDS;
  }, []);

  runAutoActionRef.current = async (action) => {
    isAutoActionRunningRef.current = true;
    try {
      if (action === 'stop') {
        await stop();
        return;
      }
      await halt();
      await new Promise((resolve) => setTimeout(resolve, RESTART_DELAY_MILLISECONDS));
      await start();
      setNotice('やり直し');
      setTimeout(() => setNotice(null), NOTICE_MILLISECONDS);
    } finally {
      isAutoActionRunningRef.current = false;
    }
  };

  return {
    status,
    notice,
    errorMessage,
    sampleCount,
    recentSamples,
    debugMotion,
    start,
    stop,
    cancel,
    reset,
    restart,
    loadSamples,
    getSamples,
    changeDebugMotion,
    triggerDebugImpact,
  };
}
