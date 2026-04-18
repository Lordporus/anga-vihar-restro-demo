import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2 } from 'lucide-react';

type AiKnowledge = {
  id: string;
  key: string;
  value: string;
};

export default function AiKnowledgeEditor() {
  const [data, setData] = useState<AiKnowledge[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<AiKnowledge> | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: res } = await supabase.from('ai_knowledge').select('*').order('key');
    if (res) setData(res);
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.key || !editing?.value) return;
    setLoading(true);

    const payload = { key: editing.key, value: editing.value };

    if (editing.id) {
      await supabase.from('ai_knowledge').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('ai_knowledge').insert([payload]);
    }

    setEditing(null);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this knowledge entry?')) return;
    await supabase.from('ai_knowledge').delete().eq('id', id);
    fetchData();
  };

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-serif text-white">AI Knowledge Editor</h1>
          <p className="text-anga-dim text-xs mt-1">Configure context used by the AI Sales Assistant.</p>
        </div>
        {!editing && (
          <button onClick={() => setEditing({})} className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider">
            <Plus size={14} /> Add Knowledge
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="bg-white/5 border border-white/10 p-6 rounded-xl space-y-4">
          <div>
            <label className="block text-[10px] text-anga-dim uppercase mb-1">Key (e.g. Menu Description)</label>
            <input type="text" value={editing.key || ''} onChange={e => setEditing({ ...editing, key: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-white text-sm" required />
          </div>
          <div>
            <label className="block text-[10px] text-anga-dim uppercase mb-1">Value / Content</label>
            <textarea value={editing.value || ''} onChange={e => setEditing({ ...editing, value: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-white text-sm min-h-[120px]" required />
          </div>
          <div className="flex gap-4 pt-4 border-t border-white/10">
            <button type="submit" className="bg-anga-accent text-black px-6 py-2 rounded-full text-xs font-bold uppercase disabled:opacity-50" disabled={loading}>Save</button>
            <button type="button" onClick={() => setEditing(null)} className="text-white text-xs hover:underline">Cancel</button>
          </div>
        </form>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden text-white text-sm">
          {data.map(item => (
            <div key={item.id} className="p-4 border-b border-white/5 flex justify-between items-start hover:bg-white/5">
              <div className="flex-1 pr-6">
                <h4 className="font-bold text-anga-accent mb-1">{item.key}</h4>
                <p className="text-anga-dim text-xs whitespace-pre-wrap">{item.value}</p>
              </div>
              <div className="flex gap-4 shrink-0 mt-1">
                <button onClick={() => setEditing(item)} className="text-white hover:text-anga-accent"><Edit2 size={16} /></button>
                <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-white"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
          {data.length === 0 && <div className="p-8 text-center text-anga-dim">No AI knowledge found.</div>}
        </div>
      )}
    </div>
  );
}
