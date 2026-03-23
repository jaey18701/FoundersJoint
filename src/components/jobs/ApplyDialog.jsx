import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Upload, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

export default function ApplyDialog({ job, currentUser, founderProfile, open, onClose, onApplied }) {
  const [coverLetter, setCoverLetter] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState(founderProfile?.linkedin_url || '');
  const [portfolioUrl, setPortfolioUrl] = useState(founderProfile?.website_url || '');
  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!coverLetter.trim()) return;
    setSaving(true);
    let resume_url = '';
    if (resumeFile) {
      setUploading(true);
      const { file_url } = await base44.integrations.Core.UploadFile({ file: resumeFile });
      resume_url = file_url;
      setUploading(false);
    }
    await base44.entities.JobApplication.create({
      job_id: job.id,
      job_title: job.title,
      startup_name: job.startup_name,
      poster_email: job.poster_email,
      applicant_email: currentUser.email,
      applicant_name: founderProfile?.full_name || currentUser.full_name || currentUser.email,
      cover_letter: coverLetter.trim(),
      resume_url,
      linkedin_url: linkedinUrl,
      portfolio_url: portfolioUrl,
      status: 'applied',
    });
    toast.success('Application submitted!');
    setCoverLetter('');
    setResumeFile(null);
    onApplied?.();
    onClose();
    setSaving(false);
  };

  if (!job) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Apply to {job.title}</DialogTitle>
        </DialogHeader>

        {/* Job preview */}
        <div className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center text-green-700 font-bold">
            {(job.startup_name || '?')[0]}
          </div>
          <div>
            <p className="font-semibold text-sm">{job.title}</p>
            <p className="text-xs text-muted-foreground">{job.startup_name} · {job.is_remote ? 'Remote' : job.location}</p>
          </div>
        </div>

        {job.apply_url ? (
          <div className="text-center py-4 space-y-3">
            <p className="text-sm text-muted-foreground">This job uses an external application link.</p>
            <Button asChild className="gap-2 bg-green-600 hover:bg-green-700 text-white">
              <a href={job.apply_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4" /> Apply on External Site
              </a>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Label>Cover Letter *</Label>
              <Textarea
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
                placeholder="Tell us why you're a great fit for this role and what excites you about this startup..."
                rows={6}
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">{coverLetter.length} characters</p>
            </div>

            <div>
              <Label>Resume / CV</Label>
              <div className="mt-1 flex items-center gap-3">
                <label className="flex items-center gap-2 px-4 py-2 border border-dashed border-border rounded-lg cursor-pointer hover:bg-secondary transition-colors text-sm text-muted-foreground">
                  <Upload className="w-4 h-4" />
                  {resumeFile ? resumeFile.name : 'Upload PDF or DOCX'}
                  <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={e => setResumeFile(e.target.files?.[0])} />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>LinkedIn URL</Label>
                <Input value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/..." className="mt-1" />
              </div>
              <div>
                <Label>Portfolio / Website</Label>
                <Input value={portfolioUrl} onChange={e => setPortfolioUrl(e.target.value)} placeholder="https://..." className="mt-1" />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button
                onClick={handleSubmit}
                disabled={saving || uploading || !coverLetter.trim()}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {uploading ? 'Uploading...' : saving ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}