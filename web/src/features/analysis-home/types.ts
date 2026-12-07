export interface SensorSample {
  t: number;
  ax: number;
  ay: number;
  az: number;
  gx: number;
  gy: number;
  gz: number;
}

export type SensorStatus = 'idle' | 'connecting' | 'sensing' | 'stopped';

export interface AnalysisSettings {
  hand: string;
  trick: string;
  player: string;
}
