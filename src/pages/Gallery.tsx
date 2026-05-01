import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, 
  Calendar, 
  Maximize2
} from 'lucide-react';
import { activityService } from '../services/firebaseService';
import { Activity } from '../types';

export const Gallery = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  useEffect(() => {
    return activityService.getActivities(setActivities);
  }, []);

  return (
    <div className="space-y-12 pb-32">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-gray-400 font-mono text-xs tracking-[0.3em] uppercase mb-4">Arsip Visual</p>
          <h2 className="text-5xl font-display font-black tracking-tight leading-none">
            Kronik <br />
            <span className="gold-text italic">Warisan.</span>
          </h2>
        </div>
      </section>

      <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
        {activities.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="break-inside-avoid"
          >
            <div 
              onClick={() => setSelectedActivity(a)}
              className="group relative glass-card overflow-hidden cursor-pointer"
            >
              <div className="aspect-auto">
                {a.images?.[0] ? (
                  <img src={a.images[0]} alt={a.title} className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700" />
                ) : (
                  <div className="w-full h-48 bg-white/5 flex items-center justify-center text-gray-700 italic font-mono text-xs text-center border-2 border-dashed border-white/5 m-4 rounded-xl">TIDAK ADA MEDIA</div>
                )}
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-mono text-gold-500 uppercase tracking-widest">
                    {a.date?.seconds ? new Date(a.date.seconds * 1000).toLocaleDateString('id-ID') : '---'}
                  </span>
                  <div className="p-2 rounded-full border border-white/10 group-hover:bg-gold-500 group-hover:border-gold-500 transition-all duration-500 group-hover:text-black">
                    <Maximize2 size={12} />
                  </div>
                </div>
                <h4 className="text-lg font-display font-bold leading-tight group-hover:text-gold-400 transition-colors">{a.title}</h4>
                <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">{a.description}</p>
              </div>
              
              <div className="absolute inset-0 bg-gold-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedActivity && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedActivity(null)}
              className="absolute inset-0 bg-black/95 backdrop-blur-3xl" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-6xl aspect-video lg:aspect-[21/9] glass-card overflow-hidden flex flex-col lg:flex-row shadow-2xl shadow-gold-500/10"
            >
              <div className="lg:flex-1 bg-black relative flex items-center justify-center overflow-hidden">
                {selectedActivity.images?.[0] ? (
                  <img src={selectedActivity.images[0]} className="max-w-full max-h-full object-contain" alt="" />
                ) : (
                  <span className="font-mono text-sm text-gray-800 italic">Pratinjau media tidak tersedia</span>
                )}
                <button 
                  onClick={() => setSelectedActivity(null)}
                  className="absolute top-6 left-6 p-4 glass-card hover:bg-white/10 transition-all lg:hidden"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="w-full lg:w-96 p-8 lg:p-12 space-y-8 overflow-y-auto bg-premium-card border-l border-white/5">
                <button 
                  onClick={() => setSelectedActivity(null)}
                  className="hidden lg:flex ml-auto p-4 glass-card hover:border-gold-500/50 text-gray-500 hover:text-gold-500 transition-all font-mono text-xs uppercase"
                >
                  TUTUP [ESC]
                </button>
                <div>
                  <span className="text-xs font-mono text-gold-500 uppercase tracking-[0.4em]">Rekam Aktivitas</span>
                  <h3 className="text-3xl font-display font-black tracking-tight mt-2">{selectedActivity.title}</h3>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-4 text-gray-400">
                    <Calendar size={18} className="text-gold-500" />
                    <span className="text-sm font-mono">{selectedActivity.date?.seconds ? new Date(selectedActivity.date.seconds * 1000).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '---'}</span>
                  </div>
                  <div className="flex items-center gap-4 text-gray-400">
                    <MapPin size={18} className="text-gold-500" />
                    <span className="text-sm font-mono uppercase tracking-widest">Lokasi Operasional</span>
                  </div>
                </div>

                <div className="h-px bg-white/5" />

                <p className="text-sm text-gray-400 leading-relaxed italic">
                  {selectedActivity.description}
                </p>

                {selectedActivity.images.length > 1 && (
                  <div className="space-y-4">
                     <p className="text-[10px] font-mono text-gray-600 uppercase tracking-widest">Media Tambahan</p>
                     <div className="grid grid-cols-4 gap-2">
                        {selectedActivity.images.slice(1).map((img, i) => (
                           <div key={i} className="aspect-square glass-card overflow-hidden">
                              <img src={img} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all" alt="" />
                           </div>
                        ))}
                     </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {activities.length === 0 && (
         <div className="py-40 text-center">
            <p className="text-gray-500 font-mono uppercase tracking-widest opacity-50">Arsip saat ini sedang kosong. Menunggu asupan media...</p>
         </div>
      )}
    </div>
  );
};


const X = ({ size, className }: any) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M18 6 6 18"></path>
    <path d="m6 6 12 12"></path>
  </svg>
);
