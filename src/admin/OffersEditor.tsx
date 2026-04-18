import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2 } from 'lucide-react';

type Offer = {
  id: string;
  title: string;
  description: string;
  discount: number;
  active: boolean;
};

export default function OffersEditor() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Offer> | null>(null);

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    const { data } = await supabase.from('offers').select('*').order('created_at', { ascending: false });
    if (data) setOffers(data);
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    setLoading(true);

    const payload = {
      title: editing.title,
      description: editing.description || '',
      discount: editing.discount || 0,
      active: editing.active ?? true,
    };

    if (editing.id) {
      await supabase.from('offers').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('offers').insert([payload]);
    }

    setEditing(null);
    fetchOffers();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete offer?')) return;
    await supabase.from('offers').delete().eq('id', id);
    fetchOffers();
  };

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-serif text-white">Offers Editor</h1>
        {!editing && (
          <button onClick={() => setEditing({ active: true })} className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider">
            <Plus size={14} /> New Offer
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="bg-white/5 border border-white/10 p-6 rounded-xl space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] text-anga-dim uppercase mb-1">Title</label>
              <input type="text" value={editing.title || ''} onChange={e => setEditing({ ...editing, title: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-white text-sm" required />
            </div>
            <div>
              <label className="block text-[10px] text-anga-dim uppercase mb-1">Discount %</label>
              <input type="number" value={editing.discount || ''} onChange={e => setEditing({ ...editing, discount: Number(e.target.value) })} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-white text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-[10px] text-anga-dim uppercase mb-1">Description</label>
            <textarea value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-white text-sm min-h-[80px]" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={editing.active} onChange={e => setEditing({ ...editing, active: e.target.checked })} id="active" />
            <label htmlFor="active" className="text-white text-sm">Active</label>
          </div>
          <div className="flex gap-4 pt-4 border-t border-white/10">
            <button type="submit" className="bg-anga-accent text-black px-6 py-2 rounded-full text-xs font-bold uppercase">Save</button>
            <button type="button" onClick={() => setEditing(null)} className="text-white text-xs hover:underline">Cancel</button>
          </div>
        </form>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden text-white text-sm">
          {offers.map(offer => (
            <div key={offer.id} className="p-4 border-b border-white/5 flex justify-between items-center hover:bg-white/5">
              <div>
                <h4 className="font-bold flex items-center gap-2">
                  {offer.title} 
                  {offer.active ? <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded">Active</span> : <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded">Inactive</span>}
                </h4>
                <p className="text-anga-dim text-xs mt-1">{offer.description}</p>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setEditing(offer)} className="text-anga-accent hover:text-white"><Edit2 size={16} /></button>
                <button onClick={() => handleDelete(offer.id)} className="text-red-400 hover:text-white"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
          {offers.length === 0 && <div className="p-8 text-center text-anga-dim">No offers yet.</div>}
        </div>
      )}
    </div>
  );
}
