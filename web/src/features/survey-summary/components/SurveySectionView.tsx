import { ChartPlaceholder } from '#/components/ui/ChartPlaceholder';
import { css } from '#/styled-system/css';

import type { SurveySection } from '../sections';

interface SurveySectionViewProps {
  section: SurveySection;
}

export function SurveySectionView({ section }: SurveySectionViewProps) {
  return (
    <section>
      <h2
        className={css({
          fontSize: '24px',
          fontWeight: '700',
          margin: '56px 0 8px',
          paddingTop: '24px',
          borderTop: '1px solid #e5e7eb',
        })}
      >
        {section.heading}
      </h2>
      {section.charts.map((title) => (
        <div key={title}>
          <h3
            className={css({
              fontSize: '16px',
              fontWeight: '600',
              color: '#374151',
              marginTop: '32px',
            })}
          >
            {title}
          </h3>
          <ChartPlaceholder height='500px' />
        </div>
      ))}
    </section>
  );
}
