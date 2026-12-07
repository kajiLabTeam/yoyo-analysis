export const HAND_OPTIONS = [
  { value: 'right', label: '右手' },
  { value: 'left', label: '左手' },
  { value: 'both', label: '両手' },
] as const;

export const TRICK_OPTIONS = [
  { value: 'inside_loop', label: 'インサイド・ループ' },
  { value: 'outside_loop', label: 'アウトサイド・ループ' },
  { value: 'inout_loop', label: 'インアウト・ループ' },
  { value: 'hop_the_fence', label: 'ホップ・ザ・フェンス' },
  { value: 'outside_hop', label: 'アウトサイド・ホップ' },
  { value: 'over_the_fence', label: 'オーバー・ザ・フェンス' },
  { value: 'fountain', label: 'ファウンテン' },
  { value: 'shoot_the_moon', label: 'シュート・ザ・ムーン' },
] as const;

export const PLAYER_OPTIONS = [
  { value: 'okada', label: '岡田 一輝' },
  { value: 'takagi', label: '高木 大地' },
  { value: 'kato', label: '加藤 僚' },
  { value: 'takami', label: '高見 祐希' },
] as const;
