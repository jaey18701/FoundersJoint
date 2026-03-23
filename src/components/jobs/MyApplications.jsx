import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const statusConfig = {
  applied:     { label: 'Applied',      color: 'bg-gray-100 text-gray-600' },
  reviewing:   { label: 'Under Review', color: 'bg-blue-100 text-blue-700' },
  shortlisted: { label: 'Shortlisted',  color: 'bg-amber-100 text-amber-700' },
  interview:   { label: 'Interview',    color: 'bg-purple-100 text-purple-700' },
  offered:     { label: 'Offer!',       color: 'bg-green-100 text-green-700' },
  rejected:    { label: 'Not Selected', color: 'bg-red-100 text-red-600' },
};

export default function MyApplications({ currentUser }) {
  const { data: applications, isLoading } = useQuery({
    queryKey: ['myApplications', currentUser?.email],
    queryFn: () => base44.entities.JobApplication.filter({ applicant_email: currentUser.email }, '-created_date', 100),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  if (isLoading) return <div className="text-center py-10 text-muted-foreground">Loading...</div>;

  if (applications.length === 0) {
    return (
      <Card className="p-12 text-center text-muted-foreground">
        <p className="text-lg font-medium">No applications yet</p>
        <p className="text-sm mt-1">Browse jobs and apply to track them here.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{applications.length} {applications.length === 1 ? 'application' : 'applications'}</p>
      {applications.map((app, i) => {
        const cfg = statusConfig[app.status] || statusConfig.applied;
        return (
          <motion.div key={app.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="p-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center text-green-700 font-bold shrink-0">
                    {(app.startup_name || '?')[0]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{app.job_title}</h3>
                    <p className="text-xs text-green-600 font-medium">{app.startup_name}</p>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      Applied {format(new Date(app.created_date), 'MMM d, yyyy')}
                    </div>
                  </div>
                </div>
                <Badge className={`text-xs shrink-0 ${cfg.color}`}>{cfg.label}</Badge>
              </div>

              {app.notes && (
                <div className="mt-3 p-2.5 bg-secondary rounded-md">
                  <p className="text-xs font-medium text-foreground mb-0.5">Note from recruiter</p>
                  <p className="text-xs text-muted-foreground">{app.notes}</p>
                </div>
              )}
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}