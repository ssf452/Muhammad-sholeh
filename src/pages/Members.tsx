import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Search, 
  Phone, 
  MoreVertical,
  ExternalLink
} from 'lucide-react';
import { memberService } from '../services/firebaseService';
import { Member } from '../types';

export const Members = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    return memberService.getMembers(setMembers);
  }, []);

  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase()) || 
    m.nim.includes(search)
  );

  return (
    <div className="space-y-12">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-gray-400 font-mono text-xs tracking-[0.3em] uppercase mb-4">Garda Mahawira</p>
          <h2 className="text-5xl font-display font-black tracking-tight leading-none">
            Direktori <br />
            <span className="gold-text italic">Personel.</span>
          </h2>
        </div>
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-gold-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Cari anggota..."
            className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 w-full md:w-80 focus:outline-none focus:border-gold-500/50 transition-all font-display"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredMembers.map((m, i) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="group glass-card p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="text-gray-500 hover:text-gold-500"><MoreVertical size={20} /></button>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center overflow-hidden shrink-0">
                {m.photoUrl ? (
                  <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
                ) : (
                  <Users className="text-gold-500/50" size={32} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-mono text-gold-500 uppercase tracking-widest">{m.role}</span>
                <h4 className="text-xl font-display font-bold truncate group-hover:text-gold-400 transition-colors uppercase tracking-tight">{m.name}</h4>
                <div className="flex flex-wrap gap-2 mt-2">
                   <span className="px-2 py-0.5 bg-white/5 border border-white/5 rounded text-[9px] font-mono text-gray-400 capitalize">{m.origin}</span>
                   {m.khidmahDuty && <span className="px-2 py-0.5 bg-gold-500/10 border border-gold-500/20 rounded text-[9px] font-mono text-gold-500 capitalize">{m.khidmahDuty}</span>}
                   <span className="px-2 py-0.5 bg-white/5 border border-white/5 rounded text-[9px] font-mono text-gold-500/50 uppercase">Jaz: {m.jacketSize}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <div className="w-1 h-1 rounded-full bg-gold-500/40" />
                <span className="font-mono">ID: {m.nim}</span>
              </div>
              {m.instagram && (
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <div className="w-1 h-1 rounded-full bg-gold-500/40" />
                  <span className="font-mono">IG: @{m.instagram.replace('@', '')}</span>
                </div>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-white/5 flex gap-4">
              <a 
                href={`https://wa.me/${m.whatsapp}`} 
                target="_blank" 
                rel="noreferrer"
                className="flex-1 py-3 glass-card flex items-center justify-center gap-2 text-xs font-display font-medium hover:bg-gold-500 hover:text-black transition-all"
              >
                <Phone size={14} /> HUBUNGI WA
              </a>
              <button className="p-3 glass-card hover:bg-white/10 transition-all">
                <ExternalLink size={16} className="text-gray-400" />
              </button>
            </div>
            
            {/* Tekstur Latar Belakang */}
            <div className="absolute -bottom-4 -right-4 text-white/[0.02] font-display font-black text-6xl italic select-none pointer-events-none uppercase">
              {m.role.split(' ')[0]}
            </div>
          </motion.div>
        ))}
      </div>
      
      {filteredMembers.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-gray-500 font-mono uppercase tracking-widest">Tidak ada personel yang ditemukan dalam basis data.</p>
        </div>
      )}
    </div>
  );
};

