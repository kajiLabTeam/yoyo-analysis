import { createFileRoute } from '@tanstack/react-router';

import { AnalysisHome } from '#/features/analysis-home';

export const Route = createFileRoute('/')({ component: AnalysisHome });
