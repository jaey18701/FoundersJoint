import React from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { ArrowRight, Zap, Shield, Globe } from 'lucide-react';

const perks = [
  { icon: Zap, text: 'Free to join — always' },
  { icon: Globe, text: 'For Nigerian founders worldwide' },
  { icon: Shield, text: 'Verified founder community' },
];

export default function CTASection() {
  return (
    <section className="relative py-28 bg-gray-950 overflow-hidden">
      {/* Nigerian flag stripes */}
      <div className="absolute top-0 left-0 right-0 h-1.5 flex">
        <div className="flex-1 bg-green-600" />
        <div className="flex-1 bg-white" />
        <div className="flex-1 bg-green-600" />
      </div>

      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-green-600/10 blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-green-400 mb-4">Join Today</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            Ready to build Nigeria's future — together?
          </h2>
          <p className="mt-5 text-gray-400 text-lg max-w-xl mx-auto">
            Join hundreds of founders already connecting, collaborating, and building the next generation of Nigerian startups.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => base44.auth.redirectToLogin()}
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold px-8 py-4 rounded-xl text-base transition-all shadow-lg shadow-green-900/30"
            >
              Create Your Free Profile <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-8">
            {perks.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-gray-400 text-sm">
                <Icon className="w-4 h-4 text-green-400" />
                {text}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}