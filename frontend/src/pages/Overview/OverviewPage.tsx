/**
 * Pipeline Mission Control Overview Page
 * Primary dashboard view embodying the Mission Control visual language:
 * - Dynamic derived headline and interactive Before/After comparison scrubber
 * - Six-node Gate Rail with moving glowing packet and run replay execution
 */

import React from 'react';
import { BeforeAfterScrubber } from '../../components/mission-control/BeforeAfterScrubber';
import { GateRail } from '../../components/mission-control/GateRail';

export const OverviewPage: React.FC = () => {
  return (
    <div className="space-y-6 animate-card-up">
      {/* Before / After Scrubber with Dynamic Derived Headline */}
      <BeforeAfterScrubber />

      {/* Six-Gate Rail with Interactive Replay Simulation */}
      <GateRail />
    </div>
  );
};
