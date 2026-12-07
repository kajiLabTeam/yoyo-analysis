import { Card } from '#/components/ui/Card';
import { CommentList } from '#/components/ui/CommentList';
import { css } from '#/styled-system/css';

import type { AnalysisResult } from '../analysisSchema';

interface ResultCommentsProps {
  type: string;
  comments: AnalysisResult['comments'];
}

export function ResultComments({ type, comments }: ResultCommentsProps) {
  return (
    <Card>
      <h3 className={css({ fontSize: '24px', fontWeight: '700' })}>タイプ：{type}</h3>
      <CommentList title='良い点' items={comments.strengths} />
      <CommentList title='改善点' items={comments.weaknesses} />
      <CommentList title='改善案' items={comments.suggestions} />
    </Card>
  );
}
