import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, Video } from 'lucide-react';
import { format } from 'date-fns';
import IndustryBadge from './IndustryBadge';
import { motion } from 'framer-motion';

const eventTypeLabels = {
  meetup: 'Meetup',
  workshop: 'Workshop',
  pitch_night: 'Pitch Night',
  conference: 'Conference',
  networking: 'Networking',
  demo_day: 'Demo Day',
  fireside_chat: 'Fireside Chat',
};

export default function EventCard({ event, onSelect }) {
  const attendeeCount = event.attendees?.length || 0;
  const dateObj = new Date(event.date);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer group"
        onClick={() => onSelect?.(event)}
      >
        {/* Date strip */}
        <div className="bg-primary/5 px-5 py-3 flex items-center gap-4 border-b border-border">
          <div className="text-center">
            <p className="text-xs font-medium text-primary uppercase">{format(dateObj, 'MMM')}</p>
            <p className="text-2xl font-bold text-foreground leading-none">{format(dateObj, 'd')}</p>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">{event.title}</h3>
            <p className="text-sm text-muted-foreground">{format(dateObj, 'EEEE, h:mm a')}</p>
          </div>
        </div>
        <div className="p-5 space-y-3">
          {event.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {eventTypeLabels[event.event_type] || event.event_type}
            </Badge>
            {event.industry_focus && event.industry_focus !== 'general' && (
              <IndustryBadge industry={event.industry_focus} />
            )}
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              {event.is_virtual ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
              {event.is_virtual ? 'Virtual' : event.location}
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {attendeeCount}{event.max_attendees ? `/${event.max_attendees}` : ''} attending
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export { eventTypeLabels };