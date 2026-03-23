import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import MentorCard from './MentorCard';
import RequestSessionDialog from './RequestSessionDialog';

const expertiseOptions = [
  'Fundraising', 'Product Strategy', 'Sales & Growth', 'Technical',
  'Marketing', 'Operations', 'Legal & Compliance', 'Hiring', 'Finance', 'B2B', 'B2C', 'Export'
];

export default function MentorDirectory({ currentUser }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [expertiseFilter, setExpertiseFilter] = useState('all');
  const [selectedMentor, setSelectedMentor] = useState(null);

  const { data: mentors, isLoading } = useQuery({
    queryKey: ['allMentors'],
    queryFn: () => base44.entities.MentorProfile.filter({ is_active: true }, '-created_date', 100),
    initialData: [],
  });

  const { data: myFounderProfile } = useQuery({
    queryKey: ['myFounderProfileForMentorship', currentUser?.email],
    queryFn: () => base44.entities.FounderProfile.filter({ user_email: currentUser.email }),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  const { data: myRequests } = useQuery({
    queryKey: ['myMentorshipRequests', currentUser?.email],
    queryFn: () => base44.entities.MentorshipRequest.filter({ mentee_email: currentUser.email }),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  const alreadyRequestedIds = useMemo(() =>
    new Set(myRequests.filter(r => ['pending','accepted'].includes(r.status)).map(r => r.mentor_profile_id)),
    [myRequests]
  );

  const filtered = useMemo(() => {
    return mentors.filter(m => {
      if (m.user_email === currentUser?.email) return false;
      if (search && !`${m.full_name} ${m.headline} ${m.company || ''} ${(m.expertise || []).join(' ')}`.toLowerCase().includes(search.toLowerCase())) return false;
      if (expertiseFilter !== 'all' && !m.expertise?.includes(expertiseFilter)) return false;
      return true;
    });
  }, [mentors, search, expertiseFilter, currentUser]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search mentors..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={expertiseFilter} onValueChange={setExpertiseFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Expertise" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Expertise</SelectItem>
            {expertiseOptions.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-64 rounded-lg" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(mentor => (
            <div key={mentor.id} className="relative">
              {alreadyRequestedIds.has(mentor.id) && (
                <div className="absolute top-3 right-3 z-10 text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full">
                  Request Sent
                </div>
              )}
              <MentorCard mentor={mentor} onRequest={setSelectedMentor} />
            </div>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center text-muted-foreground">
          <p className="text-lg font-medium">No mentors found</p>
          <p className="text-sm mt-1">Try adjusting your filters, or be the first to sign up as a mentor!</p>
        </Card>
      )}

      <RequestSessionDialog
        mentor={selectedMentor}
        currentUser={currentUser}
        founderProfile={myFounderProfile?.[0]}
        open={!!selectedMentor}
        onClose={() => setSelectedMentor(null)}
        onSent={() => queryClient.invalidateQueries({ queryKey: ['myMentorshipRequests'] })}
      />
    </div>
  );
}