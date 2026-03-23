import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import FounderCard from '@/components/shared/FounderCard';
import { industryLabels } from '@/components/shared/IndustryBadge';
import { fundingLabels } from '@/components/shared/FundingStageBadge';
import { Skeleton } from '@/components/ui/skeleton';

export default function Discover() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [fundingFilter, setFundingFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  const { data: founders, isLoading } = useQuery({
    queryKey: ['allFounders'],
    queryFn: () => base44.entities.FounderProfile.list('-created_date', 200),
    initialData: [],
  });

  const locations = useMemo(() => {
    const locs = [...new Set(founders.map(f => f.location).filter(Boolean))];
    return locs.sort();
  }, [founders]);

  const filtered = useMemo(() => {
    return founders.filter(f => {
      if (f.user_email === currentUser?.email) return false;
      if (search && !`${f.full_name} ${f.startup_name} ${f.headline || ''}`.toLowerCase().includes(search.toLowerCase())) return false;
      if (industryFilter !== 'all' && f.industry !== industryFilter) return false;
      if (fundingFilter !== 'all' && f.funding_stage !== fundingFilter) return false;
      if (locationFilter !== 'all' && f.location !== locationFilter) return false;
      return true;
    });
  }, [founders, search, industryFilter, fundingFilter, locationFilter, currentUser]);

  const handleMessage = async (profile) => {
    if (!currentUser) return;
    const existing = await base44.entities.Conversation.filter({ participants: currentUser.email });
    const conv = existing.find(c => c.participants?.includes(profile.user_email));
    if (conv) {
      navigate(`/Messages?conv=${conv.id}`);
    } else {
      const newConv = await base44.entities.Conversation.create({
        participants: [currentUser.email, profile.user_email],
        last_message: '',
        last_message_at: new Date().toISOString(),
      });
      navigate(`/Messages?conv=${newConv.id}`);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Discover Founders</h1>
        <p className="text-muted-foreground mt-1">Find and connect with startup founders near you</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name or startup..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={industryFilter} onValueChange={setIndustryFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Industry" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Industries</SelectItem>
            {Object.entries(industryLabels).filter(([k]) => k !== 'general').map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={fundingFilter} onValueChange={setFundingFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Stage" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stages</SelectItem>
            {Object.entries(fundingLabels).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={locationFilter} onValueChange={setLocationFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Location" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            {locations.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-lg" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(f => (
            <FounderCard key={f.id} profile={f} onMessage={handleMessage} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-lg font-medium">No founders found</p>
          <p className="text-sm mt-1">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}