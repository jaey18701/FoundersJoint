import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function RequestSessionDialog({ mentor, currentUser, founderProfile, open, onClose, onSent }) {
  const [goals, setGoals] = useState('');
  const [proposedDate, setProposedDate] = useState('');
  const [saving, setSaving] = useState(false);

  const initials = (mentor?.full_name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  // min date = tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().slice(0, 16);

  const handleSend = async () => {
    if (!goals.trim() || !proposedDate) return;
    setSaving(true);
    await base44.entities.MentorshipRequest.create({
      mentor_email: mentor.user_email,
      mentee_email: currentUser.email,
      mentor_profile_id: mentor.id,
      status: 'pending',
      goals: goals.trim(),
      proposed_date: new Date(proposedDate).toISOString(),
      mentee_name: founderProfile?.full_name || currentUser.full_name || currentUser.email,
      mentee_startup: founderProfile?.startup_name || '',
    });
    toast.success('Mentorship request sent!');
    setGoals('');
    setProposedDate('');
    onSent?.();
    onClose();
    setSaving(false);
  };

  if (!mentor) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Request a Session</DialogTitle>
        </DialogHeader>

        {/* Mentor preview */}
        <div className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
          <Avatar className="w-10 h-10">
            <AvatarImage src={mentor.avatar_url} />
            <AvatarFallback className="bg-green-100 text-green-700 text-xs font-semibold">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-sm">{mentor.full_name}</p>
            <p className="text-xs text-muted-foreground">{mentor.headline}</p>
          </div>
          <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            {mentor.session_duration_mins || 30} min
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label>Proposed Date & Time *</Label>
            <Input
              type="datetime-local"
              value={proposedDate}
              min={minDate}
              onChange={e => setProposedDate(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label>What do you want to focus on? *</Label>
            <Textarea
              value={goals}
              onChange={e => setGoals(e.target.value)}
              placeholder="e.g. I'm struggling with finding product-market fit in the Nigerian market. I'd love your advice on customer discovery and early traction..."
              rows={4}
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">{goals.length}/500 characters</p>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={handleSend}
            disabled={saving || !goals.trim() || !proposedDate}
            className="bg-green-600 hover:bg-green-700 text-white gap-2"
          >
            <Calendar className="w-3.5 h-3.5" />
            {saving ? 'Sending...' : 'Send Request'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}