import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function InfoEditor() {
  const [data, setData] = useState({ phone: '', whatsapp: '', address: '', timing: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchInfo();
  }, []);

  const fetchInfo = async () => {
    const { data: res } = await supabase.from('restaurant_info').select('*').limit(1).single();
    if (res) setData(res);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { data: existing } = await supabase.from('restaurant_info').select('id').limit(1).single();
      if (existing) {
        await supabase.from('restaurant_info').update(data).eq('id', existing.id);
      } else {
        await supabase.from('restaurant_info').insert([data]);
      }
      setMessage('Information updated!');
    } catch (err: any) {
      setMessage('Error: ' + err.message);
    }
    setLoading(false);
  };

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-serif text-white mb-6">Restaurant Information</h1>
      {message && <div className="mb-6 px-4 py-3 bg-white/10 text-white rounded border border-white/20">{message}</div>}

      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">Phone</label>
          <input type="text" value={data.phone || ''} onChange={e => setData({...data, phone: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-anga-accent outline-none" />
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">WhatsApp</label>
          <input type="text" value={data.whatsapp || ''} onChange={e => setData({...data, whatsapp: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-anga-accent outline-none" />
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">Address</label>
          <textarea value={data.address || ''} onChange={e => setData({...data, address: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-anga-accent outline-none min-h-[80px]" />
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">Timing</label>
          <input type="text" value={data.timing || ''} onChange={e => setData({...data, timing: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-anga-accent outline-none" />
        </div>

        <button type="submit" disabled={loading} className="bg-anga-accent text-anga-bg px-8 py-3 rounded-full font-bold uppercase text-xs hover:bg-white transition-colors">
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
