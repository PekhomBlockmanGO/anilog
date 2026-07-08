import React from 'react';
import { Tv, CheckCircle2, Star, Clock, Trash2, Calendar } from 'lucide-react';
import { useAnime } from '../context/AnimeContext';

export const DashboardStats = () => {
  const { entries } = useAnime();

  const total = entries.length;
  const completed = entries.filter(e => e.status === 'completed').length;
  const onHold = entries.filter(e => e.status === 'on-hold').length;
  const dropped = entries.filter(e => e.status === 'dropped').length;
  const planned = entries.filter(e => e.status === 'planned').length;
  
  const ratedEntries = entries.filter(e => typeof e.rating === 'number');
  const avgRating = ratedEntries.length 
    ? (ratedEntries.reduce((acc, curr) => acc + curr.rating, 0) / ratedEntries.length).toFixed(1)
    : '-';

  return (
    <div className="flex flex-row lg:flex-col flex-wrap lg:flex-nowrap gap-6 p-6 bg-white/5 border border-white/10 rounded-3xl glass-card w-full lg:w-64 flex-shrink-0 shadow-lg justify-center lg:justify-start">
      <h3 className="text-white/30 text-xs font-black uppercase tracking-widest hidden lg:block mb-2">Your Stats</h3>
      
      <div className="flex items-center gap-4">
        <div className="p-3 bg-blue-500/10 rounded-2xl shadow-inner"><Tv className="w-5 h-5 text-blue-400" /></div>
        <div className="flex flex-col">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wide">Total</span>
          <strong className="text-white text-xl leading-none mt-1">{total}</strong>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="p-3 bg-emerald-500/10 rounded-2xl shadow-inner"><CheckCircle2 className="w-5 h-5 text-emerald-400" /></div>
        <div className="flex flex-col">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wide">Completed</span>
          <strong className="text-white text-xl leading-none mt-1">{completed}</strong>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="p-3 bg-primary/10 rounded-2xl shadow-inner"><Star className="w-5 h-5 text-primary fill-primary/20" /></div>
        <div className="flex flex-col">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wide">Avg Rating</span>
          <strong className="text-white text-xl leading-none mt-1">{avgRating}</strong>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="p-3 bg-yellow-500/10 rounded-2xl shadow-inner"><Clock className="w-5 h-5 text-yellow-400" /></div>
        <div className="flex flex-col">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wide">On Hold</span>
          <strong className="text-white text-xl leading-none mt-1">{onHold}</strong>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="p-3 bg-red-500/10 rounded-2xl shadow-inner"><Trash2 className="w-5 h-5 text-red-400" /></div>
        <div className="flex flex-col">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wide">Dropped</span>
          <strong className="text-white text-xl leading-none mt-1">{dropped}</strong>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="p-3 bg-violet-500/10 rounded-2xl shadow-inner"><Calendar className="w-5 h-5 text-violet-400" /></div>
        <div className="flex flex-col">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wide">Planned</span>
          <strong className="text-white text-xl leading-none mt-1">{planned}</strong>
        </div>
      </div>
    </div>
  );
};
