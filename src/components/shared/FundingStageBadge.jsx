import React from 'react';
import { Badge } from '@/components/ui/badge';

const fundingLabels = {
  idea: 'Idea Stage',
  pre_seed: 'Pre-Seed',
  seed: 'Seed',
  series_a: 'Series A',
  series_b: 'Series B',
  bootstrapped: 'Bootstrapped',
};

export default function FundingStageBadge({ stage, className }) {
  return (
    <Badge className={`bg-accent text-accent-foreground ${className || ''}`}>
      {fundingLabels[stage] || stage}
    </Badge>
  );
}

export { fundingLabels };