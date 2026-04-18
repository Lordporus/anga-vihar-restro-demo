import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageSquare, Phone, ArrowRight, Send } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { engine, addRipple } from '../lib/intelligence';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function CateringBanner() {
  const container = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    eventType: 'Wedding',
    guests: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = `Hi, I'm ${formData.name}. I'm planning a ${formData.eventType} for ${formData.guests} guests and would like to inquire about catering.`;
    const encodedMessage = encodeURIComponent(message);
    
    trackEvent({ 
      eventName: 'form_submit', 
      section: 'catering_funnel', 
      metadata: formData 
    });

    window.open(`https://wa.me/918102925526?text=${encodedMessage}`, '_blank');
  };

  useGSAP(() => {
    gsap.from(textRef.current, {
      scrollTrigger: {
        trigger: container.current,
        start: 'top 80%',
      },
      y: 40,
      opacity: 0,
      duration: 2,
      ease: 'power4.out'
    });

    // High Realism Parallax Depth
    gsap.to(bgRef.current, {
      yPercent: 30,
      ease: 'none',
      scrollTrigger: {
        trigger: container.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  }, { scope: container });

  return (
    <section id="catering" ref={container} className="relative py-40 overflow-hidden bg-anga-bg flex items-center justify-center min-h-[90vh]">
      {/* High Realism Background with GSAP Parallax */}
      <div 
        ref={bgRef}
        className="absolute inset-0 -top-[30%] -bottom-[30%] z-0 bg-cover bg-center brightness-[0.3] saturate-[1.1] blur-[4px]"
        style={{ 
          backgroundImage: 'url("https://images.unsplash.com/photo-1654922207993-2952fec328ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80")', // Luxury Indian catering/wedding event
        }}
      />
      
      {/* Soft Vignette & Color Gradients for Premium Trust */}
      <div className="absolute inset-0 bg-gradient-to-b from-anga-bg via-transparent to-anga-bg z-[1]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-anga-bg/40 to-anga-bg z-[1]"></div>

      <div className="container relative z-10 mx-auto px-4 md:px-8 text-center text-white">
        <div ref={textRef} className="max-w-4xl mx-auto">
          <p className="text-[10px] uppercase tracking-[4px] text-anga-accent mb-8 shadow-sm">Bespoke Catering</p>
          <h2 className="font-serif font-normal text-5xl md:text-8xl mb-8 leading-[0.9] drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] relative z-10">
            Exquisite <span className="italic relative inline-block text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.8)] [text-shadow:0_10px_30px_rgba(212,175,55,0.4)]">Celebrations</span>.
          </h2>
          <p className="text-sm md:text-base text-white/60 mb-16 max-w-xl mx-auto font-light leading-relaxed drop-shadow-[0_4px_10px_rgba(0,0,0,1)] relative z-10">
            Planning a grand event? Share a few details and our concierge will craft a bespoke culinary experience for you.
          </p>

          <div className="max-w-2xl mx-auto bg-black/40 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
            {/* Subtle glow behind form */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-anga-accent/20 blur-[60px] rounded-full pointer-events-none"></div>
            
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end relative z-10">
              <div className="space-y-3 text-left">
                <label className="text-[9px] uppercase tracking-widest text-anga-dim block ml-1">Your Name</label>
                <input 
                  required
                  type="text" 
                  placeholder="E.g. Rahul Singh"
                  className="w-full bg-white/5 border border-white/10 rounded-full px-6 py-3 text-xs focus:outline-none focus:border-anga-accent focus:bg-white/10 transition-colors placeholder:text-white/20"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-3 text-left">
                <label className="text-[9px] uppercase tracking-widest text-anga-dim block ml-1">Event Type</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-full px-6 py-3 text-xs focus:outline-none focus:border-anga-accent focus:bg-white/10 transition-colors appearance-none text-white/90"
                  value={formData.eventType}
                  onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                >
                  <option className="bg-anga-bg text-white">Wedding</option>
                  <option className="bg-anga-bg text-white">Corporate</option>
                  <option className="bg-anga-bg text-white">Birthday</option>
                  <option className="bg-anga-bg text-white">Exhibition</option>
                </select>
              </div>
              <div className="space-y-3 text-left">
                <label className="text-[9px] uppercase tracking-widest text-anga-dim block ml-1">Guest Count</label>
                <input 
                  required
                  type="number" 
                  placeholder="Number of guests"
                  className="w-full bg-white/5 border border-white/10 rounded-full px-6 py-3 text-xs focus:outline-none focus:border-anga-accent focus:bg-white/10 transition-colors placeholder:text-white/20"
                  value={formData.guests}
                  onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                />
              </div>
              <div className="md:col-span-3 pt-4">
                <button 
                  type="submit"
                  onClick={(e) => { addRipple(e); engine.trackCTAClick('catering', 'Get Proposal'); }}
                  className="w-full group bg-anga-accent text-anga-bg py-5 rounded-full font-bold text-xs uppercase tracking-[3px] flex items-center justify-center gap-3 hover:bg-white transition-all overflow-hidden relative shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:shadow-[0_0_50px_rgba(212,175,55,0.6)] transform hover:scale-105"
                >
                  <span className="absolute inset-0 bg-white translate-y-[100%] group-hover:translate-y-0 transition-transform duration-500 ease-out"></span>
                  <span className="relative z-10 transition-colors duration-500">Get Tailored Proposal</span>
                  <Send size={14} className="relative z-10 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </button>
              </div>
            </form>
          </div>

          <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-12 border-t border-white/10 pt-12 text-white drop-shadow-md">
             <div className="flex flex-col">
               <span className="text-3xl font-light mb-2">50+</span>
               <span className="text-[9px] text-anga-accent uppercase tracking-widest">Mastered Events</span>
             </div>
             <div className="flex flex-col">
               <span className="text-3xl font-light mb-2">5000+</span>
               <span className="text-[9px] text-anga-accent uppercase tracking-widest">Served Guests</span>
             </div>
             <div className="flex flex-col">
               <span className="text-3xl font-light mb-2">100%</span>
               <span className="text-[9px] text-anga-accent uppercase tracking-widest">Bespoke Menus</span>
             </div>
             <div className="flex flex-col">
               <span className="text-3xl font-light mb-2">Gold</span>
               <span className="text-[9px] text-anga-accent uppercase tracking-widest">Service Standard</span>
             </div>
          </div>
        </div>
      </div>
    </section>
  );
}
