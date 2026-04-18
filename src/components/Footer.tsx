import { Facebook, Instagram, MessageSquare, Phone, MapPin } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { engine, addRipple } from '../lib/intelligence';

export default function Footer() {
  return (
    <footer className="bg-anga-bg text-white pt-40 pb-20 border-t border-white/5">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-32">
          <div className="space-y-10">
            <a href="#" className="flex items-center gap-2 group">
              <span className="font-serif italic font-normal text-3xl tracking-tighter text-anga-white group-hover:text-anga-accent transition-colors">
                Anga Vihar.
              </span>
            </a>
            <p className="text-anga-dim leading-relaxed font-light text-sm max-w-xs">
              Munger's premier highway dining destination. A refined culinary journey where tradition meets sophisticated excellence on NH-80.
            </p>
            <div className="flex gap-8 pt-4">
              <a href="https://facebook.com" className="text-anga-dim hover:text-anga-accent transition-colors">
                <Facebook size={18} />
              </a>
              <a href="https://instagram.com" className="text-anga-dim hover:text-anga-accent transition-colors">
                <Instagram size={18} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[3px] text-white font-bold mb-10">Experience</h4>
            <ul className="space-y-6 text-anga-dim text-xs font-light tracking-wider">
              <li><a href="#" className="hover:text-anga-white transition-colors">The Journey</a></li>
              <li><a href="#menu" className="hover:text-anga-white transition-colors">Signature Menu</a></li>
              <li><a href="#catering" className="hover:text-anga-white transition-colors">Bespoke Catering</a></li>
              <li><a href="#location" className="hover:text-anga-white transition-colors">Find the Destination</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[3px] text-white font-bold mb-10">Selection</h4>
            <ul className="space-y-6 text-anga-dim text-xs font-light tracking-wider">
              <li>Mughlai Specials</li>
              <li>Traditional Handi</li>
              <li>Tandoori Art</li>
              <li>Coastal Dosa</li>
              <li>Indo-Chinese Fusion</li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[3px] text-white font-bold mb-10">Consultation</h4>
            <ul className="space-y-6">
              <li 
                className="flex items-start gap-4 text-anga-dim text-xs font-light tracking-wider cursor-pointer group relative overflow-hidden"
                onClick={(e) => { addRipple(e as any); trackEvent({ eventName: 'call_click', section: 'footer_contact' }); engine.trackCTAClick('footer', 'Call Phone'); }}
              >
                <Phone size={14} className="text-anga-accent shrink-0 group-hover:scale-110 transition-transform relative z-10" />
                <span className="group-hover:text-white transition-colors relative z-10">+91 81029 25526</span>
              </li>
              <li 
                className="flex items-start gap-4 text-anga-dim text-xs font-light tracking-wider cursor-pointer group relative overflow-hidden"
                onClick={(e) => {
                  addRipple(e as any);
                  trackEvent({ eventName: 'whatsapp_click', section: 'footer_whatsapp' });
                  engine.trackCTAClick('footer', 'WhatsApp Contact');
                  window.open('https://wa.me/918102925526', '_blank');
                }}
              >
                <MessageSquare size={14} className="text-anga-green shrink-0 group-hover:scale-110 transition-transform relative z-10" />
                <span className="text-anga-green font-bold group-hover:text-white transition-colors relative z-10">WhatsApp Concierge</span>
              </li>
              <li className="flex items-start gap-4 text-anga-dim text-xs font-light tracking-wider leading-relaxed">
                <MapPin size={14} className="text-anga-accent shrink-0" />
                <span>NH-80, Safiyabad, Munger, Bihar</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-10 font-mono text-[9px] text-anga-dim uppercase tracking-[2px]">
          <p>© {new Date().getFullYear()} Anga Vihar. All Rights Reserved.</p>
          <div className="flex gap-12">
            <p>Defining the Next Standard</p>
            <p className="flex items-center gap-2">
              Crafted in <span className="text-anga-accent">Bihar</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
