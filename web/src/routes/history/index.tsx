import { createFileRoute } from '@tanstack/react-router';

import { HistoryList } from '#/features/history-list';

export const Route = createFileRoute('/history/')({ component: HistoryList });
