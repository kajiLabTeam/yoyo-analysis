import * as v from 'valibot';

import { historyPageSchema } from './historySchema';
import type { HistoryPage } from './types';

interface FetchHistoryPageParams {
  cursor: string | null;
}

const PAGE_SIZE = 20;

/** エラー応答の `detail` から，利用者に見せるメッセージを作る． */
async function readErrorMessage({
  response,
  action,
}: {
  response: Response;
  action: string;
}): Promise<string> {
  const fallback = `${action}に失敗しました（HTTP ${response.status}）`;
  const body: unknown = await response.json().catch(() => null);
  if (typeof body !== 'object' || body === null || !('detail' in body)) return fallback;
  return typeof body.detail === 'string' ? `${action}に失敗しました: ${body.detail}` : fallback;
}

async function requestApi({
  input,
  init,
  action,
}: {
  input: string;
  init?: RequestInit;
  action: string;
}) {
  const response = await fetch(input, init).catch(() => {
    // Access のログイン画面への転送などで fetch 自体が失敗する場合がある
    throw new Error(`${action}に失敗しました．管理者としてログインしているか確認してください．`);
  });
  if (!response.ok) throw new Error(await readErrorMessage({ response, action }));
  return response;
}

/** 履歴の一覧を新しい順に取得する．失敗時は利用者に見せられるメッセージの例外を投げる． */
export async function fetchHistoryPage({ cursor }: FetchHistoryPageParams): Promise<HistoryPage> {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (cursor) query.set('cursor', cursor);
  const response = await requestApi({ input: `/api/histories?${query}`, action: '履歴の取得' });
  const parsed = v.safeParse(historyPageSchema, await response.json());
  if (!parsed.success) throw new Error('履歴の形式が想定と異なります．');
  return parsed.output;
}

/** 履歴を削除する．動画があれば一緒に削除される． */
export async function requestHistoryDelete(historyId: string): Promise<void> {
  await requestApi({
    input: `/api/histories/${encodeURIComponent(historyId)}`,
    init: { method: 'DELETE' },
    action: '履歴の削除',
  });
}

/** 履歴に動画を追加し，保存された `Content-Type` を返す． */
export async function requestVideoUpload({
  historyId,
  file,
}: {
  historyId: string;
  file: File;
}): Promise<string> {
  const response = await requestApi({
    input: createVideoUrl(historyId),
    init: { method: 'POST', headers: { 'Content-Type': file.type }, body: file },
    action: '動画のアップロード',
  });
  const body: unknown = await response.json().catch(() => null);
  const parsed = v.safeParse(v.object({ video_content_type: v.string() }), body);
  if (!parsed.success) throw new Error('動画のアップロード結果の形式が想定と異なります．');
  return parsed.output.video_content_type;
}

/** 履歴の動画を削除する． */
export async function requestVideoDelete(historyId: string): Promise<void> {
  await requestApi({
    input: createVideoUrl(historyId),
    init: { method: 'DELETE' },
    action: '動画の削除',
  });
}

/** 動画の取得先の URL．`<video>` の `src` にそのまま使える． */
export function createVideoUrl(historyId: string): string {
  return `/api/histories/${encodeURIComponent(historyId)}/videos`;
}
