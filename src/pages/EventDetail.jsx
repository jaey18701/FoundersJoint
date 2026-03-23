import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Calendar, MapPin, Users, Video, ExternalLink, Check } from 'lucide-react';
import IndustryBadge from '@/components/shared/IndustryBadge';
import { eventTypeLabels } from '@/components/shared/EventCard';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

export default function EventDetail() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get('id');
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  const { data: events } = useQuery({
    queryKey: ['eventDetail', eventId],
    queryFn: () => base44.entities.Event.filter({ id: eventId }),
    enabled: !!eventId,
  });

  const event = events?.[0];

  const { data: profiles } = useQuery({
    queryKey: ['attendeeProfiles', event?.attendees],
    queryFn: () => base44.entities.FounderProfile.list('-created_date', 500),
    enabled: !!event?.attendees?.length,
    initialData: [],
  });

  const isAttending = event?.attendees?.includes(currentUser?.email);

  const handleRSVP = async () => {
    if (!event || !currentUser) return;
    const attendees = [...(event.attendees || [])];
    if (isAttending) {
      const idx = attendees.indexOf(currentUser.email);
      if (idx > -1) attendees.splice(idx, 1);
    } else {
      attendees.push(currentUser.email);
    }
    await base44.entities.Event.update(event.id, { attendees });
    queryClient.invalidateQueries({ queryKey: ['eventDetail', eventId] });
  };

  if (!event) {
    return (
      <div className="p-6 lg:p-10 max-w-3xl mx-auto">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <div className="text-center py-20 text-muted-foreground">Event not found</div>
      </div>
    );
  }

  const dateObj = new Date(event.date);
  const attendeeProfiles = profiles.filter(p => event.attendees?.includes(p.user_email));

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto">
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-6 lg:p-8">
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="outline">{eventTypeLabels[event.event_type] || event.event_type}</Badge>
            {event.industry_focus && event.industry_focus !== 'general' && <IndustryBadge industry={event.industry_focus} />}
          </div>

          <h1 className="text-2xl lg:text-3xl font-bold">{event.title}</h1>

          <div className="flex flex-wrap gap-6 mt-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {format(dateObj, 'EEEE, MMMM d, yyyy · h:mm a')}
            </span>
            <span className="flex items-center gap-2">
              {event.is_virtual ? <Video className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
              {event.is_virtual ? 'Virtual' : event.location}
            </span>
            <span className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {event.attendees?.length || 0}{event.max_attendees ? `/${event.max_attendees}` : ''} attending
            </span>
          </div>

          <div className="flex gap-3 mt-6">
            <Button onClick={handleRSVP} variant={isAttending ? 'outline' : 'default'} className="gap-2">
              {isAttending && <Check className="w-4 h-4" />}
              {isAttending ? 'Attending' : 'RSVP'}
            </Button>
            {event.is_virtual && event.meeting_link && (
              <Button variant="outline" asChild className="gap-2">
                <a href={event.meeting_link} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" /> Join Meeting
                </a>
              </Button>
            )}
          </div>

          {event.description && (
            <div className="mt-8">
              <h2 className="font-semibold mb-2">About this Event</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{event.description}</p>
            </div>
          )}

          {attendeeProfiles.length > 0 && (
            <div className="mt-8">
              <h2 className="font-semibold mb-3">Attendees ({attendeeProfiles.length})</h2>
              <div className="flex flex-wrap gap-3">
                {attendeeProfiles.map(p => {
                  const initials = (p.full_name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                  return (
                    <button key={p.id} onClick={() => navigate(`/FounderDetail?id=${p.id}`)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary hover:bg-accent transition-colors">
                      <Avatar className="w-7 h-7">
                        <AvatarImage src={p.avatar_url} />
                        <AvatarFallback className="text-xs bg-primary/10 text-primary">{initials}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{p.full_name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}