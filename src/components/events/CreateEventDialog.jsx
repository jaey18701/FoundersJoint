import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { eventTypeLabels } from '@/components/shared/EventCard';
import { industryLabels } from '@/components/shared/IndustryBadge';

const defaultForm = {
  title: '', description: '', date: '', location: '',
  event_type: 'networking', industry_focus: 'general',
  is_virtual: false, meeting_link: '', max_attendees: '',
};

export default function CreateEventDialog({ open, onClose, currentUser, onCreated }) {
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    if (!form.title || !form.date || !form.location) return;
    setSaving(true);
    await base44.entities.Event.create({
      ...form,
      max_attendees: form.max_attendees ? Number(form.max_attendees) : undefined,
      organizer_email: currentUser?.email,
      attendees: [currentUser?.email],
    });
    setForm(defaultForm);
    onCreated?.();
    onClose();
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Event</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Title *</Label>
            <Input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Founder Meetup" />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="What's this event about?" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Date & Time *</Label>
              <Input type="datetime-local" value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
            <div>
              <Label>Max Attendees</Label>
              <Input type="number" value={form.max_attendees} onChange={e => set('max_attendees', e.target.value)} placeholder="Unlimited" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={form.is_virtual} onCheckedChange={v => set('is_virtual', v)} />
            <Label>Virtual Event</Label>
          </div>
          {form.is_virtual ? (
            <div>
              <Label>Meeting Link</Label>
              <Input value={form.meeting_link} onChange={e => set('meeting_link', e.target.value)} placeholder="https://zoom.us/..." />
            </div>
          ) : null}
          <div>
            <Label>Location *</Label>
            <Input value={form.location} onChange={e => set('location', e.target.value)} placeholder={form.is_virtual ? 'Virtual' : 'San Francisco, CA'} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Event Type</Label>
              <Select value={form.event_type} onValueChange={v => set('event_type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(eventTypeLabels).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Industry Focus</Label>
              <Select value={form.industry_focus} onValueChange={v => set('industry_focus', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(industryLabels).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.title || !form.date || !form.location}>
              {saving ? 'Creating...' : 'Create Event'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}