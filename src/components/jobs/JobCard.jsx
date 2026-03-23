import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, Banknote, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

const typeLabels = {
  full_time: 'Full-time', part_time: 'Part-time', contract: 'Contract',
  internship: 'Internship', co_founder: 'Co-Founder'
};
const typeColors = {
  full_time: 'bg-green-100 text-green-700',
  part_time: 'bg-blue-100 text-blue-700',
  contract: 'bg-amber-100 text-amber-700',
  internship: 'bg-purple-100 text-purple-700',
  co_founder: 'bg-rose-100 text-rose-700',
};
const funcLabels = {
  engineering: 'Engineering', product: 'Product', design: 'Design',
  marketing: 'Marketing', sales: 'Sales', operations: 'Operations',
  finance: 'Finance', legal: 'Legal', hr: 'HR', data: 'Data', other: 'Other'
};
const levelLabels = { entry: 'Entry', mid: 'Mid', senior: 'Senior', lead: 'Lead', any: 'Any level' };

export default function JobCard({ job, onApply, applied, isOwner, onManage }) {
  const salary = job.salary_min && job.salary_max
    ? `₦${(job.salary_min / 1000).toFixed(0)}k – ₦${(job.salary_max / 1000).toFixed(0)}k`
    : job.salary_min ? `From ₦${(job.salary_min / 1000).toFixed(0)}k` : null;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <Card className="p-5 hover:shadow-md transition-shadow duration-200 group">
        <div className="flex items-start gap-4">
          {/* Logo placeholder */}
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center shrink-0 text-green-700 font-bold text-lg">
            {(job.startup_name || '?')[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <h3 className="font-semibold text-foreground group-hover:text-green-600 transition-colors">{job.title}</h3>
                <p className="text-sm text-muted-foreground">{job.startup_name}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${typeColors[job.employment_type] || 'bg-gray-100 text-gray-600'}`}>
                  {typeLabels[job.employment_type] || job.employment_type}
                </span>
                {job.equity_offered && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-700 flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5" /> Equity
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">{job.description}</p>

            <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {job.is_remote ? 'Remote' : job.location}
              </span>
              {job.function && (
                <Badge variant="secondary" className="text-xs px-2 py-0">{funcLabels[job.function]}</Badge>
              )}
              {job.experience_level && (
                <Badge variant="outline" className="text-xs px-2 py-0">{levelLabels[job.experience_level]}</Badge>
              )}
              {salary && (
                <span className="flex items-center gap-1 text-green-600 font-medium">
                  <Banknote className="w-3.5 h-3.5" />{salary}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatDistanceToNow(new Date(job.created_date), { addSuffix: true })}
              </span>
            </div>

            <div className="mt-4 flex gap-2">
              {isOwner ? (
                <Button size="sm" variant="outline" onClick={() => onManage?.(job)} className="h-8 text-xs">
                  Manage Applicants
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => onApply?.(job)}
                  disabled={applied}
                  className={`h-8 text-xs gap-1.5 ${applied ? 'bg-secondary text-muted-foreground' : 'bg-green-600 hover:bg-green-700 text-white'}`}
                >
                  {applied ? '✓ Applied' : 'Apply Now'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export { typeLabels, funcLabels, levelLabels, typeColors };