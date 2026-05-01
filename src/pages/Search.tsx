import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search as SearchIcon, User, CreditCard, Camera, ArrowRight } from 'lucide-react';
import { searchService } from '../services/firebaseService';
import { useNavigate } from 'react-router-dom';

export const Search = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setIsSearching(true);
    const searchResults = await searchService.globalSearch(query);
    setResults(searchResults);
    setIsSearching(false);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'member': return <User className="text-gold-500" size={20} />;
      case 'finance': return <CreditCard className="text-green-500" size={20} />;
      case 'activity': return <Camera className="text-blue-500" size={20} />;
      default: return <SearchIcon size={20} />;
    }
  };

  const getTitle = (item: any) => {
    switch (item.type) {
      case 'member': return item.name;
      case 'finance': return item.category;
      case 'activity': return item.title;
      default: return 'Data';
    }
  };

  const getDescription = (item: any) => {
    switch (item.type) {
      case 'member': return `NIM: ${item.nim} • ${item.role}`;
      case 'finance': return item.description;
      case 'activity': return item.description;
      default: return '';
    }
  };

  const handleNavigate = (item: any) => {
    switch (item.type) {
      case 'member': navigate('/members'); break;
      case 'finance': navigate('/finances'); break;
      case 'activity': navigate('/gallery'); break;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <section className="text-center space-y-4">
        <h2 className="text-5xl font-display font-black tracking-tight">Cari <span className="gold-text italic">Data.</span></h2>
        <p className="text-gray-400 font-mono text-xs uppercase tracking-widest">Pencarian Global di Seluruh Infrastruktur Mahawira</p>
      </section>

      <form onSubmit={handleSearch} className="relative group">
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama, NIM, transaksi, atau aktivitas..."
          className="w-full bg-white/5 border border-white/10 rounded-3xl px-16 py-6 text-xl font-display focus:outline-none focus:border-gold-500/50 transition-all placeholder:text-gray-700"
        />
        <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-gold-500 transition-colors" />
        <button 
          type="submit"
          className="absolute right-4 top-1/2 -translate-y-1/2 px-6 py-2 bg-gold-600 text-black font-display font-bold rounded-xl hover:bg-gold-500 transition-all"
        >
          {isSearching ? '...' : 'CARI'}
        </button>
      </form>

      <div className="space-y-4">
        {results.map((res, i) => (
          <motion.div 
            key={res.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => handleNavigate(res)}
            className="glass-card p-6 flex items-center justify-between cursor-pointer group hover:bg-white/5 transition-colors border-l-4 border-l-transparent hover:border-l-gold-500"
          >
            <div className="flex items-center gap-6">
              <div className="p-4 bg-white/5 rounded-2xl">
                {getIcon(res.type)}
              </div>
              <div>
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1 block">
                  {res.type === 'member' ? 'Personel' : res.type === 'finance' ? 'Keuangan' : 'Kegiatan'}
                </span>
                <h4 className="text-xl font-display font-bold group-hover:text-gold-500 transition-colors">{getTitle(res)}</h4>
                <p className="text-sm text-gray-400 mt-1">{getDescription(res)}</p>
              </div>
            </div>
            <ArrowRight className="text-gray-800 group-hover:text-gold-500 transform group-hover:translate-x-2 transition-all" />
          </motion.div>
        ))}

        {query && results.length === 0 && !isSearching && (
          <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-3xl">
            <p className="text-gray-500 font-mono uppercase tracking-widest text-sm">Data tidak ditemukan</p>
          </div>
        )}
      </div>
    </div>
  );
};
