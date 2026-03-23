import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

const defaultForm = {
  startup_name: '', title: '', description: '', responsibilities: '',
  requirements: '', location: '', is_remote: false,
  employment_type: 'full_time', function: 'engineering', experience_level: 'mid',
  salary_min: '', salary_max: '', equity_offered: false, deadline: '', apply_url: '',
};

export default function PostJobDialog({ open, onClose, currentUser, existingJob, onCreated, onUpdated }) {
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existingJob) {
      setForm({
        startup_name: existingJob.startup_name || '',
        title: existingJob.title || '',
        description: existingJob.description || '',
        responsibilities: existingJob.responsibilities || '',
        requirements: existingJob.requirements || '',
        location: existingJob.location || '',
        is_remote: existingJob.is_remote || false,
        employment_type: existingJob.employment_type || 'full_time',
        function: existingJob.function || 'engineering',
        experience_level: existingJob.experience_level || 'mid',
        salary_min: existingJob.salary_min || '',
        salary_max: existingJob.salary_max || '',
        equity_offered: existingJob.equity_offered || false,
        deadline: existingJob.deadline || '',
        apply_url: existingJob.apply_url || '',
      });
    } else {
      setForm(defaultForm);
    }
  }, [existingJob, open]);

  const set = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const handleSave = async () => {
    if (!form.startup_name || !form.title || !form.description || !form.location) return;
    setSaving(true);
    const data = {
      ...form,
      poster_email: currentUser.email,
      salary_min: form.salary_min ? Number(form.salary_min) : undefined,
      salary_max: form.salary_max ? Number(form.salary_max) : undefined,
      salary_currency: 'NGN',
      status: 'open',
    };
    if (existingJob) {
      await base44.entities.JobPosting.update(existingJob.id, data);
      toast.success('Job updated!');
      onUpdated?.();
    } else {
      await base44.entities.JobPosting.create(data);
      toast.success('Job posted!');
      onCreated?.();
    }
    onClose();
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{existingJob ? 'Edit Job Posting' : 'Post a Job'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Startup Name *</Label>
              <Input value={form.startup_name} onChange={e => set('startup_name', e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Job Title *</Label>
              <Input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Senior Frontend Engineer" className="mt-1" />
            </div>
          </div>

          <div>
            <Label>Job Description *</Label>
            <Textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="What is this role about? What will they be doing day-to-day?" rows={4} className="mt-1" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Responsibilities</Label>
              <Textarea value={form.responsibilities} onChange={e => set('responsibilities', e.target.value)} placeholder="Key responsibilities..." rows={3} className="mt-1" />
            </div>
            <div>
              <Label>Requirements</Label>
              <Textarea value={form.requirements} onChange={e => set('requirements', e.target.value)} placeholder="Skills, experience required..." rows={3} className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <Label>Function *</Label>
              <Select value={form.function} onValueChange={v => set('function', v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[['engineering','Engineering'],['product','Product'],['design','Design'],['marketing','Marketing'],['sales','Sales'],['operations','Operations'],['finance','Finance'],['data','Data'],['hr','HR'],['legal','Legal'],['other','Other']].map(([k,v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Type *</Label>
              <Select value={form.employment_type} onValueChange={v => set('employment_type', v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[['full_time','Full-time'],['part_time','Part-time'],['contract','Contract'],['internship','Internship'],['co_founder','Co-Founder']].map(([k,v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Level</Label>
              <Select value={form.experience_level} onValueChange={v => set('experience_level', v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[['entry','Entry'],['mid','Mid'],['senior','Senior'],['lead','Lead'],['any','Any']].map(([k,v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Deadline</Label>
              <Input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 items-start">
            <div>
              <Label>Location *</Label>
              <Input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Lagos, Abuja..." className="mt-1" />
              <div className="flex items-center gap-2 mt-2">
                <Switch checked={form.is_remote} onCheckedChange={v => set('is_remote', v)} />
                <span className="text-sm text-muted-foreground">Remote / Hybrid OK</span>
              </div>
            </div>
            <div>
              <Label>Salary Range (₦/year)</Label>
              <div className="flex gap-2 mt-1">
                <Input type="number" value={form.salary_min} onChange={e => set('salary_min', e.target.value)} placeholder="Min" />
                <Input type="number" value={form.salary_max} onChange={e => set('salary_max', e.target.value)} placeholder="Max" />
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Switch checked={form.equity_offered} onCheckedChange={v => set('equity_offered', v)} />
                <span className="text-sm text-muted-foreground">Equity offered</span>
              </div>
            </div>
          </div>

          <div>
            <Label>External Apply Link (optional)</Label>
            <Input value={form.apply_url} onChange={e => set('apply_url', e.target.value)} placeholder="https://..." className="mt-1" />
            <p className="text-xs text-muted-foreground mt-1">Leave blank to receive applications directly on NaijaFounders</p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button
              onClick={handleSave}
              disabled={saving || !form.startup_name || !form.title || !form.description || !form.location}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {saving ? 'Saving...' : existingJob ? 'Update Job' : 'Post Job'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}