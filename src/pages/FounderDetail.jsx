import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MapPin, MessageCircle, Globe, Linkedin, Twitter, ExternalLink } from 'lucide-react';
import IndustryBadge from '@/components/shared/IndustryBadge';
import FundingStageBadge from '@/components/shared/FundingStageBadge';
import { motion } from 'framer-motion';

export default function FounderDetail() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const profileId = urlParams.get('id');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  const { data: profiles } = useQuery({
    queryKey: ['founderDetail', profileId],
    queryFn: () => base44.entities.FounderProfile.filter({ id: profileId }),
    enabled: !!profileId,
  });

  const profile = profiles?.[0];

  const handleMessage = async () => {
    if (!currentUser || !profile) return;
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

  if (!profile) {
    return (
      <div className="p-6 lg:p-10 max-w-3xl mx-auto">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <div className="text-center py-20 text-muted-foreground">Profile not found</div>
      </div>
    );
  }

  const initials = (profile.full_name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto">
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row gap-6">
            <Avatar className="w-20 h-20 ring-4 ring-border">
              <AvatarImage src={profile.avatar_url} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{profile.full_name}</h1>
              <p className="text-primary font-medium">{profile.startup_name}</p>
              {profile.headline && <p className="text-muted-foreground mt-1">{profile.headline}</p>}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <IndustryBadge industry={profile.industry} />
                <FundingStageBadge stage={profile.funding_stage} />
                {profile.location && (
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5" /> {profile.location}
                  </span>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                {profile.user_email !== currentUser?.email && (
                  <Button onClick={handleMessage} className="gap-2">
                    <MessageCircle className="w-4 h-4" /> Message
                  </Button>
                )}
                {profile.linkedin_url && (
                  <Button variant="outline" size="icon" asChild>
                    <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer"><Linkedin className="w-4 h-4" /></a>
                  </Button>
                )}
                {profile.twitter_url && (
                  <Button variant="outline" size="icon" asChild>
                    <a href={profile.twitter_url} target="_blank" rel="noopener noreferrer"><Twitter className="w-4 h-4" /></a>
                  </Button>
                )}
                {profile.website_url && (
                  <Button variant="outline" size="icon" asChild>
                    <a href={profile.website_url} target="_blank" rel="noopener noreferrer"><Globe className="w-4 h-4" /></a>
                  </Button>
                )}
              </div>
            </div>
          </div>

          {profile.bio && (
            <div className="mt-8">
              <h2 className="font-semibold mb-2">About</h2>
              <p className="text-muted-foreground leading-relaxed">{profile.bio}</p>
            </div>
          )}

          {profile.startup_description && (
            <div className="mt-6">
              <h2 className="font-semibold mb-2">About {profile.startup_name}</h2>
              <p className="text-muted-foreground leading-relaxed">{profile.startup_description}</p>
            </div>
          )}

          {profile.looking_for?.length > 0 && (
            <div className="mt-6">
              <h2 className="font-semibold mb-2">Looking For</h2>
              <div className="flex flex-wrap gap-2">
                {profile.looking_for.map((item, i) => (
                  <Badge key={i} variant="outline">{item}</Badge>
                ))}
              </div>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}