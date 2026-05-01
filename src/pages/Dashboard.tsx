import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  ArrowUpRight, 
  Calendar,
  ChevronRight,
  ShieldCheck,
  Users,
  ClipboardList,
  Clock
} from 'lucide-react';
import { financeService, memberService, activityService, taskService } from '../services/firebaseService';
import { Finance, Member, Activity, Task } from '../types';
import { Link } from 'react-router-dom';

const StatCard = ({ label, value, icon: Icon, color, trend }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-card p-6 flex flex-col gap-4 group hover:border-gold-500/30 transition-all cursor-default"
  >
    <div className="flex justify-between items-start">
      <div className={`p-3 rounded-xl bg-gold-500/10 text-gold-500 transition-transform group-hover:scale-110`}>
        <Icon size={24} />
      </div>
      {trend && (
        <span className={`text-[9px] font-mono font-bold tracking-widest px-3 py-1 rounded-full ${trend > 0 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
          {trend > 0 ? 'STATUS: UP' : 'STATUS: STABLE'}
        </span>
      )}
    </div>
    <div>
      <p className="text-gray-500 text-[10px] font-mono tracking-[0.3em] uppercase mb-1">{label}</p>
      <h3 className="text-2xl font-black font-display tracking-tight text-white">{value}</h3>
    </div>
  </motion.div>
);

export const Dashboard = () => {
  const [finances, setFinances] = useState<Finance[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const unsubFinances = financeService.getFinances(setFinances);
    const unsubMembers = memberService.getMembers(setMembers);
    const unsubActivities = activityService.getActivities(setActivities);
    const unsubTasks = taskService.getTasks(setTasks);
    return () => {
      unsubFinances();
      unsubMembers();
      unsubActivities();
      unsubTasks();
    };
  }, []);

  const totalIncome = finances.filter(f => f.type === 'income').reduce((acc, f) => acc + f.amount, 0);
  const totalExpense = finances.filter(f => f.type === 'expense').reduce((acc, f) => acc + f.amount, 0);
  const balance = totalIncome - totalExpense;

  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  });

  const urgentTasks = tasks.filter(t => t.status !== 'completed').slice(0, 3);
  const upcomingActivities = activities
    .filter(a => a.date?.seconds && new Date(a.date.seconds * 1000) >= new Date())
    .sort((a, b) => (a.date?.seconds || 0) - (b.date?.seconds || 0))
    .slice(0, 2);

  return (
    <div className="space-y-16">
      {/* Hero Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-gold-500 font-mono text-[10px] tracking-[0.5em] uppercase mb-4"
          >
            Tinjauan Operasional Strategis
          </motion.p>
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-7xl font-display font-black tracking-tighter leading-none text-white"
          >
            MAHAWIRA <br />
            <span className="gold-text italic">STRATEGIUM.</span>
          </motion.h2>
        </div>
        <div className="glass-card p-6 bg-gold-600/5 border-gold-500/20 text-gold-500 flex items-center gap-4">
           <ShieldCheck size={24} className="animate-pulse" />
           <div className="font-mono">
              <p className="text-[10px] uppercase tracking-widest opacity-60 leading-none mb-1">System Health</p>
              <p className="text-sm font-bold">ALL SYSTEMS NOMINAL</p>
           </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
        <div className="xl:col-span-8 space-y-12">
           {/* Stats Grid */}
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
             <StatCard label="Kapital Bersih" value={formatter.format(balance)} icon={Wallet} trend={1} />
             <StatCard label="Total Mandat" value={tasks.length} icon={ClipboardList} />
             <StatCard label="Elite Personel" value={members.length} icon={Users} color="blue" />
           </div>

           {/* Priority Directives (Tasks) */}
           <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-display font-black flex items-center gap-3 uppercase tracking-tight">
                  <span className="w-8 h-1 bg-gold-500 rounded-full" />
                  Directives Mendesak
                </h3>
                <Link to="/tasks" className="text-[10px] font-mono text-gray-500 hover:text-gold-500 transition-colors tracking-widest">EXPAND LOGS</Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {urgentTasks.map((t, i) => (
                  <motion.div 
                    key={t.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card p-8 border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent group"
                  >
                    <div className="flex justify-between items-start mb-6">
                       <span className={`px-2 py-0.5 rounded text-[8px] font-mono border uppercase tracking-tighter ${t.priority === 'high' ? 'border-red-500/30 text-red-400 bg-red-400/5' : 'border-gold-500/30 text-gold-400 bg-gold-400/5'}`}>
                         {t.priority} priority
                       </span>
                       <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-500 group-hover:text-gold-500 transition-colors">
                          <ArrowUpRight size={14} />
                       </div>
                    </div>
                    <h4 className="text-xl font-display font-black group-hover:text-gold-500 transition-colors leading-none mb-3">{t.title}</h4>
                    <p className="text-xs text-gray-500 mb-6 line-clamp-2 italic">"{t.description}"</p>
                    <div className="flex items-center justify-between pt-6 border-t border-white/5">
                       <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gold-600/10 flex items-center justify-center text-gold-500 border border-gold-500/20 text-[9px] font-bold">
                             {t.assigneeName?.[0] || '?'}
                          </div>
                          <span className="text-[10px] font-display font-bold text-gray-400">{t.assigneeName || 'UNASSIGNED'}</span>
                       </div>
                       <div className="flex items-center gap-2 text-red-500/50">
                          <Clock size={10} />
                          <span className="text-[9px] font-mono leading-none">DUE SOON</span>
                       </div>
                    </div>
                  </motion.div>
                ))}
                {urgentTasks.length === 0 && (
                  <div className="col-span-2 py-20 text-center glass-card border-dashed border-white/10 italic text-gray-600 font-mono text-xs tracking-widest uppercase">
                    Semua mandat telah diselesaikan.
                  </div>
                )}
              </div>
           </div>

           {/* Financial Log Overview */}
           <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-display font-black flex items-center gap-3 uppercase tracking-tight">
                  <span className="w-8 h-1 bg-gold-500 rounded-full" />
                  Alokasi Finansial Terakhir
                </h3>
              </div>
              <div className="glass-card overflow-hidden bg-premium-card/50">
                {finances.slice(0, 4).map((f) => (
                  <div key={f.id} className="p-6 border-b border-white/5 last:border-0 flex items-center justify-between group hover:bg-white/[0.02] transition-colors">
                     <div className="flex items-center gap-6">
                        <div className={`p-4 rounded-xl ${f.type === 'income' ? 'bg-green-500/[0.08] text-green-500' : 'bg-red-500/[0.08] text-red-500'} group-hover:scale-105 transition-transform`}>
                           {f.type === 'income' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                        </div>
                        <div>
                           <p className="font-display font-black text-white group-hover:text-gold-500 transition-colors uppercase tracking-tight">{f.description}</p>
                           <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mt-1">Ref: {f.id.slice(0, 8)} / {f.category}</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <p className={`font-display font-black text-lg ${f.type === 'income' ? 'text-white' : 'text-gray-600 line-through'}`}>{formatter.format(f.amount)}</p>
                        <p className="text-[9px] font-mono text-gray-700">{f.date?.seconds ? new Date(f.date.seconds * 1000).toLocaleDateString() : '---'} EXECUTED</p>
                     </div>
                  </div>
                ))}
              </div>
           </div>
        </div>

        {/* Sidebar Ops */}
        <div className="xl:col-span-4 space-y-12">
           <div className="space-y-6">
              <h3 className="text-xl font-display font-black flex items-center gap-3 uppercase">
                 <Calendar className="text-gold-500" size={20} />
                 Agenda Terdekat
              </h3>
              <div className="space-y-4">
                 {upcomingActivities.map((a) => (
                   <div key={a.id} className="group relative glass-card p-6 border-white/5 overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gold-600/10 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative z-10 flex gap-6">
                         <div className="shrink-0 w-12 h-14 bg-white/5 border border-white/10 rounded-xl flex flex-col items-center justify-center font-display font-black">
                            <span className="text-[9px] font-mono text-gold-500">{a.date?.seconds ? new Date(a.date.seconds * 1000).toLocaleDateString('id-ID', { month: 'short' }) : '---'}</span>
                            <span className="text-lg leading-none">{a.date?.seconds ? new Date(a.date.seconds * 1000).getDate() : '--'}</span>
                         </div>
                         <div>
                            <h4 className="font-display font-bold group-hover:text-gold-500 transition-colors uppercase leading-tight mb-2">{a.title}</h4>
                            <p className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                               <Clock size={10} /> 08:30 WIB SCHEDULED
                            </p>
                         </div>
                      </div>
                   </div>
                 ))}
                 {upcomingActivities.length === 0 && (
                   <div className="p-10 text-center glass-card border-dashed border-white/5 italic text-gray-700 font-mono text-[10px] uppercase tracking-widest">
                      Standing by for next directive...
                   </div>
                 )}
                 <Link to="/agenda" className="w-full py-5 glass-card border-gold-500/10 text-xs font-display font-black hover:bg-gold-600 hover:text-black transition-all flex items-center justify-center gap-3 group">
                   AKSES AGENDA LENGKAP <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                 </Link>
              </div>
           </div>

           <div className="p-8 glass-card bg-gradient-to-br from-gold-600/10 to-transparent border-gold-500/20 space-y-6">
              <div className="flex items-center gap-4">
                 <div className="w-2 h-2 rounded-full bg-gold-500 animate-ping" />
                 <h4 className="font-display font-black text-xs uppercase tracking-widest">Sistem Status</h4>
              </div>
              <ul className="space-y-4">
                 <li className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-gray-500">DATABASE INTEGRITY</span>
                    <span className="text-green-500">SECURE</span>
                 </li>
                 <li className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-gray-500">ASSET ENCRYPTION</span>
                    <span className="text-green-500">ACTIVE</span>
                 </li>
                 <li className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-gray-500">COMMAND LATENCY</span>
                    <span className="text-gold-500">14MS</span>
                 </li>
              </ul>
              <div className="pt-6 border-t border-white/10">
                 <p className="text-[9px] text-gray-600 font-mono italic leading-relaxed">
                   "Kesuksesan kolektif berakar pada transparansi data dan integritas setiap personel."
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};


