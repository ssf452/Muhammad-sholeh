import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  ChevronRight,
  Bell,
  CalendarCheck
} from 'lucide-react';
import { activityService } from '../services/firebaseService';
import { Activity } from '../types';

export const Agenda = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [upcoming, setUpcoming] = useState<Activity[]>([]);

  useEffect(() => {
    return activityService.getActivities((data) => {
      const now = new Date();
      // Sort with defensive check
      const sorted = [...data].sort((a, b) => {
        const dateA = a.date?.seconds || 0;
        const dateB = b.date?.seconds || 0;
        return dateA - dateB;
      });
      
      // Filter for future or recent events
      const future = sorted.filter(a => {
        if (!a.date?.seconds) return false;
        const eventDate = new Date(a.date.seconds * 1000);
        return eventDate >= new Date(now.setHours(0,0,0,0));
      });
      
      setUpcoming(future);
      setActivities(sorted);
    });
  }, []);

  return (
    <div className="space-y-16 pb-32">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="space-y-4">
          <p className="text-gold-500 font-mono text-[10px] tracking-[0.5em] uppercase font-bold">Planned Operations</p>
          <h2 className="text-7xl font-display font-black tracking-tight leading-none">
            Agenda <br />
            <span className="gold-text italic">Kegiatan.</span>
          </h2>
        </div>
        <div className="glass-card p-6 border-gold-500/20 bg-gold-600/5 flex items-center gap-6">
           <div className="p-4 bg-gold-600 rounded-2xl text-black">
              <CalendarCheck size={24} />
           </div>
           <div>
              <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">Total Operasional</p>
              <p className="text-2xl font-display font-black">{upcoming.length} Agenda Mendatang</p>
           </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Timeline View */}
        <div className="lg:col-span-8 space-y-8">
           {upcoming.length > 0 ? (
             <div className="space-y-8 relative">
               <div className="absolute left-8 top-10 bottom-10 w-px bg-gradient-to-b from-gold-500/50 via-white/10 to-transparent hidden md:block" />
               
               {upcoming.map((item, i) => (
                 <motion.div 
                   key={item.id}
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: i * 0.1 }}
                   className="relative flex flex-col md:flex-row gap-8 group"
                 >
                   <div className="md:w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center justify-center shrink-0 group-hover:border-gold-500/50 transition-colors bg-premium-card z-10">
                      <span className="text-[10px] font-mono text-gold-500 font-bold uppercase">
                        {item.date?.seconds ? new Date(item.date.seconds * 1000).toLocaleDateString('id-ID', { month: 'short' }) : '---'}
                      </span>
                      <span className="text-xl font-display font-black">
                        {item.date?.seconds ? new Date(item.date.seconds * 1000).getDate() : '--'}
                      </span>
                   </div>

                   <div className="flex-1 glass-card p-8 group-hover:bg-white/[0.03] transition-all border-white/5">
                      <div className="flex flex-col md:flex-row justify-between gap-6 mb-6">
                         <div className="space-y-2">
                            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Deployment Objective</span>
                            <h3 className="text-2xl font-display font-black tracking-tight group-hover:text-gold-500 transition-colors uppercase">{item.title}</h3>
                         </div>
                         <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-xs font-mono text-gold-500/70 border border-gold-500/20 px-3 py-1.5 rounded-lg bg-gold-500/5">
                               <Clock size={14} />
                               <span>08:00 WIB</span>
                            </div>
                         </div>
                      </div>

                      <p className="text-gray-500 text-sm leading-relaxed mb-8 border-l-2 border-gold-500/20 pl-6 italic font-medium">
                        {item.description}
                      </p>

                      <div className="flex items-center justify-between pt-6 border-t border-white/5">
                         <div className="flex items-center gap-4 text-gray-400">
                           <MapPin size={16} className="text-gold-500" />
                           <span className="text-[10px] font-mono uppercase tracking-widest">Markas Pusat Mahawira / Venue TBA</span>
                         </div>
                         <button className="p-3 rounded-xl bg-white/5 hover:bg-gold-600 hover:text-black transition-all">
                            <ChevronRight size={18} />
                         </button>
                      </div>
                   </div>
                 </motion.div>
               ))}
             </div>
           ) : (
             <div className="py-32 text-center border-2 border-dashed border-white/5 rounded-[40px]">
                <CalendarIcon className="mx-auto text-gray-800 mb-6" size={64} />
                <p className="text-gray-500 font-mono text-xs uppercase tracking-widest leading-relaxed">No upcoming directives synchronized.<br/>Standing by for admin protocol...</p>
             </div>
           )}
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-4 space-y-8">
           <div className="glass-card p-8 border-gold-500/10 bg-gradient-to-br from-gold-500/5 to-transparent">
              <div className="flex items-center gap-4 mb-8">
                 <Bell className="text-gold-500 animate-bounce" size={20} />
                 <h4 className="font-display font-black text-sm uppercase tracking-widest">Pemberitahuan</h4>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed font-medium">
                Semua agenda di atas bersifat mengikat bagi seluruh anggota angkatan Mahawira. Perubahan jadwal akan diinfokan melalui kanal WhatsApp resmi.
              </p>
           </div>

           <div className="space-y-4">
              <p className="text-[10px] font-mono text-gray-600 uppercase tracking-widest ml-4">Past Operations Log</p>
              <div className="space-y-3">
                 {activities.filter(a => a.date?.seconds && new Date(a.date.seconds * 1000) < new Date()).slice(0, 3).map(a => (
                   <div key={a.id} className="p-4 glass-card border-white/5 flex items-center justify-between opacity-60 hover:opacity-100 transition-opacity">
                      <div className="space-y-1">
                        <p className="text-[9px] font-mono text-gray-500">{new Date(a.date!.seconds * 1000).toLocaleDateString()}</p>
                        <p className="text-xs font-display font-bold uppercase">{a.title}</p>
                      </div>
                      <div className="w-2 h-2 rounded-full bg-gray-500" />
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
