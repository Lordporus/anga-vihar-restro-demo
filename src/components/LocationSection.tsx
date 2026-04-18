import { useState, useEffect } from 'react';
import { MapPin, Phone, Clock, Navigation } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { engine, addRipple } from '../lib/intelligence';
import { supabase } from '../lib/supabase';

export default function LocationSection() {
  const [info, setInfo] = useState({
    address: 'NH-80, Safiyabad, Gauripur / Maksuspur, Munger, Bihar',
    timing: 'Monday - Sunday: 10:00 AM - 11:00 PM',
    phone: '+91 81029 25526'
  });

  useEffect(() => {
    fetchInfo();
  }, []);

  const fetchInfo = async () => {
    try {
      const { data } = await supabase.from('restaurant_info').select('*').limit(1).single();
      if (data) {
        setInfo({
          address: data.address || info.address,
          timing: data.timing || info.timing,
          phone: data.phone || info.phone
        });
      }
    } catch(err) {} 
  };

  return (
    <section id="location" className="py-32 bg-anga-bg border-t border-white/5">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="space-y-16">
            <div>
              <p className="text-[10px] uppercase tracking-[4px] text-anga-accent mb-6">Our Location</p>
              <h2 className="font-serif font-normal text-4xl md:text-6xl text-white">
                Visit Us on <span className="italic text-anga-accent">NH-80</span>.
              </h2>
            </div>

            <div className="space-y-12">
              <div className="flex items-start gap-8">
                <div className="text-anga-accent shrink-0 mt-1">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="font-serif italic text-xl mb-2 text-white">Our Address</h4>
                  <p className="text-white/60 text-sm font-light leading-relaxed">{info.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-8">
                <div className="text-anga-accent shrink-0 mt-1">
                  <Clock size={24} />
                </div>
                <div>
                  <h4 className="font-serif italic text-xl mb-2 text-white">Working Hours</h4>
                  <p className="text-white/60 text-sm font-light">{info.timing}</p>
                  <p className="text-anga-accent text-[10px] uppercase tracking-widest mt-2 font-bold">Drive-through open till Late</p>
                </div>
              </div>

              <div className="flex items-start gap-8">
                <div className="text-anga-accent shrink-0 mt-1">
                  <Phone size={24} />
                </div>
                <div>
                  <h4 className="font-serif italic text-xl mb-2 text-white">Contact</h4>
                  <p 
                    className="text-white/60 text-sm font-light hover:text-white transition-colors cursor-pointer relative overflow-hidden inline-block"
                    onClick={(e) => { addRipple(e as any); trackEvent({ eventName: 'call_click', section: 'location_contact' }); engine.trackCTAClick('location', 'Call Phone'); }}
                  >
                    {info.phone}
                  </p>
                  <p className="text-white/60 text-sm font-light">hospitality@angavihar.com</p>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <a 
                href="https://www.google.com/maps/dir/?api=1&destination=25.3750,86.4740" 
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => { addRipple(e as any); trackEvent({ eventName: 'call_click', section: 'location_directions' }); engine.trackCTAClick('location', 'Get Directions'); }}
                className="group inline-flex items-center gap-4 bg-white/5 border border-white/10 hover:border-anga-accent text-white py-4 px-8 rounded-full text-xs uppercase tracking-[3px] font-bold transition-all relative overflow-hidden shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]"
              >
                Journey to Us
                <Navigation size={18} className="text-anga-accent group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </div>

          <div className="h-[600px] w-full bg-anga-bg border border-white/10 rounded-[4px] overflow-hidden grayscale brightness-[0.4] contrast-100 opacity-80 hover:grayscale-0 hover:brightness-100 hover:opacity-100 transition-all duration-1000">
             <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3604.4567228345!2d86.4740!3d25.3750!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjXCsDIyJzMwLjAiTiA4NsKwMjgnMjYuNCJF!5e0!3m2!1sen!2sin!4v1600000000000!5m2!1sen!2sin" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
             ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
}
