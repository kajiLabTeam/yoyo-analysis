interface HistoryNameSource {
  userName: string;
  attempt: number;
}

/** 履歴の表示名を「ユーザ名 N回目」の形で作る． */
export function createHistoryName({ userName, attempt }: HistoryNameSource): string {
  return `${userName} ${attempt}回目`;
}
