import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  User,
  X,
  Calendar,
  MessageSquare,
  ArrowUpRight
} from 'lucide-react';
import { taskService } from '../services/firebaseService';
import { Task } from '../types';

export const Tasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'ongoing' | 'completed'>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    return taskService.getTasks(setTasks);
  }, []);

  const filteredTasks = tasks.filter(t => filter === 'all' ? true : t.status === filter);

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'high': return 'text-red-400 bg-red-400/5 border-red-400/20';
      case 'medium': return 'text-gold-500 bg-gold-500/5 border-gold-500/20';
      default: return 'text-blue-400 bg-blue-400/5 border-blue-400/20';
    }
  };

  const getStatusIcon = (s: string) => {
    switch (s) {
      case 'completed': return <CheckCircle2 size={16} className="text-green-500" />;
      case 'ongoing': return <Clock size={16} className="text-blue-500 animate-pulse" />;
      default: return <AlertCircle size={16} className="text-gold-500" />;
    }
  };

  return (
    <div className="space-y-12 pb-32">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <p className="text-gray-400 font-mono text-[10px] tracking-[0.4em] uppercase opacity-70">Batch Operational Directives</p>
          <h2 className="text-6xl font-display font-black tracking-tight leading-none">
            Manajemen <br />
            <span className="gold-text italic">Tugas.</span>
          </h2>
        </div>
        
        <div className="flex gap-1 p-1.5 bg-white/[0.03] border border-white/5 rounded-2xl w-fit backdrop-blur-md">
          {['all', 'pending', 'ongoing', 'completed'].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t as any)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-display font-black transition-all uppercase tracking-widest ${filter === t ? 'bg-gold-600 text-black shadow-lg shadow-gold-600/20' : 'text-gray-500 hover:text-white'}`}
            >
              {t === 'all' ? 'Semua' : t === 'pending' ? 'Antri' : t === 'ongoing' ? 'Proses' : 'Selesai'}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTasks.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => setSelectedTask(t)}
            className="group glass-card p-8 hover:border-gold-500/40 transition-all duration-500 cursor-pointer flex flex-col gap-6 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
               <ArrowUpRight size={16} className="text-gold-500" />
            </div>
            
            <div className="flex justify-between items-start">
               <div className="space-y-2">
                  <span className={`px-3 py-1 rounded-full text-[9px] font-mono border uppercase tracking-tighter ${getPriorityColor(t.priority)}`}>
                    {t.priority} priority
                  </span>
                  <h4 className="text-xl font-display font-black tracking-tight group-hover:text-gold-500 transition-colors">{t.title}</h4>
               </div>
               <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
                 {getStatusIcon(t.status)}
               </div>
            </div>

            <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 font-medium">
              {t.description}
            </p>

            <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gold-600/10 flex items-center justify-center text-gold-500 border border-gold-500/20">
                    <User size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono text-gray-500 uppercase leading-none mb-1">PIC</p>
                    <p className="text-xs font-display font-bold text-white">{t.assigneeName || 'UNASSIGNED'}</p>
                  </div>
               </div>
               <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/5 border border-red-500/10 rounded-lg">
                  <Clock size={12} className="text-red-400" />
                  <span className="text-[10px] font-mono font-bold text-red-400 uppercase">
                    {t.deadline?.seconds ? new Date(t.deadline.seconds * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '---'}
                  </span>
               </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/90 backdrop-blur-xl">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="w-full max-w-2xl bg-premium-card border-t sm:border border-white/10 rounded-t-[40px] sm:rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-white/5 bg-gold-600/5 flex justify-between items-start">
                <div>
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-mono border uppercase inline-block mb-3 ${getPriorityColor(selectedTask.priority)}`}>
                    Priority: {selectedTask.priority}
                  </span>
                  <h3 className="text-4xl font-display font-black tracking-tighter uppercase leading-none">{selectedTask.title}</h3>
                </div>
                <button 
                  onClick={() => setSelectedTask(null)}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors text-gray-500 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-10 space-y-10">
                <div className="space-y-4">
                  <p className="text-[10px] font-mono text-gold-500 uppercase tracking-[0.4em]">Detailed Instructions</p>
                  <p className="text-gray-400 text-lg leading-relaxed font-medium bg-white/[0.02] p-8 rounded-3xl border border-white/5">
                    {selectedTask.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="p-6 glass-card border-white/5 space-y-4">
                    <div className="flex items-center gap-3 text-gold-500">
                      <User size={20} />
                      <p className="text-[10px] font-mono uppercase tracking-widest">Responsibility</p>
                    </div>
                    <p className="text-xl font-display font-black">{selectedTask.assigneeName || 'Personnel Not Assigned'}</p>
                    <p className="text-xs text-gray-500 font-mono">ID Target: {selectedTask.assigneeId || 'N/A'}</p>
                  </div>

                  <div className="p-6 glass-card border-white/5 space-y-4">
                    <div className="flex items-center gap-3 text-red-500">
                      <Calendar size={20} />
                      <p className="text-[10px] font-mono uppercase tracking-widest">Deadline Manifest</p>
                    </div>
                    <p className="text-xl font-display font-black">
                      {selectedTask.deadline?.seconds ? new Date(selectedTask.deadline.seconds * 1000).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '---'}
                    </p>
                    <p className="text-xs text-gray-500 font-mono">Operation Time Limit</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5 flex gap-4">
                   <button className="flex-1 py-5 bg-white text-black font-display font-black rounded-2xl hover:bg-gold-500 transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-2">
                     <MessageSquare size={18} /> Hubungi Penanggung Jawab
                   </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {tasks.length === 0 && (
         <div className="py-40 text-center border-2 border-dashed border-white/5 rounded-[40px] bg-white/[0.01]">
            <ClipboardList className="mx-auto text-gray-800 mb-8" size={80} strokeWidth={1} />
            <div className="space-y-4">
              <p className="text-gray-500 font-mono uppercase tracking-[0.4em] text-sm italic">Mandat Array Empty</p>
              <p className="text-xs text-gray-700 uppercase font-mono tracking-widest">Initializing Task Infrastructure...</p>
            </div>
         </div>
      )}
    </div>
  );
};

