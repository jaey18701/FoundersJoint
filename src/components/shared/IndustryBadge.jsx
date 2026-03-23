import React from 'react';
import { Badge } from '@/components/ui/badge';

const industryLabels = {
  fintech: 'Fintech',
  healthtech: 'Healthtech',
  edtech: 'Edtech',
  saas: 'SaaS',
  ecommerce: 'E-Commerce',
  ai_ml: 'AI / ML',
  cleantech: 'Cleantech',
  biotech: 'Biotech',
  marketplace: 'Marketplace',
  social: 'Social',
  devtools: 'DevTools',
  hardware: 'Hardware',
  general: 'General',
  other: 'Other',
};

export default function IndustryBadge({ industry, className }) {
  return (
    <Badge variant="secondary" className={className}>
      {industryLabels[industry] || industry}
    </Badge>
  );
}

export { industryLabels };