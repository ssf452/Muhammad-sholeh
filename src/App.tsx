import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Members } from './pages/Members';
import { Finances } from './pages/Finances';
import { Gallery } from './pages/Gallery';
import { Admin } from './pages/Admin';
import { Search } from './pages/Search';
import { Seating } from './pages/Seating';
import { Tasks } from './pages/Tasks';
import { Agenda } from './pages/Agenda';
import { auth } from './lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';

const ProtectedAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const [user, loading] = useAuthState(auth);
  
  if (loading) return (
    <div className="h-screen w-full flex items-center justify-center bg-premium-black">
      <div className="w-12 h-12 border-4 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" />
    </div>
  );
  
  const isAdmin = user?.email === 'salahkabbihlah@gmail.com';
  
  if (!isAdmin) return <Navigate to="/" replace />;
  
  return <>{children}</>;
};

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/members" element={<Members />} />
          <Route path="/finances" element={<Finances />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/search" element={<Search />} />
          <Route path="/seating" element={<Seating />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedAdminRoute>
                <Admin />
              </ProtectedAdminRoute>
            } 
          />
        </Routes>
      </Layout>
    </Router>
  );
}
