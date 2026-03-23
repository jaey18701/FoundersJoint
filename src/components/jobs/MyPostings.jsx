import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Users, ToggleLeft, ToggleRight, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import PostJobDialog from './PostJobDialog';
import ApplicantTracker from './ApplicantTracker';

export default function MyPostings({ currentUser, onPost }) {
  const queryClient = useQueryClient();
  const [editJob, setEditJob] = useState(null);
  const [trackJob, setTrackJob] = useState(null);

  const { data: myJobs } = useQuery({
    queryKey: ['myJobs', currentUser?.email],
    queryFn: () => base44.entities.JobPosting.filter({ poster_email: currentUser.email }, '-created_date', 100),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  const { data: allApplications } = useQuery({
    queryKey: ['allMyJobApplications', currentUser?.email],
    queryFn: () => base44.entities.JobApplication.filter({ poster_email: currentUser.email }, '-created_date', 500),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  const appCountByJob = {};
  allApplications.forEach(a => {
    appCountByJob[a.job_id] = (appCountByJob[a.job_id] || 0) + 1;
  });

  const toggleStatus = async (job) => {
    const newStatus = job.status === 'open' ? 'closed' : 'open';
    await base44.entities.JobPosting.update(job.id, { status: newStatus });
    queryClient.invalidateQueries({ queryKey: ['myJobs'] });
    queryClient.invalidateQueries({ queryKey: ['allJobs'] });
    toast.success(`Job ${newStatus === 'open' ? 'reopened' : 'closed'}.`);
  };

  if (myJobs.length === 0) {
    return (
      <Card className="p-12 text-center text-muted-foreground">
        <p className="text-lg font-medium">No job postings yet</p>
        <p className="text-sm mt-1 mb-4">Post your first job to start finding talent.</p>
        <Button onClick={onPost} className="gap-2 bg-green-600 hover:bg-green-700 text-white">
          <Plus className="w-4 h-4" /> Post a Job
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {myJobs.map((job, i) => {
        const count = appCountByJob[job.id] || 0;
        return (
          <motion.div key={job.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="p-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center text-green-700 font-bold shrink-0">
                    {(job.startup_name || '?')[0]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{job.title}</h3>
                    <p className="text-xs text-green-600 font-medium">{job.startup_name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        className={`text-xs ${job.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                      >
                        {job.status === 'open' ? 'Open' : 'Closed'}
                      </Badge>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="w-3 h-3" /> {count} applicant{count !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setTrackJob(job)} className="gap-1.5 h-8 text-xs">
                    <Users className="w-3.5 h-3.5" /> Applicants
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditJob(job)} className="h-8 w-8 p-0">
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => toggleStatus(job)} className="h-8 w-8 p-0">
                    {job.status === 'open'
                      ? <ToggleRight className="w-4 h-4 text-green-600" />
                      : <ToggleLeft className="w-4 h-4 text-muted-foreground" />}
                  </Button>
                </div>
              </div>

              <p className="mt-3 text-xs text-muted-foreground line-clamp-2">{job.description}</p>
            </Card>
          </motion.div>
        );
      })}

      <PostJobDialog
        open={!!editJob}
        onClose={() => setEditJob(null)}
        currentUser={currentUser}
        existingJob={editJob}
        onUpdated={() => {
          queryClient.invalidateQueries({ queryKey: ['myJobs'] });
          queryClient.invalidateQueries({ queryKey: ['allJobs'] });
          setEditJob(null);
        }}
      />

      <ApplicantTracker
        job={trackJob}
        open={!!trackJob}
        onClose={() => setTrackJob(null)}
      />
    </div>
  );
}