// Owned preview: the stories set the opt-out flag in `beforeEach`, which generated previews don't
// run. Each story sets the same localStorage state before the switch first reads it.
import * as React from 'react';
import { AnalyticsOptOut } from '@ds-stories/src/components/molecules/AnalyticsOptOut';
import { ANALYTICS_OPT_OUT_KEY } from '@ds-stories/src/lib/analytics';

function WithOptOut({ optedOut }: { optedOut: boolean }) {
  React.useState(() => {
    if (optedOut) localStorage.setItem(ANALYTICS_OPT_OUT_KEY, '1');
    else localStorage.removeItem(ANALYTICS_OPT_OUT_KEY);
    return null;
  });
  return <AnalyticsOptOut />;
}

export const Counted = () => <WithOptOut optedOut={false} />;
export const OptedOut = () => <WithOptOut optedOut />;
