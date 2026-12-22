import { Fragment } from 'react';
import { SITE } from '../config/site.js';

// Renders the opening hours so each time range stays on one line.
// Without this, a narrow phone can break "07:00-14:00" at the hyphen,
// and right-to-left text then shows it as "-07:00" on one line.
export function HoursSummary() {
  return (
    <>
      {SITE.hours.summarySegments.map((segment, index) => (
        <Fragment key={segment}>
          {index > 0 && ' | '}
          <span className="nowrap">{segment}</span>
        </Fragment>
      ))}
    </>
  );
}
