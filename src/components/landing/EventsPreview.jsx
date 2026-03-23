import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, Video, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { base44 } from '@/api/base44Client';

const eventTypeLabels = {
  meetup: 'Meetup', workshop: 'Workshop', pitch_night: 'Pitch Night',
  conference: 'Conference', networking: 'Networking', demo_day: 'Demo Day', fireside_chat: 'Fireside Chat',
};

const FALLBACK_EVENTS = [
  { title: 'Lagos Founders Mixer', date: '2026-04-05T18:00:00', location: 'Victoria Island, Lagos', event_type: 'networking', is_virtual: false, attendees: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'] },
  { title: 'Pitch Practice Night', date: '2026-04-12T19:00:00', location: 'Virtual', event_type: 'pitch_night', is_virtual: true, attendees: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] },
  { title: 'Abuja Startup Weekend', date: '2026-04-20T09:00:00', location: 'Abuja', event_type: 'workshop', is_virtual: false, attendees: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't'] },
];

export default function EventsPreview({ events }) {
  const displayEvents = (events?.length ? events : FALLBACK_EVENTS).slice(0, 3);

  return (
    <section id="events" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-green-600 mb-3">Upcoming Events</span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900">Meetups, workshops &<br />pitch nights near you</h2>
          </div>
          <button
            onClick={() => base44.auth.redirectToLogin()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-green-600 hover:text-green-700 transition-colors"
          >
            See all events <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayEvents.map((event, i) => {
            const dateObj = new Date(event.date);
            const count = event.attendees?.length || 0;
            return (
              <motion.div
                key={event.id || i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative rounded-2xl border border-gray-200 overflow-hidden bg-white hover:shadow-xl transition-all duration-300 cursor-pointer"
                onClick={() => base44.auth.redirectToLogin()}
              >
                {/* Top color band */}
                <div className={`h-2 ${i === 0 ? 'bg-green-600' : i === 1 ? 'bg-emerald-500' : 'bg-teal-500'}`} />
                <div className="p-6">
                  {/* Date badge */}
                  <div className="flex items-start justify-between mb-5">
                    <div className="bg-gray-50 rounded-xl px-4 py-3 text-center border border-gray-100">
                      <p className="text-xs font-bold text-green-600 uppercase">{format(dateObj, 'MMM')}</p>
                      <p className="text-2xl font-extrabold text-gray-900 leading-none mt-0.5">{format(dateObj, 'd')}</p>
                    </div>
                    <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                      {eventTypeLabels[event.event_type] || event.event_type}
                    </span>
                  </div>

                  <h3 className="font-bold text-gray-900 text-lg leading-snug group-hover:text-green-600 transition-colors">
                    {event.title}
                  </h3>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      {format(dateObj, 'EEEE · h:mm a')}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      {event.is_virtual ? <Video className="w-3.5 h-3.5 shrink-0" /> : <MapPin className="w-3.5 h-3.5 shrink-0" />}
                      {event.is_virtual ? 'Virtual Event' : event.location}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      {count} {count === 1 ? 'founder' : 'founders'} attending
                    </div>
                  </div>

                  <div className="mt-5 pt-5 border-t border-gray-100">
                    <span className="text-sm font-semibold text-green-600 group-hover:underline">
                      RSVP → Sign in to attend
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}