import { createFileRoute } from '@tanstack/react-router';

import { SkillTrend } from '#/features/skill-trend';

export const Route = createFileRoute('/history/graph')({ component: SkillTrend });
