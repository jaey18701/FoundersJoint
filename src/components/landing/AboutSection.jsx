import React from 'react';
import { motion } from 'framer-motion';
import { Users, MessageCircle, Calendar, TrendingUp } from 'lucide-react';

const features = [
  {
    icon: Users,
    title: 'Discover Fellow Founders',
    desc: 'Filter by city (Lagos, Abuja, Port Harcourt & more), industry, and funding stage to find founders building in your space.',
    color: 'bg-green-50 text-green-600',
  },
  {
    icon: MessageCircle,
    title: 'Direct Messaging',
    desc: 'Skip the LinkedIn DM queue. Message founders directly, introduce yourself, and start building real relationships.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: Calendar,
    title: 'Founder Events',
    desc: 'From Lagos pitch nights to virtual workshops, discover and attend events built for the Nigerian startup ecosystem.',
    color: 'bg-teal-50 text-teal-600',
  },
  {
    icon: TrendingUp,
    title: 'Ecosystem Insights',
    desc: 'Stay up to date with Nigerian startup news, funding rounds, acquisitions, and ecosystem developments.',
    color: 'bg-green-50 text-green-700',
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-green-600 mb-4">What We're Building</span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight">
              The network Nigeria's startup founders deserve
            </h2>
            <p className="mt-5 text-gray-500 text-lg leading-relaxed">
              Nigeria has one of the most vibrant startup ecosystems in Africa — but first-time founders often build in isolation. NaijaFounders bridges that gap with a community platform designed for the unique challenges and opportunities of building in Nigeria.
            </p>
            <div className="mt-8 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-green-600 flex items-center justify-center mt-0.5 shrink-0">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
                <p className="text-gray-600">Connect with founders across Lagos, Abuja, Port Harcourt, Kano, and beyond</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-green-600 flex items-center justify-center mt-0.5 shrink-0">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
                <p className="text-gray-600">Find co-founders, mentors, and early customers who understand the Nigerian market</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-green-600 flex items-center justify-center mt-0.5 shrink-0">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
                <p className="text-gray-600">Stay current with funding news, events, and ecosystem updates</p>
              </div>
            </div>

            <button
              onClick={() => { window.location.href = '/Dashboard'; }}
              className="mt-10 inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors"
            >
              Explore the Platform →
            </button>
          </motion.div>

          {/* Right — feature grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-5 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className={`w-10 h-10 rounded-xl ${f.color} flex items-center justify-center mb-4`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}