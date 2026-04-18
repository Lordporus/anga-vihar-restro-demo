import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2 } from 'lucide-react';

type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  image_url: string;
  available: boolean;
};

export default function MenuEditor() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    const { data } = await supabase.from('menu_items').select('*').order('category');
    if (data) setItems(data);
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem?.name || !editingItem?.category || !editingItem?.price) return;
    setLoading(true);

    try {
      let finalImageUrl = editingItem.image_url || '';

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = "menu-" + Math.random() + "." + fileExt;
        const { error: uploadError } = await supabase.storage.from('images').upload(fileName, imageFile);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('images').getPublicUrl(fileName);
        finalImageUrl = publicUrl;
      }

      const payload = {
        name: editingItem.name,
        category: editingItem.category,
        price: editingItem.price,
        image_url: finalImageUrl,
        available: editingItem.available ?? true,
      };

      if (editingItem.id) {
        await supabase.from('menu_items').update(payload).eq('id', editingItem.id);
      } else {
        await supabase.from('menu_items').insert([payload]);
      }

      setEditingItem(null);
      setImageFile(null);
      fetchMenu();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    await supabase.from('menu_items').delete().eq('id', id);
    fetchMenu();
  };

  if (loading && !editingItem) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-serif text-white">Menu Editor</h1>
        {!editingItem && (
          <button 
            onClick={() => setEditingItem({ available: true })}
            className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider"
          >
            <Plus size={14} /> Add Item
          </button>
        )}
      </div>

      {editingItem ? (
        <form onSubmit={handleSave} className="bg-white/5 border border-white/10 p-6 rounded-xl space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] text-anga-dim uppercase mb-1">Name</label>
              <input 
                type="text" 
                value={editingItem.name || ''} 
                onChange={e => setEditingItem({ ...editingItem, name: e.target.value })} 
                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-white text-sm" required 
              />
            </div>
            <div>
              <label className="block text-[10px] text-anga-dim uppercase mb-1">Category</label>
              <input 
                type="text" 
                value={editingItem.category || ''} 
                onChange={e => setEditingItem({ ...editingItem, category: e.target.value })} 
                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-white text-sm" required 
              />
            </div>
            <div>
              <label className="block text-[10px] text-anga-dim uppercase mb-1">Price (₹)</label>
              <input 
                type="number" 
                value={editingItem.price || ''} 
                onChange={e => setEditingItem({ ...editingItem, price: Number(e.target.value) })} 
                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-white text-sm" required 
              />
            </div>
            <div>
              <label className="block text-[10px] text-anga-dim uppercase mb-1">Image</label>
              <input 
                type="file" 
                onChange={e => setImageFile(e.target.files?.[0] || null)} 
                className="w-full text-xs text-white" 
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input 
              type="checkbox" 
              checked={editingItem.available} 
              onChange={e => setEditingItem({ ...editingItem, available: e.target.checked })} 
              id="available"
            />
            <label htmlFor="available" className="text-white text-sm">Available on menu</label>
          </div>
          <div className="flex gap-4 pt-4 border-t border-white/10">
            <button type="submit" className="bg-anga-accent text-black px-6 py-2 rounded-full text-xs font-bold uppercase disabled:opacity-50" disabled={loading}>
              Save
            </button>
            <button type="button" onClick={() => { setEditingItem(null); setImageFile(null); }} className="text-white text-xs hover:underline">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm text-white">
            <thead className="bg-black/40 border-b border-white/10 text-[10px] uppercase tracking-widest text-anga-dim">
              <tr>
                <th className="p-4">Item</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    {item.image_url && <img src={item.image_url} alt="" className="w-10 h-10 rounded object-cover" />}
                    {item.name}
                  </td>
                  <td className="p-4">{item.category}</td>
                  <td className="p-4">₹{item.price}</td>
                  <td className="p-4">
                    <span className={"px-2 py-1 rounded text-[10px] uppercase font-bold " + (item.available ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400')}>
                      {item.available ? 'Available' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-4 flex gap-3">
                    <button onClick={() => setEditingItem(item)} className="text-anga-accent hover:text-white transition-colors"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-300 transition-colors"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-anga-dim">No items found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
