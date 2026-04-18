import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Car, Utensils, Users, MapPin } from 'lucide-react';
import SafeImage from './SafeImage';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Features() {
    const container = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // Feature cards fade in
    gsap.from('.feature-card', {
      scrollTrigger: {
        trigger: container.current,
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      },
      y: 40,
      opacity: 0,
      duration: 1.5,
      stagger: 0.15,
      ease: 'power4.out'
    });

    // Storytelling image reveal
    gsap.fromTo(imageContainerRef.current,
      { clipPath: 'inset(0% 100% 0% 0%)', scale: 1.05, opacity: 0 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        scale: 1,
        opacity: 1,
        duration: 2,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: container.current,
          start: 'top 75%',
        }
      }
    );

    // Subtle parallax on the storytelling image
    gsap.to(imageContainerRef.current, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: container.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });

  }, { scope: container });

  const features = [
    {
      icon: <Car className="text-anga-accent" size={32} />,
      title: 'Drive-Through',
      desc: "Munger's rare drive-through experience. Grab your favourites without leaving your car."
    },
    {
      icon: <MapPin className="text-anga-accent" size={32} />,
      title: 'NH-80 Location',
      desc: 'Conveniently located at Safiyabad for travelers and locals alike.'
    },
    {
      icon: <Users className="text-anga-accent" size={32} />,
      title: 'Event Catering',
      desc: 'From birthdays to weddings, we bring our flavours to your special moments.'
    },
    {
      icon: <Utensils className="text-anga-accent" size={32} />,
      title: 'Multi-Cuisine',
      desc: 'Authentic North Indian, Mughlai, Chinese, and South Indian delicacies.'
    }
  ];

  return (
    <section id="features" ref={container} className="py-32 bg-anga-bg overflow-hidden border-t border-white/5">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">
          
          {/* Left Column: Text & Features */}
          <div className="lg:w-1/2 flex flex-col justify-center">
            <div className="mb-16">
              <p className="text-[10px] uppercase tracking-[4px] text-anga-accent mb-6">Our Services</p>
              <h2 className="font-serif font-normal text-4xl md:text-5xl lg:text-6xl text-white mb-8">
                Cultivating the <span className="italic">Fine Art</span> of Dining.
              </h2>
              <p className="text-sm text-white/60 leading-relaxed font-light max-w-md drop-shadow-sm">
                We focus on quality, comfort, and authentic taste to make every meal a refined experience. From our warm, elegant dining room to the convenience of our drive-through.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-t border-white/5 pt-12">
              {features.map((feature, idx) => (
                <div 
                  key={idx}
                  className="feature-card group"
                >
                  <div className="mb-6 text-anga-accent/70 group-hover:text-anga-accent group-hover:scale-110 transition-all duration-500 origin-left">
                    {feature.icon}
                  </div>
                  <h3 className="font-serif text-xl text-white mb-3 italic">
                    {feature.title}
                  </h3>
                  <p className="text-white/50 text-xs leading-relaxed font-light">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Visual Storytelling */}
          <div ref={imageContainerRef} className="lg:w-1/2 relative min-h-[500px] lg:min-h-[700px] rounded-2xl overflow-hidden group bg-white/5">
            {/* Fake 3D depth layer */}
            <div className="absolute inset-x-10 -bottom-10 h-1/2 bg-anga-accent/20 blur-[100px] rounded-full z-0 pointer-events-none"></div>
            
            <SafeImage 
              src="https://images.unsplash.com/photo-1550966841-3ee3ad366041?q=80&w=1000&auto=format&fit=crop" 
              alt="Restaurant Ambience"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover origin-center brightness-[0.6] contrast-[1.0] transition-transform duration-1000 ease-out group-hover:scale-105 z-10"
              containerClassName="absolute inset-0 w-full h-full"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-anga-bg via-transparent to-transparent z-20"></div>
            
            <div className="absolute bottom-10 left-10 right-10 z-30">
              <div className="backdrop-blur-md bg-black/30 border border-white/10 p-6 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-white font-serif text-xl italic mb-1">Ambiance</p>
                  <p className="text-[10px] text-anga-dim uppercase tracking-widest">Designed for Comfort</p>
                </div>
                <div className="text-anga-accent flex">
                  {[1,2,3,4,5].map(i => <span key={i}>★</span>)}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
