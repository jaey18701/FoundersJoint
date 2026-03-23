import React from 'react';
import { Sparkles } from 'lucide-react';

export default function LandingFooter() {
  return (
    <footer className="bg-gray-950 border-t border-white/5 py-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-green-600 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-white font-bold text-sm">NaijaFounders</span>
        </div>
        <p className="text-gray-500 text-xs text-center">
          Built with 🇳🇬 for Nigeria's next generation of founders. © {new Date().getFullYear()} NaijaFounders.
        </p>
        <div className="flex gap-5 text-xs text-gray-500">
          <a href="#about" className="hover:text-gray-300 transition-colors">About</a>
          <a href="#news" className="hover:text-gray-300 transition-colors">News</a>
          <a href="#events" className="hover:text-gray-300 transition-colors">Events</a>
        </div>
      </div>
    </footer>
  );
}