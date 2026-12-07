import type { AnalysisResult } from './analysisSchema';
import type { SensorSample } from './types';

interface CreateHistoryRequestBodyParams {
  result: AnalysisResult;
  samples: readonly SensorSample[];
  userName: string;
}

/** 解析結果と生サンプルから，履歴の登録 API のリクエストボディを作る．サイズを抑えるため，履歴に保存しない `quaternions` は含めない． */
export function createHistoryRequestBody({
  result,
  samples,
  userName,
}: CreateHistoryRequestBodyParams): {
  result: Omit<AnalysisResult, 'quaternions'>;
  samples: readonly SensorSample[];
  user_name: string;
} {
  const { quaternions: _quaternions, ...savedResult } = result;
  return { result: savedResult, samples, user_name: userName.trim() };
}

/** エラー応答の `detail` から，利用者に見せるメッセージを作る． */
async function readErrorMessage(response: Response): Promise<string> {
  const fallback = `保存に失敗しました（HTTP ${response.status}）`;
  const body: unknown = await response.json().catch(() => null);
  if (typeof body !== 'object' || body === null || !('detail' in body)) return fallback;
  return typeof body.detail === 'string' ? `保存に失敗しました: ${body.detail}` : fallback;
}

/** 履歴として保存する．失敗時は利用者に見せられるメッセージの例外を投げる． */
export async function requestHistorySave(params: CreateHistoryRequestBodyParams): Promise<void> {
  const response = await fetch('/api/histories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(createHistoryRequestBody(params)),
  }).catch(() => {
    // Access のログイン画面への転送などで fetch 自体が失敗する場合がある
    throw new Error('保存に失敗しました．管理者としてログインしているか確認してください．');
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
}
