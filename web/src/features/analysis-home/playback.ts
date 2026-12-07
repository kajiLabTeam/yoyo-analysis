import type { SensorSample } from './types';

export interface PlaybackState {
  cursor: number;
  /** 出力するサンプルの時刻．ミリ秒． */
  outputTime: number;
  /** 前回の再生で使い切れなかった時間．ミリ秒． */
  carry: number;
}

export const INITIAL_PLAYBACK_STATE: PlaybackState = { cursor: 0, outputTime: 0, carry: 0 };

interface AdvancePlaybackParams {
  recording: readonly SensorSample[];
  state: PlaybackState;
  elapsedMilliseconds: number;
}

interface AdvancePlaybackResult {
  samples: SensorSample[];
  state: PlaybackState;
}

function getInterval({
  recording,
  cursor,
}: {
  recording: readonly SensorSample[];
  cursor: number;
}): number {
  const current = recording[cursor];
  const previous = recording[cursor - 1];
  // 先頭（周回の継ぎ目も含む）は前のサンプルがないため，先頭の 2 点の間隔で代用する
  if (current === undefined || previous === undefined) {
    return (recording[1]?.t ?? 0) - (recording[0]?.t ?? 0);
  }
  return current.t - previous.t;
}

/** 記録データを，経過時間ぶんだけ進めて出力するサンプルを返す．末尾に着いたら先頭へ戻り，出力の時刻は途切れず増え続ける． */
export function advancePlayback({
  recording,
  state,
  elapsedMilliseconds,
}: AdvancePlaybackParams): AdvancePlaybackResult {
  const samples: SensorSample[] = [];
  let { cursor, outputTime, carry } = state;
  carry += elapsedMilliseconds;
  while (recording.length > 1) {
    const interval = getInterval({ recording, cursor });
    // 間隔が 0 以下だと進まず無限に続くため，ここで打ち切る
    if (interval <= 0 || interval > carry) break;
    const sample = recording[cursor];
    if (sample === undefined) break;
    carry -= interval;
    outputTime += interval;
    samples.push({ ...sample, t: outputTime });
    cursor = (cursor + 1) % recording.length;
  }
  return { samples, state: { cursor, outputTime, carry } };
}
