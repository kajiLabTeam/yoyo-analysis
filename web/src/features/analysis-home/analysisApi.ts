import * as v from 'valibot';
import { analysisResultSchema } from './analysisSchema';
import type { AnalysisResult } from './analysisSchema';
import type { AnalysisSettings, SensorSample } from './types';

interface CreateAnalysisRequestBodyParams {
  samples: readonly SensorSample[];
  settings: AnalysisSettings;
}

/** センサーのサンプルと設定から，解析 API のリクエストボディを作る． */
export function createAnalysisRequestBody({ samples, settings }: CreateAnalysisRequestBodyParams) {
  return {
    acc: samples.map(({ t, ax, ay, az }) => ({ t, ax, ay, az })),
    gyro: samples.map(({ t, gx, gy, gz }) => ({ t, gx, gy, gz })),
    hand: settings.hand,
    trick: settings.trick,
    player: settings.player,
    lang: 'ja',
  };
}

async function readErrorMessage(response: Response): Promise<string> {
  const fallback = `解析に失敗しました（HTTP ${response.status}）`;
  const body: unknown = await response.json().catch(() => null);
  if (typeof body !== 'object' || body === null || !('detail' in body)) return fallback;
  return typeof body.detail === 'string' ? `解析に失敗しました: ${body.detail}` : fallback;
}

/** サンプルを解析 API に送り，検証済みの結果を返す．失敗時は利用者に見せられるメッセージの例外を投げる． */
export async function requestAnalysis(
  params: CreateAnalysisRequestBodyParams,
): Promise<AnalysisResult> {
  const response = await fetch('/api/analyses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(createAnalysisRequestBody(params)),
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
  const parsed = v.safeParse(analysisResultSchema, await response.json());
  if (!parsed.success) throw new Error('解析結果の形式が想定と異なります．');
  return parsed.output;
}
