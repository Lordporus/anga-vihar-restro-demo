import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function HeroEditor() {
  const [headline, setHeadline] = useState('');
  const [subheadline, setSubheadline] = useState('');
  const [ctaText, setCtaText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchHero();
  }, []);

  const fetchHero = async () => {
    const { data, error } = await supabase.from('hero').select('*').limit(1).single();
    if (data) {
      setHeadline(data.headline || '');
      setSubheadline(data.subheadline || '');
      setCtaText(data.cta_text || '');
      setImageUrl(data.image_url || '');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      let finalImageUrl = imageUrl;

      // Ensure bucket 'images' exists in Supabase
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = "hero-" + Math.random() + "." + fileExt;
        
        const { error: uploadError } = await supabase.storage
          .from('images')
          .upload(fileName, imageFile, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('images')
          .getPublicUrl(fileName);
          
        finalImageUrl = publicUrl;
      }

      // Check if entry exists
      const { data: existing } = await supabase.from('hero').select('id').limit(1).single();

      if (existing) {
        await supabase.from('hero').update({
          headline,
          subheadline,
          cta_text: ctaText,
          image_url: finalImageUrl
        }).eq('id', existing.id);
      } else {
        await supabase.from('hero').insert([{
          headline,
          subheadline,
          cta_text: ctaText,
          image_url: finalImageUrl
        }]);
      }

      setImageUrl(finalImageUrl);
      setImageFile(null);
      setMessage('Hero section updated successfully!');
    } catch (error: any) {
      setMessage('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-serif text-white mb-6">Edit Hero Section</h1>
      
      {message && <div className="mb-6 px-4 py-3 bg-white/10 border border-white/20 text-white rounded">{message}</div>}

      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">Headline</label>
          <input 
            type="text" 
            value={headline}
            onChange={e => setHeadline(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-anga-accent outline-none"
            required
          />
        </div>
        
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">Subheadline</label>
          <textarea 
            value={subheadline}
            onChange={e => setSubheadline(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-anga-accent outline-none min-h-[100px]"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">CTA Text</label>
          <input 
            type="text" 
            value={ctaText}
            onChange={e => setCtaText(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-anga-accent outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-widest text-anga-dim mb-2">Background Image</label>
          {imageUrl && !imageFile && (
            <div className="mb-4">
              <img src={imageUrl} alt="Current hero" className="h-32 object-cover rounded border border-white/10" />
            </div>
          )}
          <input 
            type="file" 
            accept="image/*"
            onChange={e => {
              if (e.target.files && e.target.files[0]) {
                setImageFile(e.target.files[0]);
              }
            }}
            className="w-full text-sm text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-anga-accent file:text-anga-bg hover:file:bg-white"
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="bg-anga-accent text-anga-bg px-8 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-white transition-colors disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
