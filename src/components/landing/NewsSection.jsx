import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Loader2, RefreshCw } from 'lucide-react';

const FALLBACK_NEWS = [
  {
    title: "Moniepoint Becomes Nigeria's Latest Unicorn After $110M Raise",
    summary: "Moniepoint has raised $110M in a Series C round, becoming one of Nigeria's newest unicorns and reinforcing Lagos as a fintech powerhouse on the African continent.",
    source: "TechCabal",
    date: "Mar 2026",
    category: "Funding",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&auto=format&fit=crop",
  },
  {
    title: "Lagos Tech Hub Launches ₦500M First-Time Founder Fund",
    summary: "A new fund dedicated to supporting first-time Nigerian founders in the idea to pre-seed phase has launched with backing from local and diaspora investors.",
    source: "Nairametrics",
    date: "Feb 2026",
    category: "Ecosystem",
    image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&auto=format&fit=crop",
  },
  {
    title: "Flutterwave Expands to 10 New African Markets",
    summary: "Nigerian payments giant Flutterwave has announced expansion into 10 new African markets, opening up new opportunities for startups building cross-border commerce.",
    source: "Techpoint Africa",
    date: "Feb 2026",
    category: "Expansion",
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&auto=format&fit=crop",
  },
  {
    title: "Abuja Startup Scene Heats Up: 3 Startups Raise $2M+ in Q1",
    summary: "The Abuja startup ecosystem is gaining momentum as three startups from Nigeria's capital city close pre-seed rounds in the first quarter of 2026.",
    source: "Disrupt Africa",
    date: "Jan 2026",
    category: "Funding",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop",
  },
  {
    title: "Nigeria Ranks #1 in Africa for Mobile Startup Founding Activity",
    summary: "A new report from Briter Bridges places Nigeria at the top of African nations for new startup formation, driven by a young, mobile-first population.",
    source: "Briter Bridges",
    date: "Jan 2026",
    category: "Report",
    image: "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=600&auto=format&fit=crop",
  },
  {
    title: "Y Combinator Accepts Record 8 Nigerian Startups in W26 Batch",
    summary: "Eight Nigerian startups have been accepted into Y Combinator's Winter 2026 batch — the highest number from Nigeria in a single cohort to date.",
    source: "TechCabal",
    date: "Jan 2026",
    category: "Milestone",
    image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&auto=format&fit=crop",
  },
];

const categoryColors = {
  Funding: 'bg-green-100 text-green-700',
  Ecosystem: 'bg-blue-100 text-blue-700',
  Expansion: 'bg-purple-100 text-purple-700',
  Report: 'bg-amber-100 text-amber-700',
  Milestone: 'bg-emerald-100 text-emerald-700',
};

export default function NewsSection() {
  const [aiLoaded, setAiLoaded] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiNews, setAiNews] = useState([]);

  const fetchAINews = async () => {
    setLoadingAI(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate 6 realistic, plausible Nigerian startup ecosystem news headlines for 2026. Each should feel like a real news article about Nigerian tech, startups, funding, or founders. Return JSON array of objects with fields: title, summary (2 sentences), source (realistic Nigerian/African tech media outlet like TechCabal, Techpoint Africa, Nairametrics, Disrupt Africa), date (Month Year format), category (one of: Funding, Ecosystem, Expansion, Report, Milestone). Make the news specific, realistic and relevant to the Nigerian startup ecosystem.`,
      response_json_schema: {
        type: "object",
        properties: {
          articles: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                summary: { type: "string" },
                source: { type: "string" },
                date: { type: "string" },
                category: { type: "string" }
              }
            }
          }
        }
      }
    });
    const articles = (result?.articles || []).map((a, i) => ({
      ...a,
      image: FALLBACK_NEWS[i % FALLBACK_NEWS.length].image,
    }));
    setAiNews(articles);
    setAiLoaded(true);
    setLoadingAI(false);
  };

  const displayNews = aiLoaded ? aiNews : FALLBACK_NEWS;

  return (
    <section id="news" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-green-600 mb-3">Ecosystem News</span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900">What's happening in<br />Nigerian tech</h2>
          </div>
          <button
            onClick={fetchAINews}
            disabled={loadingAI}
            className="inline-flex items-center gap-2 text-sm font-medium text-green-600 hover:text-green-700 border border-green-200 hover:border-green-400 px-4 py-2 rounded-lg transition-colors bg-white"
          >
            {loadingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            {loadingAI ? 'Loading...' : 'Refresh with AI'}
          </button>
        </div>

        {/* Featured article */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <div className="grid lg:grid-cols-5 gap-0 rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
            <div className="lg:col-span-3">
              <img src={displayNews[0]?.image} alt="" className="w-full h-56 lg:h-full object-cover" />
            </div>
            <div className="lg:col-span-2 p-7 flex flex-col justify-center">
              <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full w-fit mb-3 ${categoryColors[displayNews[0]?.category] || 'bg-gray-100 text-gray-600'}`}>
                {displayNews[0]?.category}
              </span>
              <h3 className="text-xl font-bold text-gray-900 leading-snug">{displayNews[0]?.title}</h3>
              <p className="mt-3 text-gray-500 text-sm leading-relaxed">{displayNews[0]?.summary}</p>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs text-gray-400">{displayNews[0]?.source} · {displayNews[0]?.date}</span>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayNews.slice(1, 6).map((article, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
            >
              <img src={article.image} alt="" className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="p-5">
                <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-3 ${categoryColors[article.category] || 'bg-gray-100 text-gray-600'}`}>
                  {article.category}
                </span>
                <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">{article.title}</h3>
                <p className="text-xs text-gray-500 mt-2 line-clamp-2">{article.summary}</p>
                <p className="text-xs text-gray-400 mt-3">{article.source} · {article.date}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}