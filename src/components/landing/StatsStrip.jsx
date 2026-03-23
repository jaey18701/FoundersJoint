import React from 'react';
import { motion } from 'framer-motion';

const stats = [
  { value: '500+', label: 'Active Founders' },
  { value: '36', label: 'States Represented' },
  { value: '12+', label: 'Industries' },
  { value: '80+', label: 'Events Hosted' },
];

export default function StatsStrip() {
  return (
    <section className="bg-green-600 py-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <p className="text-3xl lg:text-4xl font-extrabold text-white">{s.value}</p>
              <p className="text-green-100 text-sm mt-1 font-medium">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}