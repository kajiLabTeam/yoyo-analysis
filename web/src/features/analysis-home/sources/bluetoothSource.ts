import {
  CONTROL_START,
  CONTROL_STOP,
  CONTROL_UUID,
  DATA_UUID,
  DEVICE_NAMES,
  SERVICE_UUID,
  parseSensorText,
} from '../sensorProtocol';
import type { SensorSource } from './SensorSource';

/** Web Bluetooth でセンサーに接続するデータ元を作る． */
export function createBluetoothSource(): SensorSource {
  let device: BluetoothDevice | null = null;
  let control: BluetoothRemoteGATTCharacteristic | null = null;
  let data: BluetoothRemoteGATTCharacteristic | null = null;
  let listener: ((event: Event) => void) | null = null;

  return {
    isConnected: () => device?.gatt?.connected === true,

    async start(onSamples) {
      if (!navigator.bluetooth) {
        throw new Error('このブラウザは Web Bluetooth に対応していません．');
      }
      if (!device?.gatt?.connected) {
        device = await navigator.bluetooth.requestDevice({
          filters: DEVICE_NAMES.map((name) => ({ name })),
          optionalServices: [SERVICE_UUID],
        });
      }
      const server = await device.gatt?.connect();
      const service = await server?.getPrimaryService(SERVICE_UUID);
      const nextControl = await service?.getCharacteristic(CONTROL_UUID);
      const nextData = await service?.getCharacteristic(DATA_UUID);
      if (!nextControl || !nextData) throw new Error('センサーの特性を取得できませんでした．');
      control = nextControl;
      data = nextData;

      const decoder = new TextDecoder();
      let text = '';
      listener = (event) => {
        const { value } = event.target as BluetoothRemoteGATTCharacteristic;
        if (!value) return;
        const parsed = parseSensorText(text + decoder.decode(value, { stream: true }));
        text = parsed.rest;
        if (parsed.samples.length > 0) onSamples(parsed.samples);
      };
      await control.writeValue(CONTROL_START);
      await data.startNotifications();
      data.addEventListener('characteristicvaluechanged', listener);
    },

    async stop() {
      if (data && listener) data.removeEventListener('characteristicvaluechanged', listener);
      listener = null;
      try {
        await control?.writeValue(CONTROL_STOP);
        await data?.stopNotifications();
      } catch (error) {
        console.error('センシングの停止に失敗しました', error);
      }
    },
  };
}
