import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar, Clock, CheckCircle, XCircle, MessageSquare, User } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const statusConfig = {
  pending:   { label: 'Pending',   color: 'bg-amber-100 text-amber-700' },
  accepted:  { label: 'Accepted',  color: 'bg-green-100 text-green-700' },
  declined:  { label: 'Declined',  color: 'bg-red-100 text-red-700' },
  completed: { label: 'Completed', color: 'bg-blue-100 text-blue-700' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500' },
};

export default function MentorshipDashboard({ currentUser, asMentor }) {
  const queryClient = useQueryClient();
  const [notesRequest, setNotesRequest] = useState(null);
  const [notes, setNotes] = useState('');
  const [declineRequest, setDeclineRequest] = useState(null);
  const [declineReason, setDeclineReason] = useState('');
  const [loading, setLoading] = useState(false);

  const filterKey = asMentor ? 'mentor_email' : 'mentee_email';
  const filterVal = currentUser?.email;

  const { data: requests } = useQuery({
    queryKey: ['mentorshipRequests', asMentor, filterVal],
    queryFn: () => base44.entities.MentorshipRequest.filter({ [filterKey]: filterVal }, '-created_date', 100),
    enabled: !!filterVal,
    initialData: [],
    refetchInterval: 15000,
  });

  const { data: mentorProfiles } = useQuery({
    queryKey: ['allMentorProfilesForDash'],
    queryFn: () => base44.entities.MentorProfile.list('-created_date', 200),
    initialData: [],
  });
  const mentorMap = Object.fromEntries(mentorProfiles.map(m => [m.id, m]));

  const updateStatus = async (requestId, status, extra = {}) => {
    setLoading(true);
    await base44.entities.MentorshipRequest.update(requestId, { status, ...extra });
    queryClient.invalidateQueries({ queryKey: ['mentorshipRequests'] });
    toast.success(`Request ${status}.`);
    setLoading(false);
  };

  const handleAccept = (req) => {
    updateStatus(req.id, 'accepted', { confirmed_date: req.proposed_date });
  };

  const handleDecline = async () => {
    await updateStatus(declineRequest.id, 'declined', { decline_reason: declineReason });
    setDeclineRequest(null);
    setDeclineReason('');
  };

  const handleComplete = async () => {
    await updateStatus(notesRequest.id, 'completed', { session_notes: notes });
    setNotesRequest(null);
    setNotes('');
  };

  const grouped = {
    pending:   requests.filter(r => r.status === 'pending'),
    upcoming:  requests.filter(r => r.status === 'accepted'),
    past:      requests.filter(r => ['completed','declined','cancelled'].includes(r.status)),
  };

  const renderRequest = (req) => {
    const mentor = mentorMap[req.mentor_profile_id];
    const dateObj = req.confirmed_date ? new Date(req.confirmed_date) : new Date(req.proposed_date);
    const initials = (asMentor ? req.mentee_name : mentor?.full_name || '')
      .split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    return (
      <motion.div key={req.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-4">
          <div className="flex items-start gap-3">
            <Avatar className="w-10 h-10 shrink-0">
              <AvatarImage src={asMentor ? undefined : mentor?.avatar_url} />
              <AvatarFallback className="bg-green-100 text-green-700 text-xs font-semibold">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <p className="font-semibold text-sm">
                    {asMentor ? req.mentee_name : mentor?.full_name || req.mentor_email}
                  </p>
                  {asMentor && req.mentee_startup && (
                    <p className="text-xs text-green-600 font-medium">{req.mentee_startup}</p>
                  )}
                  {!asMentor && mentor?.headline && (
                    <p className="text-xs text-muted-foreground">{mentor.headline}</p>
                  )}
                </div>
                <Badge className={`text-xs shrink-0 ${statusConfig[req.status]?.color}`}>
                  {statusConfig[req.status]?.label}
                </Badge>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {format(dateObj, 'MMM d, yyyy · h:mm a')}
                </span>
              </div>

              <div className="mt-2 p-2.5 bg-secondary rounded-md">
                <p className="text-xs text-muted-foreground font-medium mb-0.5">Goals</p>
                <p className="text-xs text-foreground leading-relaxed line-clamp-3">{req.goals}</p>
              </div>

              {req.session_notes && (
                <div className="mt-2 p-2.5 bg-blue-50 rounded-md">
                  <p className="text-xs font-medium text-blue-700 mb-0.5">Session Notes</p>
                  <p className="text-xs text-blue-900 leading-relaxed">{req.session_notes}</p>
                </div>
              )}

              {req.decline_reason && (
                <p className="mt-2 text-xs text-red-500 italic">Declined: {req.decline_reason}</p>
              )}

              {/* Actions */}
              <div className="mt-3 flex flex-wrap gap-2">
                {asMentor && req.status === 'pending' && (
                  <>
                    <Button size="sm" className="gap-1 bg-green-600 hover:bg-green-700 text-white h-7 text-xs" onClick={() => handleAccept(req)} disabled={loading}>
                      <CheckCircle className="w-3 h-3" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" className="gap-1 h-7 text-xs text-red-600 border-red-200" onClick={() => setDeclineRequest(req)} disabled={loading}>
                      <XCircle className="w-3 h-3" /> Decline
                    </Button>
                  </>
                )}
                {asMentor && req.status === 'accepted' && (
                  <Button size="sm" variant="outline" className="gap-1 h-7 text-xs" onClick={() => { setNotesRequest(req); setNotes(req.session_notes || ''); }}>
                    <MessageSquare className="w-3 h-3" /> Mark Complete
                  </Button>
                )}
                {!asMentor && req.status === 'pending' && (
                  <Button size="sm" variant="outline" className="gap-1 h-7 text-xs text-red-600 border-red-200" onClick={() => updateStatus(req.id, 'cancelled')} disabled={loading}>
                    Cancel Request
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  const Section = ({ title, items, emptyText }) => (
    <div className="space-y-3">
      <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">{title} ({items.length})</h3>
      {items.length > 0 ? items.map(renderRequest) : (
        <Card className="p-6 text-center text-muted-foreground text-sm">{emptyText}</Card>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      <Section
        title={asMentor ? 'Pending Requests' : 'Awaiting Response'}
        items={grouped.pending}
        emptyText={asMentor ? 'No pending requests right now.' : 'No pending requests. Browse mentors to request a session!'}
      />
      <Section
        title="Upcoming Sessions"
        items={grouped.upcoming}
        emptyText="No upcoming sessions scheduled."
      />
      <Section
        title="Past Sessions"
        items={grouped.past}
        emptyText="No past sessions yet."
      />

      {/* Complete session dialog */}
      <Dialog open={!!notesRequest} onOpenChange={() => setNotesRequest(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Mark Session Complete</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Add any notes or takeaways from the session.</p>
          <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Key takeaways, action items..." rows={4} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setNotesRequest(null)}>Cancel</Button>
            <Button onClick={handleComplete} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white">
              {loading ? 'Saving...' : 'Complete Session'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Decline dialog */}
      <Dialog open={!!declineRequest} onOpenChange={() => setDeclineRequest(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Decline Request</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Optionally let the mentee know why.</p>
          <Textarea value={declineReason} onChange={e => setDeclineReason(e.target.value)} placeholder="Not the right fit, fully booked..." rows={3} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeclineRequest(null)}>Cancel</Button>
            <Button onClick={handleDecline} disabled={loading} variant="destructive">Decline</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}