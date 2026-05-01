import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Download, 
  Share2, 
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Clock,
  Wallet,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon
} from 'lucide-react';
import { financeService, memberService } from '../services/firebaseService';
import { Finance, Member } from '../types';
import { exportToPDF } from '../lib/pdfUtils';

export const Finances = () => {
  const [finances, setFinances] = useState<Finance[]>([]);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    const unsubFin = financeService.getFinances(setFinances);
    const unsubMem = memberService.getMembers(setMembers);
    return () => {
      unsubFin();
      unsubMem();
    };
  }, []);

  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  });

  const filteredFinances = finances.filter(f => filter === 'all' ? true : f.type === filter);

  const totalIncome = finances.filter(f => f.type === 'income').reduce((acc, f) => acc + f.amount, 0);
  const totalExpense = finances.filter(f => f.type === 'expense').reduce((acc, f) => acc + f.amount, 0);
  const balance = totalIncome - totalExpense;

  const getMemberName = (id?: string) => {
    return members.find(m => m.id === id)?.name || 'Umum';
  };

  const handleShareSummaryWA = () => {
    const message = `*LAPORAN KAS BESAR MAHAWIRA*\n_Update: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}_\n\n` +
      `💰 *Total Pemasukan:* ${formatter.format(totalIncome)}\n` +
      `💸 *Total Pengeluaran:* ${formatter.format(totalExpense)}\n` +
      `--------------------------------\n` +
      `💎 *SALDO AKHIR:* ${formatter.format(balance)}\n\n` +
      `_Log lengkap dapat diakses melalui portal resmi Mahawira._`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleShareWA = (f: Finance) => {
    const dateStr = f.date?.seconds ? new Date(f.date.seconds * 1000).toLocaleDateString() : 'Unknown';
    const message = `*LOG KEUANGAN MAHAWIRA*\n\nRef: ${f.id}\nKategori: ${f.category}\nJumlah: ${formatter.format(f.amount)}\nTipe: ${f.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}\nStatus: ${f.verified ? 'Terverifikasi ✓' : 'Tertunda'}\nTanggal: ${dateStr}\n\nKeterangan: ${f.description}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="space-y-16 pb-32">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <p className="text-gray-400 font-mono text-[10px] tracking-[0.4em] uppercase opacity-70">Financial Intelligence Division</p>
          <h2 className="text-6xl font-display font-black tracking-tight leading-none text-white">
            Registri <br />
            <span className="gold-text italic">Kas Besar.</span>
          </h2>
        </div>
        <div className="flex flex-wrap gap-4">
          <button 
            onClick={handleShareSummaryWA}
            className="px-6 py-4 rounded-2xl bg-[#25D366] text-black border border-white/10 flex items-center justify-center gap-3 text-xs font-display font-black hover:scale-105 transition-all shadow-lg shadow-[#25D366]/20 uppercase tracking-widest"
          >
            <MessageSquare size={16} /> WA LAPORAN
          </button>
          <button 
            onClick={() => exportToPDF('finance-report', `Laporan_Mahawira_${new Date().toISOString().split('T')[0]}`)}
            className="px-6 py-4 glass-card border border-white/5 flex items-center justify-center gap-3 text-xs font-display font-black hover:bg-white/10 transition-all uppercase tracking-widest"
          >
            <Download size={16} /> EKSPOR PDF
          </button>
        </div>
      </section>

      {/* Ringkasan Kartu Premium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-10 border-l-4 border-l-green-500 overflow-hidden bg-gradient-to-br from-green-500/5 to-transparent relative group">
           <TrendingUpIcon className="absolute -right-8 -bottom-8 text-green-500/5 group-hover:text-green-500/10 transition-colors" size={240} />
           <p className="text-gray-500 text-[10px] font-mono tracking-[0.3em] uppercase mb-4">Inflow Capital</p>
           <h3 className="text-4xl font-display font-black tracking-tighter text-white">{formatter.format(totalIncome)}</h3>
        </div>
        <div className="glass-card p-10 border-l-4 border-l-red-500 overflow-hidden bg-gradient-to-br from-red-500/5 to-transparent relative group">
           <TrendingDownIcon className="absolute -right-8 -bottom-8 text-red-500/5 group-hover:text-red-500/10 transition-colors" size={240} />
           <p className="text-gray-500 text-[10px] font-mono tracking-[0.3em] uppercase mb-4">Outflow Allocation</p>
           <h3 className="text-4xl font-display font-black tracking-tighter text-white">{formatter.format(totalExpense)}</h3>
        </div>
        <div className="glass-card p-10 border-l-4 border-l-gold-500 overflow-hidden bg-gold-600/5 relative group">
           <div className="absolute -right-8 -bottom-8 text-gold-500/5 group-hover:text-gold-500/10 transition-colors" style={{ fontSize: '200px' }}>$</div>
           <p className="text-gold-500/70 text-[10px] font-mono tracking-[0.3em] uppercase mb-4 font-bold text-center sm:text-left">Net Assets Equilibrium</p>
           <h3 className="text-4xl font-display font-black tracking-tighter gold-text text-center sm:text-left">{formatter.format(balance)}</h3>
        </div>
      </div>

      {/* Main Container */}
      <div className="space-y-8">
        <div className="flex gap-1 p-1.5 bg-white/[0.03] border border-white/5 rounded-2xl w-fit backdrop-blur-xl">
          {[
            { label: 'Semua', value: 'all' },
            { label: 'Masuk', value: 'income' },
            { label: 'Keluar', value: 'expense' }
          ].map((t) => (
            <button
              key={t.value}
              onClick={() => setFilter(t.value as any)}
              className={`px-8 py-2.5 rounded-xl text-[10px] font-display font-black transition-all uppercase tracking-widest ${filter === t.value ? 'bg-gold-600 text-black shadow-lg shadow-gold-600/20' : 'text-gray-500 hover:text-white'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div id="finance-report" className="glass-card bg-premium-card/50 overflow-hidden border-white/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[9px] font-mono text-gray-500 tracking-[0.3em] uppercase bg-white/[0.02]">
                  <th className="p-8">Origin/Entity</th>
                  <th className="p-8">Description Manifesto</th>
                  <th className="p-8 text-right">Value Asset</th>
                  <th className="p-8">Protocol Status</th>
                  <th className="p-8 text-right">Direct Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium">
                {filteredFinances.map((f, i) => (
                  <motion.tr 
                    key={f.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="hover:bg-white/[0.03] transition-colors group"
                  >
                    <td className="p-8 min-w-[200px]">
                      <p className="text-sm font-display font-black text-white group-hover:text-gold-500 transition-colors uppercase tracking-tight">{getMemberName(f.memberId)}</p>
                      <p className="text-[10px] font-mono text-gold-500/50 mt-1 uppercase tracking-widest">{f.category}</p>
                    </td>
                    <td className="p-8 max-w-sm">
                      <p className="text-xs text-gray-400 leading-relaxed italic line-clamp-2">"{f.description}"</p>
                      <p className="text-[10px] font-mono text-gray-700 mt-2 flex items-center gap-2">
                        <Clock size={10} /> {f.date?.seconds ? new Date(f.date.seconds * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '---'}
                      </p>
                    </td>
                    <td className="p-8 text-right">
                      <span className={`font-display font-black text-lg ${f.type === 'income' ? 'text-white' : 'text-gray-600 line-through decoration-red-500/50'}`}>
                        {f.type === 'income' ? '+' : '-'}{formatter.format(f.amount)}
                      </span>
                    </td>
                    <td className="p-8">
                      {f.verified ? (
                        <div className="flex items-center gap-2 text-[9px] font-mono text-green-500 border border-green-500/20 bg-green-500/5 w-fit px-3 py-1 rounded-full">
                          <CheckCircle2 size={10} /> VERIFIED
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-[9px] font-mono text-gold-500/50 border border-gold-500/10 bg-gold-500/5 w-fit px-3 py-1 rounded-full">
                          <AlertCircle size={10} /> PENDING
                        </div>
                      )}
                    </td>
                    <td className="p-8 text-right">
                      <button 
                        onClick={() => handleShareWA(f)}
                        className="p-3 bg-white/5 text-gray-500 hover:text-gold-500 hover:bg-gold-500/10 rounded-xl transition-all"
                        title="Forward to WhatsApp"
                      >
                        <Share2 size={18} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredFinances.length === 0 && (
            <div className="py-40 text-center bg-white/[0.01]">
              <Wallet className="mx-auto text-gray-800 mb-8" size={80} strokeWidth={1} />
              <p className="text-gray-600 font-mono text-xs uppercase tracking-[0.5em] italic">No transaction records detected.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


const TrendingUp = ({ className, size }: { className?: string, size?: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
    <polyline points="17 6 23 6 23 12"></polyline>
  </svg>
);

const TrendingDown = ({ className, size }: { className?: string, size?: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
    <polyline points="17 18 23 18 23 12"></polyline>
  </svg>
);

