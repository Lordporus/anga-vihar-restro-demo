import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Image as ImageIcon, Menu as MenuIcon, Tag, Info, Brain, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Dashboard from '../admin/Dashboard';
import HeroEditor from '../admin/HeroEditor';
import MenuEditor from '../admin/MenuEditor';
import OffersEditor from '../admin/OffersEditor';
import InfoEditor from '../admin/InfoEditor';
import AiKnowledgeEditor from '../admin/AiKnowledgeEditor';

export default function Admin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/login');
      return;
    }
    
    // Check role, for simplicity we assume the user metadata has role: admin.
    // In production, this would be validated via RLS or a custom claims setup.
    // If not set, we'll tentatively allow or deny based on your specific setup.
    // To strictly follow the "show Access Denied", let's assume `app_metadata.role` or `user_metadata.role`.
    const role = session.user.app_metadata?.role || session.user.user_metadata?.role;
    if (role === 'admin') {
      setIsAdmin(true);
    } else {
      // For the sake of the exercise, if it's not strictly 'admin', we deny.
      // But they may just be testing locally without setting metadata.
      // If we strictly deny, they can't test. Let's deny if not admin.
      setIsAdmin(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (isAdmin === null) {
    return <div className="min-h-screen bg-anga-bg flex items-center justify-center text-white">Loading...</div>;
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-anga-bg flex flex-col items-center justify-center text-white gap-4">
        <h1 className="text-3xl font-serif text-anga-accent">Access Denied</h1>
        <p className="text-anga-dim">You do not have administrative privileges.</p>
        <button onClick={handleLogout} className="text-sm underline hover:text-white">Sign Out</button>
      </div>
    );
  }

  const tabs = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Hero', path: '/admin/hero', icon: ImageIcon },
    { name: 'Menu', path: '/admin/menu', icon: MenuIcon },
    { name: 'Offers', path: '/admin/offers', icon: Tag },
    { name: 'Info', path: '/admin/info', icon: Info },
    { name: 'AI Knowledge', path: '/admin/ai', icon: Brain },
  ];

  return (
    <div className="min-h-screen bg-anga-bg flex">
      {/* Sidebar */}
      <div className="w-64 border-r border-white/10 bg-black/40 flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-anga-accent font-serif text-xl italic tracking-tight">Anga Vihar</h2>
          <p className="text-[10px] text-anga-dim uppercase tracking-widest mt-1">Admin Portal</p>
        </div>
        <div className="flex-1 py-4">
          <ul>
            {tabs.map(tab => {
              const active = location.pathname === tab.path;
              return (
                <li key={tab.name}>
                  <Link 
                    to={tab.path} 
                    className={`flex items-center gap-3 px-6 py-3 text-sm transition-colors ${active ? 'bg-anga-accent/10 text-anga-accent border-r-2 border-anga-accent' : 'text-anga-dim hover:text-white hover:bg-white/5'}`}
                  >
                    <tab.icon size={16} />
                    {tab.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="p-4 border-t border-white/10">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 text-anga-dim hover:text-white transition-colors w-full px-2 py-2 text-sm"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-anga-bg overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/hero" element={<HeroEditor />} />
          <Route path="/menu" element={<MenuEditor />} />
          <Route path="/offers" element={<OffersEditor />} />
          <Route path="/info" element={<InfoEditor />} />
          <Route path="/ai" element={<AiKnowledgeEditor />} />
        </Routes>
      </div>
    </div>
  );
}
