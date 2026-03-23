import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ExternalLink, FileText, Linkedin, Globe, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const STAGES = [
  { key: 'applied',     label: 'Applied',        color: 'bg-gray-100 text-gray-600' },
  { key: 'reviewing',   label: 'Reviewing',       color: 'bg-blue-100 text-blue-700' },
  { key: 'shortlisted', label: 'Shortlisted',     color: 'bg-amber-100 text-amber-700' },
  { key: 'interview',   label: 'Interview',       color: 'bg-purple-100 text-purple-700' },
  { key: 'offered',     label: 'Offered',         color: 'bg-green-100 text-green-700' },
  { key: 'rejected',    label: 'Not Selected',    color: 'bg-red-100 text-red-600' },
];

function ApplicantRow({ app, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(app.status);
  const [notes, setNotes] = useState(app.notes || '');
  const [saving, setSaving] = useState(false);
  const initials = (app.applicant_name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const cfg = STAGES.find(s => s.key === status) || STAGES[0];

  const handleSave = async () => {
    setSaving(true);
    await base44.entities.JobApplication.update(app.id, { status, notes });
    toast.success('Updated');
    onUpdate?.();
    setSaving(false);
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        className="w-full flex items-center gap-3 p-3 text-left hover:bg-secondary transition-colors"
        onClick={() => setOpen(!open)}
      >
        <Avatar className="w-9 h-9 shrink-0">
          <AvatarFallback className="bg-green-100 text-green-700 text-xs font-semibold">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm">{app.applicant_name}</p>
          <p className="text-xs text-muted-foreground">{format(new Date(app.created_date), 'MMM d, yyyy')}</p>
        </div>
        <Badge className={`text-xs ${cfg.color}`}>{cfg.label}</Badge>
        <ChevronDown className={cn("w-4 h-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="p-4 bg-secondary/30 border-t border-border space-y-4">
          {/* Links */}
          <div className="flex flex-wrap gap-2">
            {app.resume_url && (
              <Button size="sm" variant="outline" asChild className="gap-1.5 h-7 text-xs">
                <a href={app.resume_url} target="_blank" rel="noopener noreferrer">
                  <FileText className="w-3 h-3" /> Resume
                </a>
              </Button>
            )}
            {app.linkedin_url && (
              <Button size="sm" variant="outline" asChild className="gap-1.5 h-7 text-xs">
                <a href={app.linkedin_url} target="_blank" rel="noopener noreferrer">
                  <Linkedin className="w-3 h-3" /> LinkedIn
                </a>
              </Button>
            )}
            {app.portfolio_url && (
              <Button size="sm" variant="outline" asChild className="gap-1.5 h-7 text-xs">
                <a href={app.portfolio_url} target="_blank" rel="noopener noreferrer">
                  <Globe className="w-3 h-3" /> Portfolio
                </a>
              </Button>
            )}
          </div>

          {/* Cover letter */}
          <div>
            <p className="text-xs font-semibold text-foreground mb-1">Cover Letter</p>
            <p className="text-xs text-muted-foreground leading-relaxed bg-background p-3 rounded-md border border-border">{app.cover_letter}</p>
          </div>

          {/* Status + notes */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-semibold mb-1">Move to Stage</p>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STAGES.map(s => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-xs font-semibold mb-1">Internal Note</p>
              <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add a note..." rows={2} className="text-xs" />
            </div>
          </div>

          <div className="flex justify-end">
            <Button size="sm" onClick={handleSave} disabled={saving} className="bg-green-600 hover:bg-green-700 text-white h-8 text-xs">
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ApplicantTracker({ job, open, onClose }) {
  const queryClient = useQueryClient();

  const { data: applications } = useQuery({
    queryKey: ['jobApplications', job?.id],
    queryFn: () => base44.entities.JobApplication.filter({ job_id: job.id }, '-created_date', 200),
    enabled: !!job?.id,
    initialData: [],
  });

  const byStage = {};
  STAGES.forEach(s => { byStage[s.key] = applications.filter(a => a.status === s.key); });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Applicants — {job?.title}</DialogTitle>
        </DialogHeader>

        {/* Stage summary */}
        <div className="flex flex-wrap gap-2 pb-2 border-b border-border">
          {STAGES.map(s => (
            <span key={s.key} className={`text-xs font-medium px-2 py-1 rounded-full ${s.color}`}>
              {s.label}: {byStage[s.key]?.length || 0}
            </span>
          ))}
        </div>

        {applications.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="font-medium">No applications yet</p>
            <p className="text-sm mt-1">Share the job to attract candidates.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {applications.map(app => (
              <ApplicantRow
                key={app.id}
                app={app}
                onUpdate={() => queryClient.invalidateQueries({ queryKey: ['jobApplications', job?.id] })}
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}