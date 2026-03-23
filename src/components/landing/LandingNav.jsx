import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Menu, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    base44.auth.isAuthenticated().then(setAuthed);
  }, []);

  const links = [
    { label: 'About', href: '#about' },
    { label: 'News', href: '#news' },
    { label: 'Events', href: '#events' },
  ];

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
      scrolled ? "bg-white/95 backdrop-blur-md shadow-sm" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className={cn("font-bold text-lg tracking-tight", scrolled ? "text-gray-900" : "text-white")}>
            NaijaFounders
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map(l => (
            <a
              key={l.label}
              href={l.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-green-500",
                scrolled ? "text-gray-600" : "text-white/80"
              )}
            >
              {l.label}
            </a>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          {authed ? (
            <Link
              to="/Dashboard"
              className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              Go to App →
            </Link>
          ) : (
            <>
              <button
                onClick={() => base44.auth.redirectToLogin()}
                className={cn(
                  "text-sm font-medium transition-colors",
                  scrolled ? "text-gray-600 hover:text-gray-900" : "text-white/80 hover:text-white"
                )}
              >
                Sign In
              </button>
              <button
                onClick={() => base44.auth.redirectToLogin()}
                className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
              >
                Join the Network
              </button>
            </>
          )}
        </div>

        {/* Mobile menu */}
        <button className={cn("md:hidden", scrolled ? "text-gray-900" : "text-white")} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-4 space-y-3">
          {links.map(l => (
            <a key={l.label} href={l.href} className="block text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>
              {l.label}
            </a>
          ))}
          <button
            onClick={() => base44.auth.redirectToLogin()}
            className="w-full bg-green-600 text-white text-sm font-semibold py-2.5 rounded-lg mt-2"
          >
            Join the Network
          </button>
        </div>
      )}
    </nav>
  );
}