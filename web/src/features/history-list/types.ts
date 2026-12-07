export interface HistoryComments {
  readonly strengths: readonly string[];
  readonly weaknesses: readonly string[];
  readonly suggestions: readonly string[];
}

export interface HistoryItem {
  readonly id: string;
  readonly createdAt: string;
  readonly userName: string;
  readonly attempt: number;
  readonly trick: string;
  readonly totalScore: number;
  readonly score: number;
  readonly loopCount: number;
  readonly stableLoop: number | null;
  readonly proDistanceMean: number | null;
  readonly loopMeanDuration: number | null;
  readonly loopStdDuration: number | null;
  readonly snapMedian: number | null;
  readonly snapStd: number | null;
  readonly type: string;
  readonly comments: HistoryComments;
  /** 動画があるときだけ設定される `Content-Type` */
  readonly videoContentType: string | null;
}

export interface HistoryPage {
  readonly items: readonly HistoryItem[];
  readonly nextCursor: string | null;
}

export interface VideoChange {
  readonly historyId: string;
  /** 動画を削除したときは null */
  readonly videoContentType: string | null;
}
