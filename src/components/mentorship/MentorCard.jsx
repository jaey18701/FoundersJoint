import React from 'react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Linkedin, Twitter, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MentorCard({ mentor, onRequest }) {
  const initials = (mentor.full_name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <Card className="p-5 hover:shadow-lg transition-shadow duration-300 flex flex-col gap-4">
        {/* Top row */}
        <div className="flex items-start gap-4">
          <Avatar className="w-12 h-12 ring-2 ring-border shrink-0">
            <AvatarImage src={mentor.avatar_url} />
            <AvatarFallback className="bg-green-100 text-green-700 font-semibold text-sm">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground">{mentor.full_name}</h3>
            <p className="text-sm text-green-600 font-medium">{mentor.company}</p>
            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{mentor.headline}</p>
          </div>
        </div>

        {/* Bio */}
        {mentor.bio && (
          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">{mentor.bio}</p>
        )}

        {/* Expertise tags */}
        {mentor.expertise?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {mentor.expertise.slice(0, 5).map((e, i) => (
              <Badge key={i} variant="secondary" className="text-xs">{e}</Badge>
            ))}
          </div>
        )}

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {mentor.session_duration_mins || 30} min sessions
          </span>
          {mentor.years_experience && (
            <span>{mentor.years_experience}+ yrs experience</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1 border-t border-border">
          <Button className="flex-1 gap-2 bg-green-600 hover:bg-green-700 text-white" onClick={() => onRequest(mentor)}>
            <Calendar className="w-3.5 h-3.5" />
            Request Session
          </Button>
          <div className="flex gap-1">
            {mentor.linkedin_url && (
              <Button variant="ghost" size="icon" className="w-8 h-8" asChild>
                <a href={mentor.linkedin_url} target="_blank" rel="noopener noreferrer">
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
              </Button>
            )}
            {mentor.twitter_url && (
              <Button variant="ghost" size="icon" className="w-8 h-8" asChild>
                <a href={mentor.twitter_url} target="_blank" rel="noopener noreferrer">
                  <Twitter className="w-3.5 h-3.5" />
                </a>
              </Button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}