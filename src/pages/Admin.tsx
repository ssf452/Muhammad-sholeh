import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  X,
  CreditCard,
  UserPlus,
  Camera,
  Save,
  AlertTriangle,
  Upload,
  ClipboardList
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { memberService, financeService, activityService, taskService } from '../services/firebaseService';
import { Member } from '../types';

export const Admin = () => {
  const [activeTab, setActiveTab] = useState<'members' | 'finances' | 'activities' | 'tasks'>('members');
  const [members, setMembers] = useState<Member[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // States Formulir
  const [memberForm, setMemberForm] = useState({ 
    name: '', 
    nim: '', 
    role: 'Anggota', 
    whatsapp: '', 
    photoUrl: '', 
    origin: '', 
    instagram: '', 
    jacketSize: 'L',
    khidmahDuty: '',
    status: 'active' as const 
  });
  const [financeForm, setFinanceForm] = useState({ memberId: '', amount: 0, type: 'income' as const, category: 'Iuran', description: '', date: new Date().toISOString().split('T')[0], verified: true });
  const [activityForm, setActivityForm] = useState({ title: '', description: '', date: new Date().toISOString().split('T')[0], images: [] as string[] });
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assigneeId: '', assigneeName: '', deadline: new Date().toISOString().split('T')[0], priority: 'medium' as const, status: 'pending' as const });

  useEffect(() => {
    return memberService.getMembers(setMembers);
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMemberForm({ ...memberForm, photoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    await memberService.addMember(memberForm);
    setModalOpen(false);
    setMemberForm({ name: '', nim: '', role: 'Anggota', whatsapp: '', photoUrl: '', origin: '', instagram: '', jacketSize: 'L', status: 'active' });
  };

  const handleAddFinance = async (e: React.FormEvent) => {
    e.preventDefault();
    await financeService.addFinance(financeForm);
    setModalOpen(false);
    setFinanceForm({ memberId: '', amount: 0, type: 'income', category: 'Iuran', description: '', date: new Date().toISOString().split('T')[0], verified: true });
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    await activityService.addActivity(activityForm);
    setModalOpen(false);
    setActivityForm({ title: '', description: '', date: new Date().toISOString().split('T')[0], images: [] });
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const member = members.find(m => m.id === taskForm.assigneeId);
    await taskService.addTask({ ...taskForm, assigneeName: member?.name || '' });
    setModalOpen(false);
    setTaskForm({ title: '', description: '', assigneeId: '', assigneeName: '', deadline: new Date().toISOString().split('T')[0], priority: 'medium', status: 'pending' });
  };

  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);

      if (activeTab === 'members') {
        const membersToImport = data as any[];
        for (const item of membersToImport) {
          await memberService.addMember({
            name: item.Nama || item.name || '',
            nim: String(item.NIM || item.nim || ''),
            role: item.Peran || item.role || 'Anggota',
            whatsapp: String(item.WhatsApp || item.whatsapp || ''),
            photoUrl: item.Foto || item.photoUrl || '',
            origin: item.Asal || item.origin || '',
            instagram: item.Instagram || item.instagram || '',
            jacketSize: item.Ukuran || item.jacketSize || 'L',
            khidmahDuty: item.Khidmah || item.khidmahDuty || '',
            status: 'active'
          });
        }
      } else if (activeTab === 'finances') {
        const financesToImport = data as any[];
        for (const item of financesToImport) {
          // Find member id by name or nim if available
          const member = members.find(m => m.name === item.Nama || m.nim === item.NIM);
          await financeService.addFinance({
            memberId: member?.id || '',
            amount: Number(item.Jumlah || item.amount || 0),
            type: (item.Tipe || item.type || 'income').toLowerCase() as any,
            category: item.Kategori || item.category || 'Lainnya',
            description: item.Keterangan || item.description || '',
            date: item.Tanggal || item.date || new Date().toISOString().split('T')[0],
            verified: true
          });
        }
      }
      
      alert(`Berhasil mengimpor ${data.length} data ke ${activeTab}`);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-12 pb-32">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-gray-400 font-mono text-xs tracking-[0.3em] uppercase mb-4">Kendali & Kontrol</p>
          <h2 className="text-5xl font-display font-black tracking-tight leading-none">
            Sanctum <br />
            <span className="gold-text italic">Admin.</span>
          </h2>
        </div>
        <div className="flex flex-wrap gap-4">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleExcelImport} 
            className="hidden" 
            accept=".xlsx, .xls, .csv" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-4 border border-white/10 hover:border-gold-500/50 glass-card text-gray-400 hover:text-gold-500 font-display font-bold rounded-2xl transition-all flex items-center gap-2"
          >
            <Upload size={18} /> IMPOR EXCEL
          </button>
          <button 
            onClick={() => setModalOpen(true)}
            className="px-8 py-4 bg-gold-600 hover:bg-gold-500 text-black font-display font-black rounded-2xl transition-all shadow-xl shadow-gold-600/30 flex items-center gap-2"
          >
            <Plus size={20} /> INISIALISASI DATA
          </button>
        </div>
      </section>

      {/* Tabs Kontrol */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button 
          onClick={() => setActiveTab('members')}
          className={`p-8 glass-card border-l-4 transition-all text-left ${activeTab === 'members' ? 'border-l-gold-500 bg-gold-500/5' : 'border-l-white/5 opacity-50'}`}
        >
          <UserPlus className="mb-4 text-gold-500" />
          <h4 className="font-display font-bold">Manajemen Personel</h4>
          <p className="text-xs text-gray-500 mt-1 uppercase font-mono">Modifikasi Basis Anggota</p>
        </button>
        <button 
          onClick={() => setActiveTab('finances')}
          className={`p-8 glass-card border-l-4 transition-all text-left ${activeTab === 'finances' ? 'border-l-gold-500 bg-gold-500/5' : 'border-l-white/5 opacity-50'}`}
        >
          <CreditCard className="mb-4 text-gold-500" />
          <h4 className="font-display font-bold">Buku Kas Utama</h4>
          <p className="text-xs text-gray-500 mt-1 uppercase font-mono">Verifikasi Alur Transaksi</p>
        </button>
        <button 
          onClick={() => setActiveTab('activities')}
          className={`p-8 glass-card border-l-4 transition-all text-left ${activeTab === 'activities' ? 'border-l-gold-500 bg-gold-500/5' : 'border-l-white/5 opacity-50'}`}
        >
          <Camera className="mb-4 text-gold-500" />
          <h4 className="font-display font-bold">Arsip Kronik</h4>
          <p className="text-xs text-gray-500 mt-1 uppercase font-mono">Orkestrasi Media & Log</p>
        </button>
        <button 
          onClick={() => setActiveTab('tasks')}
          className={`p-8 glass-card border-l-4 transition-all text-left ${activeTab === 'tasks' ? 'border-l-gold-500 bg-gold-500/5' : 'border-l-white/5 opacity-50'}`}
        >
          <ClipboardList className="mb-4 text-gold-500" />
          <h4 className="font-display font-bold">Penugasan Personel</h4>
          <p className="text-xs text-gray-500 mt-1 uppercase font-mono">Delegasi Mandat Kolektif</p>
        </button>
      </div>

      <div className="glass-card p-8">
        <div className="flex items-center gap-3 mb-8">
          <AlertTriangle className="text-gold-500/50" size={16} />
          <p className="text-[10px] font-mono text-gray-500 tracking-widest uppercase">Pilih inisiatif di atas untuk memulai modifikasi struktur data inti angkatan.</p>
        </div>
        
        {/* Modal / Formulir */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative w-full max-w-2xl bg-premium-card border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
              >
                <div className="p-8 border-b border-white/5 flex justify-between items-center bg-gold-500/5">
                  <h3 className="text-xl font-display font-black tracking-tight uppercase">Inisiatif {activeTab === 'members' ? 'Personel' : activeTab === 'finances' ? 'Keuangan' : 'Kegiatan'} Baru</h3>
                  <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-white"><X /></button>
                </div>

                <div className="p-8 max-h-[70vh] overflow-y-auto">
                  {activeTab === 'members' && (
                    <form onSubmit={handleAddMember} className="space-y-6">
                      <div className="flex flex-col items-center mb-6">
                        <div className="w-24 h-24 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden mb-4 group relative">
                          {memberForm.photoUrl ? (
                            <img src={memberForm.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <Camera className="text-gray-600" />
                          )}
                          <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                            <Upload size={20} />
                            <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                          </label>
                        </div>
                        <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Klik untuk unggah foto</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input label="NAMA LENGKAP" value={memberForm.name} onChange={(v: string) => setMemberForm({...memberForm, name: v})} required />
                        <Input label="NOMOR INDUK (NIM)" value={memberForm.nim} onChange={(v: string) => setMemberForm({...memberForm, nim: v})} required />
                        <Input label="PERAN ANGKATAN" value={memberForm.role} onChange={(v: string) => setMemberForm({...memberForm, role: v})} />
                        <Input label="ASAL DAERAH" value={memberForm.origin} onChange={(v: string) => setMemberForm({...memberForm, origin: v})} required />
                        <Input label="INSTAGRAM (@username)" value={memberForm.instagram} onChange={(v: string) => setMemberForm({...memberForm, instagram: v})} />
                        <Input label="LINK WHATSAPP (62xx)" value={memberForm.whatsapp} onChange={(v: string) => setMemberForm({...memberForm, whatsapp: v})} required />
                        <Input label="TUGAS KHIDMAH (PONDOK)" value={memberForm.khidmahDuty} onChange={(v: string) => setMemberForm({...memberForm, khidmahDuty: v})} />
                        <Select label="UKURAN JAZ" options={[{label: 'S', value: 'S'}, {label: 'M', value: 'M'}, {label: 'L', value: 'L'}, {label: 'XL', value: 'XL'}, {label: 'XXL', value: 'XXL'}]} value={memberForm.jacketSize} onChange={(v: string) => setMemberForm({...memberForm, jacketSize: v})} />
                      </div>
                      <button type="submit" className="w-full py-4 bg-gold-600 text-black font-display font-black rounded-xl hover:bg-gold-500 transition-all uppercase tracking-widest">Daftarkan Personel</button>
                    </form>
                  )}

                  {activeTab === 'tasks' && (
                    <form onSubmit={handleAddTask} className="space-y-6">
                       <Input label="JUDUL TUGAS" value={taskForm.title} onChange={(v: string) => setTaskForm({...taskForm, title: v})} required />
                       <textarea 
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm font-sans focus:outline-none focus:border-gold-500/50 min-h-[100px]"
                          placeholder="Instruksi tugas secara detail..."
                          value={taskForm.description}
                          onChange={e => setTaskForm({...taskForm, description: e.target.value})}
                       />
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <Select 
                            label="PENANGGUNG JAWAB" 
                            options={members.map(m => ({ label: m.name, value: m.id }))} 
                            value={taskForm.assigneeId} 
                            onChange={(v: string) => setTaskForm({...taskForm, assigneeId: v})} 
                          />
                          <Input label="TENGGAT WAKTU" type="date" value={taskForm.deadline} onChange={(v: string) => setTaskForm({...taskForm, deadline: v})} />
                          <Select label="PRIORITAS" options={[{label: 'RENAH', value: 'low'}, {label: 'SEDANG', value: 'medium'}, {label: 'TINGGI', value: 'high'}]} value={taskForm.priority} onChange={(v: string) => setTaskForm({...taskForm, priority: v as any})} />
                       </div>
                       <button type="submit" className="w-full py-5 bg-gold-600 text-black font-display font-black rounded-2xl hover:bg-gold-500 transition-all shadow-xl shadow-gold-600/20 uppercase tracking-[0.2em]">Delegasikan Mandat</button>
                    </form>
                  )}

                  {activeTab === 'finances' && (
                    <form onSubmit={handleAddFinance} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select 
                          label="ASAL PERSONEL" 
                          options={members.map(m => ({ label: m.name, value: m.id }))} 
                          value={financeForm.memberId} 
                          onChange={v => setFinanceForm({...financeForm, memberId: v})} 
                        />
                        <Input label="NILAI (IDR)" type="number" value={financeForm.amount} onChange={v => setFinanceForm({...financeForm, amount: Number(v)})} required />
                        <Select label="TIPE" options={[{label: 'PEMASUKAN', value: 'income'}, {label: 'PENGELUARAN', value: 'expense'}]} value={financeForm.type} onChange={v => setFinanceForm({...financeForm, type: v as any})} />
                        <Input label="KATEGORI" value={financeForm.category} onChange={v => setFinanceForm({...financeForm, category: v})} />
                      </div>
                      <Input label="KETERANGAN OPERASIONAL" value={financeForm.description} onChange={v => setFinanceForm({...financeForm, description: v})} required />
                      <Input label="TANGGAL" type="date" value={financeForm.date} onChange={v => setFinanceForm({...financeForm, date: v})} />
                      <button type="submit" className="w-full py-4 bg-gold-600 text-black font-display font-black rounded-xl hover:bg-gold-500 transition-all">CATAT TRANSAKSI</button>
                    </form>
                  )}

                  {activeTab === 'activities' && (
                    <form onSubmit={handleAddActivity} className="space-y-6">
                      <Input label="JUDUL INISIATIF" value={activityForm.title} onChange={v => setActivityForm({...activityForm, title: v})} required />
                      <textarea 
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm font-sans focus:outline-none focus:border-gold-500/50 min-h-[120px]"
                        placeholder="Tuliskan detail kronik di sini..."
                        value={activityForm.description}
                        onChange={e => setActivityForm({...activityForm, description: e.target.value})}
                      />
                      <Input label="TANGGAL EKSEKUSI" type="date" value={activityForm.date} onChange={v => setActivityForm({...activityForm, date: v})} />
                      <Input label="MANIFES MEDIA (URL GAMBAR, PISAHKAN DENGAN KOMA)" value={activityForm.images.join(',')} onChange={v => setActivityForm({...activityForm, images: v.split(',').filter(s => s.trim() !== '')})} />
                      <button type="submit" className="w-full py-4 bg-gold-600 text-black font-display font-black rounded-xl hover:bg-gold-500 transition-all">ARSIPKAN KRONIK</button>
                    </form>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-3xl">
           <Save className="mx-auto text-gray-700 mb-4" size={48} />
           <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">Menanti perintah input untuk memperbarui struktur lokal.</p>
        </div>
      </div>
    </div>
  );
};


const Input = ({ label, type = 'text', value, onChange, required }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-mono text-gold-500 tracking-widest uppercase">{label}</label>
    <input 
      type={type}
      required={required}
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-display focus:outline-none focus:border-gold-500/50 transition-all"
    />
  </div>
);

const Select = ({ label, options, value, onChange }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-mono text-gold-500 tracking-widest uppercase">{label}</label>
    <select 
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-display focus:outline-none focus:border-gold-500/50 appearance-none text-white transition-all capitalize"
    >
      <option value="" disabled className="bg-premium-black">Pilih Status</option>
      {options.map((o: any) => <option key={o.value} value={o.value} className="bg-premium-black">{o.label}</option>)}
    </select>
  </div>
);
