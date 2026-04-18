import { Phone, MessageSquare, Menu as MenuIcon, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { trackEvent } from '../lib/analytics';
import { engine, addRipple } from '../lib/intelligence';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#' },
    { name: 'Menu', href: '#menu' },
    { name: 'Catering', href: '#catering' },
    { name: 'Location', href: '#location' },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled ? 'bg-anga-bg/90 backdrop-blur-md border-b border-white/5 py-3' : 'bg-transparent py-6'
      }`}
    >
      <div className="container mx-auto px-4 md:px-8 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2 group">
          <span className="font-serif italic font-normal text-2xl tracking-tighter text-anga-white group-hover:text-anga-accent transition-colors">
            Anga Vihar.
          </span>
        </a>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href}
              className="text-[11px] font-semibold text-anga-dim hover:text-anga-white transition-colors uppercase tracking-[2px]"
            >
              {link.name}
            </a>
          ))}
          <a 
            href="https://wa.me/918102925526"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => { addRipple(e as any); trackEvent({ eventName: 'whatsapp_click', section: 'navbar_desktop' }); engine.trackCTAClick('nav', 'Inquire'); }}
            className="group inline-flex items-center gap-2 border border-anga-accent text-anga-accent hover:bg-anga-accent hover:text-anga-bg px-6 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-[2px] transition-all relative overflow-hidden shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
          >
            Inquire
          </a>
        </div>

        {/* Mobile Toggle */}
        <button 
          className={`md:hidden p-2 rounded-lg text-white`}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={28} /> : <MenuIcon size={28} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-anga-bg/95 md:hidden border-t border-white/10 pb-4"
          >
            <div className="flex flex-col p-6 gap-4 border border-white/10 mx-4 mt-2 rounded-2xl bg-black/40 backdrop-blur-md shadow-2xl">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href}
                  className="text-sm font-medium text-white/80 py-3 border-b border-white/10 last:border-0 hover:text-anga-accent transition-colors uppercase tracking-widest text-center"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <div className="flex flex-col gap-3 mt-4">
                <a 
                  href="https://wa.me/918102925526"
                  onClick={(e) => { addRipple(e as any); trackEvent({ eventName: 'whatsapp_click', section: 'navbar_mobile' }); engine.trackCTAClick('nav_mobile', 'WhatsApp'); }}
                  className="bg-anga-accent text-anga-bg py-4 rounded-full font-bold flex items-center justify-center gap-3 text-xs uppercase tracking-[3px] shadow-[0_0_20px_rgba(212,175,55,0.3)] relative overflow-hidden"
                >
                  <MessageSquare size={16} />
                  WhatsApp Concierge
                </a>
                <a 
                  href="tel:+918102925526"
                  onClick={(e) => { addRipple(e as any); trackEvent({ eventName: 'call_click', section: 'navbar_mobile' }); engine.trackCTAClick('nav_mobile', 'Call Phone'); }}
                  className="bg-white/10 text-white py-4 rounded-full font-bold flex items-center justify-center gap-3 text-xs uppercase tracking-[3px] border border-white/10 relative overflow-hidden"
                >
                  <Phone size={16} />
                  Call Us
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
