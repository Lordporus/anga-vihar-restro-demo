import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const testimonials = [
  { name: 'Amit Verma', text: 'The best Handi Chicken I have ever had! A must-visit on NH-80.', rating: 5 },
  { name: 'Priya Kumari', text: 'Elegant atmosphere and divine flavours. Truly premium experience in Munger.', rating: 5 },
  { name: 'Sanjay Gupta', text: 'Exceptional service even late at night. The drive-through is a lifesaver.', rating: 4 },
  { name: 'Ritu Raj', text: 'Love the Indo-Chinese fusion here. Very high standards of hygiene.', rating: 5 },
  { name: 'Vikram Singh', text: 'Perfect stop for families. The seating is comfortable and the food is fresh.', rating: 5 },
];

export default function Testimonials() {
  const scrollRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const scrollWidth = scrollRef.current?.scrollWidth || 0;
    const viewportWidth = scrollRef.current?.offsetWidth || 0;

    gsap.to(scrollRef.current, {
      x: () => -(scrollWidth / 2),
      duration: 40,
      ease: 'none',
      repeat: -1,
    });
  }, { scope: scrollRef });

  return (
    <section id="testimonials" className="py-24 bg-anga-bg overflow-hidden border-b border-white/5">
      <div className="container mx-auto px-4 md:px-8 mb-16">
        <p className="text-[10px] uppercase tracking-[4px] text-anga-accent mb-6">Patron Voices</p>
        <h2 className="font-serif font-normal text-4xl text-white italic">
          Echoes of <span className="text-anga-accent">Excellence</span>.
        </h2>
      </div>

      <div className="relative">
        <div 
          ref={scrollRef} 
          className="flex gap-8 whitespace-nowrap py-10"
        >
          {[...testimonials, ...testimonials].map((t, i) => (
            <div 
              key={i} 
              className="inline-block min-w-[350px] bg-white/[0.02] border border-white/5 p-8 rounded-2xl"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-anga-accent" />
                ))}
              </div>
              <p className="text-sm font-light text-white/60 mb-6 leading-relaxed whitespace-normal italic drop-shadow-sm">
                "{t.text}"
              </p>
              <p className="text-[10px] uppercase tracking-widest text-white font-bold">— {t.name}</p>
            </div>
          ))}
        </div>
        
        {/* Gradients to fade edges */}
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-anga-bg to-transparent pointer-events-none z-10"></div>
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-anga-bg to-transparent pointer-events-none z-10"></div>
      </div>
    </section>
  );
}
