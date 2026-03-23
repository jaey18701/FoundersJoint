import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MapPin, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import IndustryBadge from './IndustryBadge';
import FundingStageBadge from './FundingStageBadge';
import { motion } from 'framer-motion';

export default function FounderCard({ profile, onMessage }) {
  const initials = (profile.full_name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-5 hover:shadow-lg transition-shadow duration-300 group">
        <div className="flex items-start gap-4">
          <Avatar className="w-12 h-12 ring-2 ring-border">
            <AvatarImage src={profile.avatar_url} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link to={`/FounderDetail?id=${profile.id}`} className="font-semibold text-foreground hover:text-primary transition-colors">
                  {profile.full_name}
                </Link>
                <p className="text-sm text-primary font-medium">{profile.startup_name}</p>
              </div>
              {onMessage && (
                <Button variant="ghost" size="icon" className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => onMessage(profile)}>
                  <MessageCircle className="w-4 h-4" />
                </Button>
              )}
            </div>
            {profile.headline && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{profile.headline}</p>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <IndustryBadge industry={profile.industry} />
              <FundingStageBadge stage={profile.funding_stage} />
              {profile.location && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  {profile.location}
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}