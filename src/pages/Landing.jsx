import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import LandingNav from '@/components/landing/LandingNav';
import HeroSection from '@/components/landing/HeroSection';
import StatsStrip from '@/components/landing/StatsStrip';
import AboutSection from '@/components/landing/AboutSection';
import NewsSection from '@/components/landing/NewsSection';
import EventsPreview from '@/components/landing/EventsPreview';
import CTASection from '@/components/landing/CTASection';
import LandingFooter from '@/components/landing/LandingFooter';

export default function Landing() {
  const { data: events } = useQuery({
    queryKey: ['landingEvents'],
    queryFn: () => base44.entities.Event.list('date', 3),
    initialData: [],
  });

  return (
    <div className="min-h-screen bg-white font-inter">
      <LandingNav />
      <HeroSection />
      <StatsStrip />
      <AboutSection />
      <NewsSection />
      <EventsPreview events={events} />
      <CTASection />
      <LandingFooter />
    </div>
  );
}