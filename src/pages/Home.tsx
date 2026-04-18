/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import MenuHighlights from '../components/MenuHighlights';
import CateringBanner from '../components/CateringBanner';
import LocationSection from '../components/LocationSection';
import Footer from '../components/Footer';
import Testimonials from '../components/Testimonials';
import { trackEvent } from '../lib/analytics';
import { engine, addRipple } from '../lib/intelligence';
import { X, MessageSquare, Phone, Bell, ArrowRight, Eye, MousePointer2, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { supabase } from '../lib/supabase';

const AIAgent = React.lazy(() => import('../components/AIAgent'));

export default function Home() {
  const [showExitIntent, setShowExitIntent] = useState(false);
  const [hasShownExitIntent, setHasShownExitIntent] = useState(false);
  const [mobileCTA, setMobileCTA] = useState(engine.ctaText);
  const [showFastScrollCTA, setShowFastScrollCTA] = useState(false);
  const [showAIAgent, setShowAIAgent] = useState(false);
  const [hasClosedAI, setHasClosedAI] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const [servedCount, setServedCount] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  
  const [showDebug, setShowDebug] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [trustMessage, setTrustMessage] = useState<string | null>(null);
  const [activeOffer, setActiveOffer] = useState<{ title: string, description: string } | null>(null);

  const scrollPosition = useRef(0);
  const lastScrollTime = useRef(Date.now());
  const pauseTimer = useRef<NodeJS.Timeout | null>(null);
  const idleTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchActiveOffer = async () => {
      try {
        const { data } = await supabase.from('offers').select('*').eq('active', true).order('created_at', { ascending: false }).limit(1).single();
        if (data) setActiveOffer(data);
      } catch(err) {} // ignore
    };
    fetchActiveOffer();
  }, []);

  // Trust Boost System
  useEffect(() => {
    // Auto-open AI Agent after 5 seconds
    const aiTimer = setTimeout(() => {
      if (!hasClosedAI) {
        setShowAIAgent(true);
      }
    }, 5000);
    const messages = [
      "Someone just ordered Biryani", 
      "3 people booked tables today",
      "Hot Tandoori just delivered",
      "A new catering inquiry received!"
    ];
    const interval = setInterval(() => {
      if (Math.random() > 0.3) {
        setTrustMessage(messages[Math.floor(Math.random() * messages.length)]);
        setTimeout(() => setTrustMessage(null), 4000);
      }
    }, 10000);
        return () => {
      clearInterval(interval);
      clearTimeout(aiTimer);
    };
  }, [hasClosedAI]);

  // Section Observer for Analytics
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.target.id) {
          engine.switchSection(entry.target.id);
          
          // Smart CTA Override
          if (entry.target.id === 'catering') {
            setMobileCTA('Get Catering Quote');
          } else {
            setMobileCTA(engine.ctaText);
          }
        }
      });
    }, { threshold: 0.5 });

    document.querySelectorAll('section').forEach(sec => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useGSAP(() => {
    gsap.to({ val: 0 }, {
      val: 1200,
      duration: 3,
      ease: 'power2.out',
      onUpdate: function() {
        setServedCount(Math.floor(this.targets()[0].val));
      },
      scrollTrigger: {
        trigger: '#social-strip',
        start: 'top 90%'
      }
    });

    const timeout = setTimeout(() => {
      setMobileCTA('View Full Menu');
    }, 15000);

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (currentScroll / totalHeight) * 100;
      setScrollProgress(scrollPercent);
      engine.updateScrollDepth(scrollPercent);
      
      setIsPaused(false);
      setIsIdle(false);
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      
      pauseTimer.current = setTimeout(() => setIsPaused(true), 1500);
      idleTimer.current = setTimeout(() => setIsIdle(true), 3000);

      const now = Date.now();
      const speed = Math.abs(currentScroll - scrollPosition.current) / (now - lastScrollTime.current);
      if (speed > 2.5 && currentScroll > 500) {
        setShowFastScrollCTA(true);
        setMobileCTA('Quick Order Now');
      } else if (currentScroll < 500) {
        setShowFastScrollCTA(false);
      }

      scrollPosition.current = currentScroll;
      lastScrollTime.current = now;
    };

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !hasShownExitIntent) {
        setShowExitIntent(true);
        setHasShownExitIntent(true);
      }
    };

    const handleMouseMove = () => {
      setIsIdle(false);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => setIsIdle(true), 3000);
    };

    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, [hasShownExitIntent]);

  return (
    <div className="relative overflow-x-hidden">
      {/* Scroll Progress Bar */}
      <div className="fixed top-0 left-0 h-1 bg-anga-accent z-[999] transition-all duration-300 pointer-events-none" style={{ width: `${scrollProgress}%` }} />

      {/* Returning User Banner */}
      {engine.isReturning && (
         <div className="bg-anga-accent text-anga-bg py-1.5 px-4 text-center text-[10px] uppercase tracking-widest font-bold z-[100] relative">
           Welcome back — your today's special is waiting!
         </div>
      )}

      {/* Trust Booster Toast */}
      <div className={`fixed bottom-24 left-6 z-40 bg-white border border-white/10 p-3 rounded-md shadow-2xl flex items-center gap-3 transition-all duration-500 transform ${trustMessage ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
        <div className="w-2 h-2 rounded-full bg-anga-green animate-pulse" />
        <span className="text-xs text-anga-bg font-medium">{trustMessage}</span>
      </div>

      {/* Heatmap Overlay (Debug) */}
      {showHeatmap && engine.heatpoints.map((pt, i) => (
        <div key={i} className="heatmap-point" style={{ left: pt.x, top: pt.y, opacity: pt.val * 0.2 }} />
      ))}

      {/* Debug Panel Toggle */}
      <button 
        onClick={() => setShowDebug(!showDebug)}
        className="fixed top-20 right-4 z-[999] w-8 h-8 bg-black/50 border border-white/20 rounded-full flex items-center justify-center hover:bg-anga-accent hover:text-black transition-colors"
      >
        <Eye size={14} />
      </button>

      {/* Debug Panel */}
      {showDebug && (
        <div className="fixed top-32 right-4 z-[999] w-72 bg-black/90 backdrop-blur-md border border-white/20 p-4 rounded-xl text-xs font-mono shadow-2xl">
          <h3 className="text-anga-accent uppercase tracking-widest font-bold mb-4 border-b border-white/20 pb-2">Intelligence Core</h3>
          <div className="space-y-2 text-white/80">
            <p>A/B Variant: <span className="text-white font-bold">{engine.variant}</span></p>
            <p>CTA Assigned: "{engine.ctaText}"</p>
            <p>Performace: {engine.isLowPerf ? <span className="text-red-500">LOW (Animations off)</span> : <span className="text-anga-green">GOOD</span>}</p>
            <p>Current Section: {Object.keys(engine.sectionData).slice(-1)[0] || 'hero'}</p>
            <button 
              onClick={() => setShowHeatmap(!showHeatmap)}
              className="mt-4 w-full py-2 bg-white/10 rounded-md flex items-center justify-center gap-2 hover:bg-anga-accent hover:text-black transition-colors"
            >
              <MousePointer2 size={12} /> Toggle Heatmap Map
            </button>
            <div className="mt-4 pt-2 border-t border-white/20 text-[10px] text-anga-dim h-32 overflow-y-auto">
              [Logs]<br/>
              {engine.dataStream.slice(0, 10).map((log, i) => (
                <div key={i} className="mb-1 truncate"><span className="text-anga-accent">{log.type}</span>: {JSON.stringify(log.payload)}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      <Navbar />
      <main>
        <Hero />
        
        {/* Social Proof Strip */}
        <section id="social-strip" className="bg-anga-bg py-16 relative z-20 border-y border-white/5">
          <div className="container mx-auto px-4 flex flex-wrap justify-center items-center gap-12 md:gap-24">
             <div className="flex flex-col items-center">
               <span className="text-anga-accent font-light text-4xl">4.4 ★</span>
               <span className="text-anga-dim text-[9px] uppercase tracking-[3px] mt-3">Magicpin</span>
             </div>
             <div className="w-[1px] h-12 bg-white/10 hidden md:block" />
             <div className="flex flex-col items-center">
               <span className="text-anga-accent font-light text-4xl">3.9 ★</span>
               <span className="text-anga-dim text-[9px] uppercase tracking-[3px] mt-3">Justdial Verified</span>
             </div>
             <div className="w-[1px] h-12 bg-white/10 hidden md:block" />
             <div className="flex flex-col items-center text-center">
               <div className="flex gap-2 mb-3">
                 {[1,2,3,4,5].map(i => <div key={i} className="w-2 h-2 rounded-full bg-anga-accent/40" />)}
               </div>
               <span className="text-white text-xs font-light tracking-widest uppercase">{servedCount.toLocaleString()}+ Patrons Served</span>
             </div>
          </div>
        </section>

        <Features />
        <MenuHighlights />
        <Testimonials />
        <CateringBanner />
        <LocationSection />
      </main>
      <Footer />
      
      {/* Mobile Sticky Action Bar */}
      <div className={`md:hidden fixed bottom-6 left-6 right-6 z-50 bg-black/60 backdrop-blur-xl border border-white/10 p-2 grid grid-cols-2 gap-2 rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.8)] transition-all duration-500`}>
        <a 
          href="tel:+918102925526"
          onClick={(e) => { addRipple(e); trackEvent({ eventName: 'call_click', section: 'sticky_bar' }); engine.trackCTAClick('sticky', 'Call'); }}
          className="bg-white/10 text-white hover:bg-white hover:text-black py-4 rounded-full font-bold text-[10px] uppercase tracking-widest flex items-center justify-center relative overflow-hidden text-center transition-colors"
        >
          Call
        </a>
        <a 
          href={`https://wa.me/918102925526?text=I'd like to ${mobileCTA.toLowerCase()}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => { addRipple(e); trackEvent({ eventName: 'whatsapp_click', section: 'sticky_bar', metadata: { ctaText: mobileCTA } }); engine.trackCTAClick('sticky', 'WhatsApp'); }}
          className={`bg-anga-accent text-anga-bg py-4 px-2 rounded-full font-bold text-[9px] uppercase tracking-[1px] flex items-center justify-center text-center transition-all duration-300 relative overflow-hidden shadow-[0_0_20px_rgba(212,175,55,0.3)] ${isIdle ? 'idle-glow' : ''}`}
        >
          {mobileCTA}
        </a>
      </div>

      {/* AI Assistant Trigger */}
      <div className={`fixed bottom-24 right-6 z-50 transition-all duration-500`}>
        {!showAIAgent && hasClosedAI && (
           <div className="absolute bottom-20 right-0 w-48 bg-white text-anga-bg p-3 rounded-2xl rounded-br-sm shadow-2xl text-[10px] uppercase tracking-widest font-bold font-mono drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
             Need help choosing food?
           </div>
        )}
        <button 
          onClick={(e) => { addRipple(e); setShowAIAgent(true); }}
          className={`group flex items-center justify-center w-16 h-16 bg-anga-accent rounded-full text-anga-bg shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:scale-110 transition-transform relative overflow-hidden ${isIdle ? 'idle-glow' : ''}`}
        >
          <div className="absolute top-0 left-0 w-full h-full bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
          <Sparkles size={24} className="relative z-10" />
        </button>
      </div>

      <Suspense fallback={null}>
        <AIAgent 
          isOpen={showAIAgent} 
          onClose={() => setShowAIAgent(false)} 
          onFirstClose={() => setHasClosedAI(true)}
        />
      </Suspense>

      {/* Exit Intent Popup */}
      {showExitIntent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-anga-bg/90 backdrop-blur-lg">
          <div className="relative bg-white/[0.03] border border-white/10 p-12 rounded-3xl max-w-lg w-full text-center shadow-2xl overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-anga-accent" />
            <button 
              onClick={() => setShowExitIntent(false)}
              className="absolute top-6 right-6 text-anga-dim hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="w-20 h-20 bg-anga-accent/10 rounded-full flex items-center justify-center mx-auto mb-10">
              <Bell className="text-anga-accent animate-bounce" size={40} />
            </div>
            
            <h2 className="font-serif italic text-4xl text-white mb-6">Before you go —</h2>
            <p className="text-anga-dim text-lg mb-10 font-light leading-relaxed">
              {activeOffer ? activeOffer.description : 
                <>Don't miss our <span className="text-white font-normal">Today’s Special Thali</span> for just <span className="text-anga-accent font-serif text-3xl">₹99</span>.</>
              }
            </p>
            
            <a 
              href={`https://wa.me/918102925526?text=I want the ${activeOffer?.title || '₹99 Special Thali'} offer!`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                addRipple(e);
                trackEvent({ eventName: 'exit_intent_click', section: 'exit_popup' });
                engine.trackCTAClick('exit_popup', 'Claim Deal');
                setShowExitIntent(false);
              }}
              className="w-full bg-anga-accent text-anga-bg py-5 rounded-full font-bold text-xs uppercase tracking-[4px] flex items-center justify-center gap-4 transition-all group relative overflow-hidden shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:shadow-[0_0_40px_rgba(212,175,55,0.6)] transform hover:scale-105 hover:bg-white"
            >
              Claim Special Deal
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform relative z-10" />
            </a>
            
            <p className="mt-8 text-[9px] uppercase tracking-widest text-anga-dim">Valid for the next 2 hours only.</p>
          </div>
        </div>
      )}
    </div>
  );
}
