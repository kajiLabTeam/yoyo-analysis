export interface HistoryComments {
  strengths: readonly string[];
  weaknesses: readonly string[];
  suggestions: readonly string[];
}

export interface HistoryDetail {
  score: number;
  proDistanceMean: number;
  loopCount: number;
  stableLoop: number;
  loopMeanDuration: number;
  loopStdDuration: number;
  snapMedian: number;
  snapStd: number;
  type: string;
  comments: HistoryComments;
}

export interface HistoryItem {
  id: number;
  timestamp: string;
  name: string;
  totalScore: number;
  detail: HistoryDetail;
}
