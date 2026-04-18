import { useRef, useState, useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { engine, addRipple } from '../lib/intelligence';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { supabase } from '../lib/supabase';

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const container = useRef<HTMLDivElement>(null);
  const mediaContainerRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLVideoElement>(null);
  const [viewers, setViewers] = useState(12);

  // Dynamic Content
  const [headline, setHeadline] = useState(<>Defining the <span className="italic text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.8)] [text-shadow:0_0_40px_rgba(212,175,55,0.4)]">Next</span> Standard.</>);
  const [subheadline, setSubheadline] = useState("Experience authentic flavours on NH-80. Where tradition meets sophisticated multi-cuisine dining in Munger.");
  const [ctaText, setCtaText] = useState("Explore the Menu");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80");

  useEffect(() => {
    // Session-based urgency: Randomized but believable numbers
    const randomViewers = Math.floor(Math.random() * 8) + 8; // 8-15
    setViewers(randomViewers);
    
    // Fetch live data
    fetchHeroData();
  }, []);

  const fetchHeroData = async () => {
    try {
      const { data, error } = await supabase.from('hero').select('*').limit(1).single();
      if (data) {
        if (data.headline) setHeadline(<>{data.headline}</>);
        if (data.subheadline) setSubheadline(data.subheadline);
        if (data.cta_text) setCtaText(data.cta_text);
        if (data.image_url) setImageUrl(data.image_url);
      }
    } catch(err) {
      // ignore
    }
  };

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      // Media Container Mask Reveal
      gsap.fromTo(mediaContainerRef.current, 
        { clipPath: 'inset(100% 0 0 0 rounded-tl-[100px])' },
        { clipPath: 'inset(0% 0 0 0 rounded-tl-[100px])', duration: 2, ease: 'power3.inOut' }
      );

      // Subtle Ken Burns zooming
      gsap.to(mediaRef.current, {
        scale: 1.15,
        duration: 30,
        ease: 'none',
        repeat: -1,
        yoyo: true
      });

      // Parallax Depth on Scroll
      gsap.to(mediaContainerRef.current, {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: container.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      // Content entrance
      gsap.fromTo('.hero-content > *', 
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.15,
          ease: 'power3.out',
          delay: 0.5
        }
      );
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <section id="hero" ref={container} className="relative h-[100dvh] min-h-[600px] flex items-center overflow-hidden bg-anga-bg px-4 md:px-20">
      {/* High-Realism Video Frame */}
      <div 
        ref={mediaContainerRef}
        className="absolute right-0 bottom-0 w-full md:w-[50%] h-[75%] md:h-[90%] z-0 rounded-tl-[100px] border-l border-t border-white/5 overflow-hidden"
      >
        <video 
          ref={mediaRef}
          autoPlay muted loop playsInline
          poster={imageUrl}
          className="absolute inset-0 w-full h-full object-cover origin-center brightness-[0.35] contrast-[1.0] opacity-80 blur-[2px]"
        >
          <source src="https://cdn.pixabay.com/video/2021/04/05/70162-534639434_tiny.mp4" type="video/mp4" />
          <source src="https://assets.mixkit.co/videos/preview/mixkit-meat-on-a-grill-42291-large.mp4" type="video/mp4" />
        </video>
        {/* Dark overlay for text readability & premium feel */}
        <div className="absolute inset-0 bg-gradient-to-t from-anga-bg via-anga-bg/50 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-anga-bg via-transparent to-transparent hidden md:block"></div>
        
        <div className="absolute top-10 right-10 font-mono text-[10px] text-anga-dim tracking-[2px] backdrop-blur-md px-3 py-1 bg-black/20 border border-white/10 rounded-full">EST. MMXXIV</div>
      </div>
      
      <div className="container relative z-10 mx-auto hero-content">
        <div className="flex items-center gap-3 mb-6 opacity-0 translate-y-10">
          <p className="text-[10px] uppercase tracking-[4px] text-anga-accent font-bold drop-shadow-md">
            Premium Dining Experience
          </p>
          <span className="w-1 h-1 rounded-full bg-anga-accent/40" />
          <p className="text-[9px] uppercase tracking-[2px] text-anga-white animate-pulse bg-white/10 px-2 py-0.5 rounded-sm backdrop-blur-md">
            {viewers} people viewed today
          </p>
        </div>
        <h1 className="font-serif font-normal text-6xl md:text-8xl lg:text-[110px] mb-8 leading-[0.9] max-w-4xl text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] relative z-10 opacity-0 translate-y-10">
          {headline}
        </h1>
        <p className="text-sm md:text-base text-white/50 mb-16 max-w-sm md:ml-24 leading-relaxed font-light drop-shadow-[0_4px_10px_rgba(0,0,0,1)] relative z-10 opacity-0 translate-y-10">
          {subheadline}
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-12 md:ml-24 relative z-20 opacity-0 translate-y-10">
          <div className="absolute -left-10 w-32 h-32 bg-anga-accent/20 blur-[50px] pointer-events-none rounded-full"></div>
          <a 
            href="#menu"
            onClick={(e) => {
              addRipple(e);
              trackEvent({ eventName: 'whatsapp_click', section: 'hero_cta' });
              engine.trackCTAClick('hero', 'Explore Menu');
            }}
            className="group inline-flex items-center gap-4 bg-anga-accent text-anga-bg py-5 px-10 rounded-full text-xs uppercase tracking-[3px] font-bold transition-all relative overflow-hidden shadow-[0_0_30px_rgba(212,175,55,0.3)] hover:shadow-[0_0_50px_rgba(212,175,55,0.6)] hover:bg-white hover:text-anga-bg transform hover:scale-105"
          >
            {ctaText}
            <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
          </a>
        </div>
      </div>

      {/* Vertical Scroll Indicator */}
      <div className="absolute right-10 top-1/2 -translate-y-1/2 hidden md:flex flex-col items-center gap-10 z-20 mix-blend-difference">
        <p className="vertical-rl font-mono text-[9px] uppercase tracking-[3px] text-white/50">Scroll to Explore</p>
        <div className="w-[1px] h-32 bg-gradient-to-b from-white/50 to-transparent"></div>
      </div>
    </section>
  );
}
