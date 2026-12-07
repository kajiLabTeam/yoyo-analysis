import { useCallback, useRef, useState } from 'react';

import {
  CONTROL_START,
  CONTROL_STOP,
  CONTROL_UUID,
  DATA_UUID,
  DEVICE_NAMES,
  SERVICE_UUID,
  parseSensorText,
} from '../sensorProtocol';
import type { SensorSample, SensorStatus } from '../types';

export interface UseSensorResult {
  status: SensorStatus;
  errorMessage: string | null;
  sampleCount: number;
  latestSample: SensorSample | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  cancel: () => Promise<void>;
  restart: () => Promise<void>;
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Web Bluetooth でセンサーに接続し，通知で届く加速度・角速度のサンプルを受け取る． */
export function useSensor(): UseSensorResult {
  const [status, setStatus] = useState<SensorStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sampleCount, setSampleCount] = useState(0);
  const [latestSample, setLatestSample] = useState<SensorSample | null>(null);

  const deviceRef = useRef<BluetoothDevice | null>(null);
  const controlRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null);
  const dataRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null);
  // 高頻度で届くため，解析用の全サンプルは state にせず ref に溜める
  const samplesRef = useRef<SensorSample[]>([]);
  const textRef = useRef('');
  const decoderRef = useRef(new TextDecoder());

  const handleNotification = useCallback((event: Event) => {
    const { value } = event.target as BluetoothRemoteGATTCharacteristic;
    if (!value) return;
    const chunk = decoderRef.current.decode(value, { stream: true });
    const { samples, rest } = parseSensorText(textRef.current + chunk);
    textRef.current = rest;
    if (samples.length === 0) return;
    samplesRef.current.push(...samples);
    setSampleCount(samplesRef.current.length);
    setLatestSample(samples[samples.length - 1] ?? null);
  }, []);

  const halt = useCallback(async () => {
    const control = controlRef.current;
    const data = dataRef.current;
    try {
      await control?.writeValue(CONTROL_STOP);
      await data?.stopNotifications();
    } catch (error) {
      console.error('センシングの停止に失敗しました', error);
    }
    data?.removeEventListener('characteristicvaluechanged', handleNotification);
  }, [handleNotification]);

  const start = useCallback(async () => {
    if (!navigator.bluetooth) {
      setErrorMessage('このブラウザは Web Bluetooth に対応していません．');
      return;
    }
    setErrorMessage(null);
    setStatus('connecting');
    samplesRef.current = [];
    textRef.current = '';
    setSampleCount(0);
    setLatestSample(null);
    try {
      if (!deviceRef.current?.gatt?.connected) {
        deviceRef.current = await navigator.bluetooth.requestDevice({
          filters: DEVICE_NAMES.map((name) => ({ name })),
          optionalServices: [SERVICE_UUID],
        });
      }
      const server = await deviceRef.current.gatt?.connect();
      const service = await server?.getPrimaryService(SERVICE_UUID);
      const control = await service?.getCharacteristic(CONTROL_UUID);
      const data = await service?.getCharacteristic(DATA_UUID);
      if (!control || !data) throw new Error('センサーの特性を取得できませんでした．');
      controlRef.current = control;
      dataRef.current = data;
      await control.writeValue(CONTROL_START);
      await data.startNotifications();
      data.addEventListener('characteristicvaluechanged', handleNotification);
      setStatus('sensing');
    } catch (error) {
      setStatus('idle');
      // デバイス選択ダイアログを閉じた場合は失敗として扱わない
      if (error instanceof DOMException && error.name === 'NotFoundError') return;
      setErrorMessage(`接続に失敗しました: ${toErrorMessage(error)}`);
    }
  }, [handleNotification]);

  const stop = useCallback(async () => {
    await halt();
    setStatus('stopped');
  }, [halt]);

  const cancel = useCallback(async () => {
    await halt();
    setStatus('idle');
    setSampleCount(0);
    setLatestSample(null);
  }, [halt]);

  const restart = useCallback(async () => {
    await halt();
    await start();
  }, [halt, start]);

  return { status, errorMessage, sampleCount, latestSample, start, stop, cancel, restart };
}
