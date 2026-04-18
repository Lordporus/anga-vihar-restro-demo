import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Admin from './pages/Admin';
import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-anga-bg flex items-center justify-center text-white">Loading...</div>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // Assuming single user or specific rules handle the "admin" role via RLS or explicit checks in pages.
  // We'll let Admin component handle further checks if needed, but for simplicity this validates auth.
  return children;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route 
          path="/admin/*" 
          element={
            <PrivateRoute>
              <Admin />
            </PrivateRoute>
          } 
        />
        <Route path="/login" element={<Login />} />
      </Routes>
    </Router>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
    } else {
      window.location.href = '/admin';
    }
  };

  return (
    <div className="min-h-screen bg-anga-bg flex items-center justify-center p-4">
      <div className="bg-white/5 border border-white/10 p-8 rounded-2xl w-full max-w-md">
        <h2 className="text-2xl font-serif text-white mb-6 text-center">Admin Login</h2>
        {error && <div className="bg-red-500/20 text-red-400 p-3 rounded mb-4 text-sm">{error}</div>}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-full px-4 py-3 text-sm text-white focus:border-anga-accent outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-full px-4 py-3 text-sm text-white focus:border-anga-accent outline-none"
              required
            />
          </div>
          <button type="submit" className="w-full bg-anga-accent text-anga-bg py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-white transition-colors mt-4">
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
