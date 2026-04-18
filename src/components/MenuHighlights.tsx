import { useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MessageSquare, ArrowRight } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { engine, addRipple } from '../lib/intelligence';
import SafeImage from './SafeImage';
import { supabase } from '../lib/supabase';

const DEFAULT_DISHES = [
  {
    name: 'Chicken Biryani',
    price: '₹249',
    tag: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Slow-cooked aromatic basmati rice with tender marinated chicken and secret spices.'
  },
  {
    name: 'Butter Masala',
    price: '₹189',
    tag: 'Vegetarian',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Creamy tomato-based gravy with cubes of succulent cottage cheese and butter.'
  },
  {
    name: 'Tandoori Platter',
    price: '₹349',
    tag: 'Chef Special',
    image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'An assortment of kebabs, tikkas, and tandoori specialities served with mint chutney.'
  },
  {
    name: 'Special Thali',
    price: '₹149',
    tag: 'Daily',
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97eb4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'A complete meal with dal, paneer, rice, roti, salad, and dessert.'
  }
];

export default function MenuHighlights() {
  const container = useRef<HTMLDivElement>(null);
  const [dishes, setDishes] = useState(DEFAULT_DISHES);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const { data, error } = await supabase.from('menu_items').select('*').eq('available', true).limit(4);
      if (data && data.length > 0) {
        setDishes(data.map((item: any) => ({
          name: item.name,
          price: '₹' + item.price,
          tag: item.category,
          image: item.image_url,
          description: 'Authentic local preparation.'
        })));
      }
    } catch(err) {
      // ignore
    }
  };

  useGSAP(() => {
    // Staggered Clip-Path image reveals
    gsap.utils.toArray('.menu-image-container').forEach((container: any, i) => {
      gsap.fromTo(container, 
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 2,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 85%',
          }
        }
      );
      
      const img = container.querySelector('img.main-img');
      gsap.fromTo(img,
        { scale: 1.2 },
        { 
          scale: 1, 
          duration: 2, 
          ease: 'power4.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 85%',
          }
        }
      );
    });

    gsap.from('.dish-info', {
      scrollTrigger: {
        trigger: container.current,
        start: 'top 70%',
      },
      y: 40,
      opacity: 0,
      duration: 1.5,
      stagger: 0.15,
      ease: 'power4.out'
    });
  }, { scope: container });

  return (
    <section id="menu" ref={container} className="py-32 bg-anga-bg overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
      
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row items-end justify-between mb-24 gap-12">
          <div className="max-w-2xl">
            <p className="text-[10px] uppercase tracking-[4px] text-anga-accent mb-6">Signature Selection</p>
            <h2 className="font-serif font-normal text-4xl md:text-6xl text-white">
              Curation of <span className="italic">Fine Flavours</span>.
            </h2>
          </div>
          <a 
            href="https://wa.me/918102925526?text=Send me your full menu"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => { addRipple(e); trackEvent({ eventName: 'whatsapp_click', section: 'menu_full_request' }); engine.trackCTAClick('menu', 'Get Full Menu'); }}
            className="group inline-flex items-center gap-4 bg-white/5 border border-white/10 hover:border-anga-accent text-white py-4 px-8 rounded-full text-xs uppercase tracking-[3px] font-bold transition-all relative overflow-hidden shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]"
          >
            Get Menu on WhatsApp
            <ArrowRight size={18} className="text-anga-accent group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 perspective-[1000px]">
          {dishes.map((dish, idx) => (
            <div 
              key={idx}
              className="dish-card group relative"
            >
              <div className="menu-image-container relative mb-6 overflow-hidden rounded-md cursor-pointer transition-all duration-700 ease-out group-hover:-rotate-2 group-hover:scale-[1.02]">
                {/* Fake 3D glow blur layer */}
                <div 
                  className="absolute inset-0 bg-cover bg-center blur-2xl opacity-0 group-hover:opacity-40 transition-opacity duration-700 z-0 scale-110 translate-y-4"
                  style={{ backgroundImage: `url(${dish.image})` }}
                ></div>
                
                <SafeImage 
                  src={dish.image} 
                  alt={dish.name}
                  className="main-img relative z-10 w-full aspect-[3/4] object-cover contrast-[1.0] saturate-[1.0] brightness-90 transition-transform duration-1000 ease-out group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-anga-bg/80 via-transparent to-transparent z-10 opacity-60"></div>
                
                <div className="absolute top-4 left-4 z-20">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-anga-accent border border-anga-accent px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-sm">
                    {dish.tag}
                  </span>
                </div>
              </div>
              <div className="space-y-4 dish-info">
                <div className="flex items-baseline justify-between border-b border-white/10 pb-2">
                  <h3 className="font-serif italic text-xl text-white tracking-wide">
                    {dish.name}
                  </h3>
                  <span className="font-mono text-sm text-anga-accent font-light">
                    {dish.price}
                  </span>
                </div>
                <p className="text-white/60 text-xs leading-relaxed font-light drop-shadow-sm">
                  {dish.description}
                </p>
                <a 
                  href={`https://wa.me/918102925526?text=I'd like to order ${dish.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => { addRipple(e); trackEvent({ eventName: 'whatsapp_click', section: `menu_item_${dish.name}` }); engine.trackCTAClick('menu', `Dish: ${dish.name}`); }}
                  className="inline-flex text-[10px] uppercase tracking-[2px] text-white/50 hover:text-anga-accent transition-colors items-center gap-2 mt-2 relative overflow-hidden group-hover:text-anga-accent/80 font-semibold"
                >
                  Request Dish <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
