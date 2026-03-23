import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Calendar, MessageCircle, ArrowRight, Sparkles } from 'lucide-react';
import FounderCard from '@/components/shared/FounderCard';
import EventCard from '@/components/shared/EventCard';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  const { data: myProfile } = useQuery({
    queryKey: ['myProfile', currentUser?.email],
    queryFn: () => base44.entities.FounderProfile.filter({ user_email: currentUser.email }),
    enabled: !!currentUser?.email,
  });

  const { data: founders } = useQuery({
    queryKey: ['recentFounders'],
    queryFn: () => base44.entities.FounderProfile.list('-created_date', 6),
    initialData: [],
  });

  const { data: events } = useQuery({
    queryKey: ['upcomingEvents'],
    queryFn: () => base44.entities.Event.list('date', 4),
    initialData: [],
  });

  const { data: conversations } = useQuery({
    queryKey: ['conversations', currentUser?.email],
    queryFn: () => base44.entities.Conversation.filter({ participants: currentUser.email }, '-last_message_at', 5),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  const hasProfile = myProfile && myProfile.length > 0;

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
              Welcome back{currentUser?.full_name ? `, ${currentUser.full_name.split(' ')[0]}` : ''} 👋
            </h1>
            <p className="text-muted-foreground mt-1">Your founder network at a glance</p>
          </div>
          {!hasProfile && (
            <Button onClick={() => navigate('/Profile')} className="gap-2">
              <Sparkles className="w-4 h-4" />
              Complete Your Profile
            </Button>
          )}
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Founders', count: founders?.length || 0, icon: Users, path: '/Discover', color: 'text-primary' },
          { label: 'Events', count: events?.length || 0, icon: Calendar, path: '/Events', color: 'text-chart-2' },
          { label: 'Conversations', count: conversations?.length || 0, icon: MessageCircle, path: '/Messages', color: 'text-chart-4' },
        ].map(({ label, count, icon: Icon, path, color }) => (
          <Link key={label} to={path}>
            <Card className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-3xl font-bold mt-1">{count}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl bg-secondary flex items-center justify-center ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Founders */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recently Joined Founders</h2>
          <Link to="/Discover" className="text-sm text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {founders?.slice(0, 4).map(f => (
            <FounderCard key={f.id} profile={f} />
          ))}
        </div>
        {founders?.length === 0 && (
          <Card className="p-10 text-center text-muted-foreground">No founders yet. Be the first to create a profile!</Card>
        )}
      </section>

      {/* Upcoming Events */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Upcoming Events</h2>
          <Link to="/Events" className="text-sm text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events?.slice(0, 4).map(e => (
            <EventCard key={e.id} event={e} onSelect={() => navigate(`/EventDetail?id=${e.id}`)} />
          ))}
        </div>
        {events?.length === 0 && (
          <Card className="p-10 text-center text-muted-foreground">No upcoming events. Create one to bring founders together!</Card>
        )}
      </section>
    </div>
  );
}