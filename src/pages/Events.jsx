import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Plus, Search } from 'lucide-react';
import EventCard from '@/components/shared/EventCard';
import { eventTypeLabels } from '@/components/shared/EventCard';
import { industryLabels } from '@/components/shared/IndustryBadge';
import CreateEventDialog from '@/components/events/CreateEventDialog';
import { Skeleton } from '@/components/ui/skeleton';

export default function Events() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  const queryClient = useQueryClient();

  const { data: events, isLoading } = useQuery({
    queryKey: ['allEvents'],
    queryFn: () => base44.entities.Event.list('date', 200),
    initialData: [],
  });

  const filtered = useMemo(() => {
    return events.filter(e => {
      if (search && !`${e.title} ${e.description || ''} ${e.location || ''}`.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter !== 'all' && e.event_type !== typeFilter) return false;
      return true;
    });
  }, [events, search, typeFilter]);

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Events</h1>
          <p className="text-muted-foreground mt-1">Discover and attend founder meetups and workshops</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Create Event
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search events..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Event Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {Object.entries(eventTypeLabels).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-lg" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(e => (
            <EventCard key={e.id} event={e} onSelect={() => navigate(`/EventDetail?id=${e.id}`)} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-lg font-medium">No events found</p>
          <p className="text-sm mt-1">Create the first one!</p>
        </div>
      )}

      <CreateEventDialog open={showCreate} onClose={() => setShowCreate(false)} currentUser={currentUser} onCreated={() => queryClient.invalidateQueries({ queryKey: ['allEvents'] })} />
    </div>
  );
}