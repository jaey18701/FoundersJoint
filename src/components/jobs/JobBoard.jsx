import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import JobCard, { funcLabels, typeLabels } from './JobCard';
import ApplyDialog from './ApplyDialog';

export default function JobBoard({ currentUser }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [funcFilter, setFuncFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [remoteFilter, setRemoteFilter] = useState('all');
  const [selectedJob, setSelectedJob] = useState(null);

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['allJobs'],
    queryFn: () => base44.entities.JobPosting.filter({ status: 'open' }, '-created_date', 200),
    initialData: [],
  });

  const { data: myApplications } = useQuery({
    queryKey: ['myApplications', currentUser?.email],
    queryFn: () => base44.entities.JobApplication.filter({ applicant_email: currentUser.email }),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  const { data: myFounderProfile } = useQuery({
    queryKey: ['myFounderProfileForJobs', currentUser?.email],
    queryFn: () => base44.entities.FounderProfile.filter({ user_email: currentUser.email }),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  const appliedJobIds = useMemo(() => new Set(myApplications.map(a => a.job_id)), [myApplications]);

  const filtered = useMemo(() => {
    return jobs.filter(j => {
      if (search && !`${j.title} ${j.startup_name} ${j.description}`.toLowerCase().includes(search.toLowerCase())) return false;
      if (funcFilter !== 'all' && j.function !== funcFilter) return false;
      if (typeFilter !== 'all' && j.employment_type !== typeFilter) return false;
      if (remoteFilter === 'remote' && !j.is_remote) return false;
      if (remoteFilter === 'onsite' && j.is_remote) return false;
      return true;
    });
  }, [jobs, search, funcFilter, typeFilter, remoteFilter]);

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search jobs, startups..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={funcFilter} onValueChange={setFuncFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Function" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Functions</SelectItem>
            {Object.entries(funcLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Job Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {Object.entries(typeLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={remoteFilter} onValueChange={setRemoteFilter}>
          <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Location" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="remote">Remote</SelectItem>
            <SelectItem value="onsite">On-site</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground">{filtered.length} open {filtered.length === 1 ? 'position' : 'positions'}</p>

      {isLoading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-36 rounded-lg" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map(job => (
            <JobCard
              key={job.id}
              job={job}
              applied={appliedJobIds.has(job.id)}
              isOwner={job.poster_email === currentUser?.email}
              onApply={setSelectedJob}
            />
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center text-muted-foreground">
          <p className="text-lg font-medium">No jobs found</p>
          <p className="text-sm mt-1">Try different filters or post one yourself!</p>
        </Card>
      )}

      <ApplyDialog
        job={selectedJob}
        currentUser={currentUser}
        founderProfile={myFounderProfile?.[0]}
        open={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        onApplied={() => queryClient.invalidateQueries({ queryKey: ['myApplications'] })}
      />
    </div>
  );
}