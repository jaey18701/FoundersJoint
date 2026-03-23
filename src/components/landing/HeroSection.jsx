import React from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowRight, MapPin } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gray-950">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1588783898455-1df5bc33ab83?w=1800&auto=format&fit=crop&q=80')" }}
      />
      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-950/90 via-gray-900/80 to-green-950/70" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-950/60 via-transparent to-transparent" />

      {/* Nigerian flag stripe accent */}
      <div className="absolute left-0 top-0 h-full w-1.5 flex flex-col">
        <div className="flex-1 bg-green-600" />
        <div className="flex-1 bg-white" />
        <div className="flex-1 bg-green-600" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 pt-24 pb-20">
        <div className="max-w-3xl">
          {/* Location pill */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <MapPin className="w-3.5 h-3.5 text-green-400" />
            Built for Nigerian Founders
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight">
            Where Nigeria's{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
              Next Unicorns
            </span>{' '}
            Connect
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-white/70 leading-relaxed max-w-2xl">
            NaijaFounders is the community for first-time Nigerian startup founders — connect by city, industry, and funding stage. Find your co-founder, your mentor, your next investor.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => base44.auth.redirectToLogin()}
              className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-semibold px-7 py-3.5 rounded-xl text-base transition-all shadow-lg shadow-green-900/40"
            >
              Join Free Today <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#about"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-semibold px-7 py-3.5 rounded-xl text-base transition-all"
            >
              Learn More
            </a>
          </div>

          {/* Social proof */}
          <div className="mt-12 flex items-center gap-3">
            <div className="flex -space-x-2">
              {[
                'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=80&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1506863530036-1efedda6dd06?w=80&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&auto=format&fit=crop',
              ].map((src, i) => (
                <img key={i} src={src} alt="" className="w-9 h-9 rounded-full border-2 border-gray-950 object-cover" />
              ))}
            </div>
            <p className="text-sm text-white/60">
              <span className="text-white font-semibold">500+</span> founders already building
            </p>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />
    </section>
  );
}