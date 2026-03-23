import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { toast } from 'sonner';

const EXPERTISE_OPTIONS = [
  'Fundraising', 'Product Strategy', 'Sales & Growth', 'Technical',
  'Marketing', 'Operations', 'Legal & Compliance', 'Hiring', 'Finance', 'B2B', 'B2C', 'Export'
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const defaultForm = {
  full_name: '', headline: '', bio: '', company: '',
  years_experience: '', session_duration_mins: 30, timezone: 'Africa/Lagos',
  max_mentees: 3, expertise: [], available_days: [],
  linkedin_url: '', twitter_url: '', is_active: true,
};

export default function BecomeMentorDialog({ open, onClose, currentUser, existingProfile, onSaved }) {
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existingProfile) {
      setForm({
        full_name: existingProfile.full_name || '',
        headline: existingProfile.headline || '',
        bio: existingProfile.bio || '',
        company: existingProfile.company || '',
        years_experience: existingProfile.years_experience || '',
        session_duration_mins: existingProfile.session_duration_mins || 30,
        timezone: existingProfile.timezone || 'Africa/Lagos',
        max_mentees: existingProfile.max_mentees || 3,
        expertise: existingProfile.expertise || [],
        available_days: existingProfile.available_days || [],
        linkedin_url: existingProfile.linkedin_url || '',
        twitter_url: existingProfile.twitter_url || '',
        is_active: existingProfile.is_active !== false,
      });
    } else if (currentUser) {
      setForm(prev => ({ ...prev, full_name: currentUser.full_name || '' }));
    }
  }, [existingProfile, currentUser, open]);

  const set = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const toggleExpertise = (item) => {
    setForm(prev => ({
      ...prev,
      expertise: prev.expertise.includes(item)
        ? prev.expertise.filter(e => e !== item)
        : [...prev.expertise, item],
    }));
  };

  const toggleDay = (day) => {
    setForm(prev => ({
      ...prev,
      available_days: prev.available_days.includes(day)
        ? prev.available_days.filter(d => d !== day)
        : [...prev.available_days, day],
    }));
  };

  const handleSave = async () => {
    if (!form.full_name || !form.headline || !form.bio || form.expertise.length === 0) return;
    setSaving(true);
    const data = {
      ...form,
      user_email: currentUser.email,
      years_experience: form.years_experience ? Number(form.years_experience) : undefined,
      max_mentees: Number(form.max_mentees),
    };
    if (existingProfile) {
      await base44.entities.MentorProfile.update(existingProfile.id, data);
      toast.success('Mentor profile updated!');
    } else {
      await base44.entities.MentorProfile.create(data);
      toast.success("You're now listed as a mentor!");
    }
    onSaved?.();
    onClose();
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{existingProfile ? 'Edit Mentor Profile' : 'Become a Mentor'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Full Name *</Label>
              <Input value={form.full_name} onChange={e => set('full_name', e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Company / Startup</Label>
              <Input value={form.company} onChange={e => set('company', e.target.value)} placeholder="Current or recent" className="mt-1" />
            </div>
          </div>

          <div>
            <Label>Headline *</Label>
            <Input value={form.headline} onChange={e => set('headline', e.target.value)} placeholder="3x Founder | Ex-Paystack | Fintech Expert" className="mt-1" />
          </div>

          <div>
            <Label>Bio *</Label>
            <Textarea value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="Tell mentees about your journey and what you can help with..." rows={4} className="mt-1" />
          </div>

          <div>
            <Label className="mb-2 block">Areas of Expertise * (select all that apply)</Label>
            <div className="flex flex-wrap gap-2">
              {EXPERTISE_OPTIONS.map(opt => (
                <Badge
                  key={opt}
                  variant={form.expertise.includes(opt) ? 'default' : 'outline'}
                  className={`cursor-pointer transition-colors ${form.expertise.includes(opt) ? 'bg-green-600 hover:bg-green-700' : ''}`}
                  onClick={() => toggleExpertise(opt)}
                >
                  {form.expertise.includes(opt) && <X className="w-2.5 h-2.5 mr-1" />}
                  {opt}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Available Days</Label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map(day => (
                <Badge
                  key={day}
                  variant={form.available_days.includes(day) ? 'default' : 'outline'}
                  className={`cursor-pointer transition-colors ${form.available_days.includes(day) ? 'bg-green-600 hover:bg-green-700' : ''}`}
                  onClick={() => toggleDay(day)}
                >
                  {day.slice(0, 3)}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Session Length</Label>
              <Select value={String(form.session_duration_mins)} onValueChange={v => set('session_duration_mins', Number(v))}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 min</SelectItem>
                  <SelectItem value="45">45 min</SelectItem>
                  <SelectItem value="60">60 min</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Max Mentees</Label>
              <Input type="number" min="1" max="10" value={form.max_mentees} onChange={e => set('max_mentees', e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Yrs Experience</Label>
              <Input type="number" min="0" value={form.years_experience} onChange={e => set('years_experience', e.target.value)} className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>LinkedIn</Label>
              <Input value={form.linkedin_url} onChange={e => set('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." className="mt-1" />
            </div>
            <div>
              <Label>Twitter / X</Label>
              <Input value={form.twitter_url} onChange={e => set('twitter_url', e.target.value)} placeholder="https://x.com/..." className="mt-1" />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button
              onClick={handleSave}
              disabled={saving || !form.full_name || !form.headline || !form.bio || form.expertise.length === 0}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {saving ? 'Saving...' : existingProfile ? 'Save Changes' : 'Join as Mentor'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}