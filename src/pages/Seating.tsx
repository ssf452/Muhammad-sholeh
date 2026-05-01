import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Info, ArrowRight } from 'lucide-react';
import { memberService } from '../services/firebaseService';
import { Member } from '../types';

export const Seating = () => {
  const [members, setMembers] = useState<Member[]>([]);
  
  useEffect(() => {
    return memberService.getMembers((data) => {
      // Urutkan berdasarkan nama atau NIM secara default
      setMembers(data.sort((a, b) => a.name.localeCompare(b.name)));
    });
  }, []);

  // Simulasi denah tempat duduk (misal 5 kolom)
  const columns = 5;
  const rows = Math.ceil(members.length / columns);

  return (
    <div className="space-y-12 pb-32">
      <section className="text-center space-y-4">
        <p className="text-gray-400 font-mono text-xs tracking-[0.3em] uppercase">Protokol Wisuda Mahawira</p>
        <h2 className="text-5xl font-display font-black tracking-tight leading-none">
          Tata Letak <br />
          <span className="gold-text italic">Tempat Duduk.</span>
        </h2>
      </section>

      <div className="glass-card p-12 overflow-x-auto">
        {/* Stage Visualization */}
        <div className="w-full max-w-4xl mx-auto mb-20">
           <div className="w-full h-12 bg-gold-600/20 border border-gold-500 rounded-t-3xl flex items-center justify-center">
              <span className="text-[10px] font-mono font-bold tracking-[0.6em] text-gold-500 uppercase">PANGGUNG UTAMA / STAGE</span>
           </div>
           <div className="w-full h-4 bg-gradient-to-b from-gold-600/10 to-transparent" />
        </div>

        {/* Seating Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 max-w-6xl mx-auto">
          {members.map((m, i) => (
            <motion.div 
              key={m.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02 }}
              className="aspect-square glass-card p-3 flex flex-col items-center justify-center text-center group hover:border-gold-500 transition-all border-dashed"
            >
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-mono text-gold-500 border border-gold-500/20 mb-2 group-hover:bg-gold-500 group-hover:text-black transition-colors">
                {String(i + 1).padStart(2, '0')}
              </div>
              <p className="text-[9px] font-display font-bold uppercase line-clamp-2 leading-tight">{m.name}</p>
              <p className="text-[8px] text-gray-600 font-mono mt-1 mt-auto">{m.nim}</p>
            </motion.div>
          ))}
          
          {/* Empty Seats */}
          {Array.from({ length: (rows * columns) - members.length }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square glass-card bg-white/[0.02] border-dashed border-white/5 opacity-30" />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="glass-card p-8 flex items-start gap-4">
            <Info className="text-gold-500 shrink-0" size={20} />
            <div>
               <h4 className="font-display font-bold text-sm uppercase">Sistem Penomoran</h4>
               <p className="text-xs text-gray-500 mt-2 leading-relaxed">Nomor kursi diurutkan berdasarkan abjad nama untuk memudahkan verifikasi saat kehadiran.</p>
            </div>
         </div>
         <div className="glass-card p-8 flex items-start gap-4">
            <MapPin className="text-gold-500 shrink-0" size={20} />
            <div>
               <h4 className="font-display font-bold text-sm uppercase">Lokasi Ruangan</h4>
               <p className="text-xs text-gray-500 mt-2 leading-relaxed">Konfigurasi ini disesuaikan dengan kapasitas aula utama. Harap menempati posisi yang ditandai.</p>
            </div>
         </div>
         <div className="glass-card p-8 flex items-start gap-4">
            <ArrowRight className="text-gold-500 shrink-0" size={20} />
            <div>
               <h4 className="font-display font-bold text-sm uppercase">Pembaruan Rutin</h4>
               <p className="text-xs text-gray-500 mt-2 leading-relaxed">Data tata letak diperbarui secara real-time oleh admin sekretariat angkatan.</p>
            </div>
         </div>
      </div>
    </div>
  );
};
