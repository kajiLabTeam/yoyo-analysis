/** 昇順の時刻列から，指定した時刻以下で最も遅いもののインデックスを返す．先頭より前なら 0，空なら -1． */
export function findFrameIndex(times: readonly number[], seconds: number): number {
  if (times.length === 0) return -1;
  let low = 0;
  let high = times.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if ((times[middle] ?? Number.POSITIVE_INFINITY) <= seconds) low = middle;
    else high = middle - 1;
  }
  return low;
}
