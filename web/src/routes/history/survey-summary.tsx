import { createFileRoute } from '@tanstack/react-router';

import { SurveySummary } from '#/features/survey-summary';

export const Route = createFileRoute('/history/survey-summary')({ component: SurveySummary });
