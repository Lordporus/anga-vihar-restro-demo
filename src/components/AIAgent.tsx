import React, { useState, useRef, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import { X, MessageSquare, Send } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { supabase } from '../lib/supabase';

interface AIAgentProps {
  isOpen: boolean;
  onClose: () => void;
  onFirstClose: () => void;
}

interface Message {
  type: 'bot' | 'user';
  text: string;
}

interface AiKnowledge {
  key: string;
  value: string;
}

// Intent Classification
type Intent = 'ORDER_INTENT' | 'CATERING_INTENT' | 'GENERAL_INFO' | 'PORTION_INTENT' | 'UNKNOWN';

function detectIntent(text: string): Intent {
  const msg = text.toLowerCase();
  
  // Checking for portion micro-commitment response
  if (msg.match(/half|full|one|two|plate/)) return 'PORTION_INTENT';
  if (msg.match(/order|food|delivery|hungry|eat|thali|biryani|chicken|tandoori/)) return 'ORDER_INTENT';
  if (msg.match(/wedding|event|party|cater|birthday|bulk|guest|people/)) return 'CATERING_INTENT';
  if (msg.match(/menu|time|open|close|location|where|price|cost|contact/)) return 'GENERAL_INFO';
  return 'UNKNOWN';
}

export default function AIAgent({ isOpen, onClose, onFirstClose }: AIAgentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    { type: 'bot', text: 'Hi 👋 Looking for fresh, hot food or planning an event today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userMsgCount, setUserMsgCount] = useState(0);
  const [urgencyUsed, setUrgencyUsed] = useState(false);
  const [hasFollowedUp, setHasFollowedUp] = useState(false);
  const [knowledge, setKnowledge] = useState<AiKnowledge[]>([]);

  useEffect(() => {
    fetchKnowledge();
  }, []);

  const fetchKnowledge = async () => {
    try {
      const { data } = await supabase.from('ai_knowledge').select('*');
      if (data) setKnowledge(data);
    } catch(err) {}  // ignore
  };

  useEffect(() => {
    if (isOpen) {
      trackEvent({ eventName: 'ai_open', section: 'ai_agent' });
      gsap.fromTo(containerRef.current, 
        { scale: 0.9, opacity: 0, y: 20 },
        { scale: 1, opacity: 1, y: 0, duration: 0.4, ease: 'power4.out' }
      );
      resetInactivityTimer();
    } else {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    }
    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    if (!hasFollowedUp && messages.length === 1 && isOpen) {
      inactivityTimerRef.current = setTimeout(() => {
        setMessages(prev => [...prev, { type: 'bot', text: 'I can help you place a quick order or show today’s special.' }]);
        setHasFollowedUp(true);
      }, 10000);
    }
  }, [hasFollowedUp, messages.length, isOpen]);

  const getAIResponse = (userText: string, currentCount: number): string => {
    const msg = userText.toLowerCase();

    // Check dynamic AI knowledge first (exact or partial keyword match on the "key")
    const matchedKnowledge = knowledge.find(k => msg.includes(k.key.toLowerCase()));
    if (matchedKnowledge) {
      return matchedKnowledge.value;
    }

    const intent = detectIntent(userText);

    // SECTION 7: CONVERSATION CONTROL -> Push CTA after 3 messages
    if (currentCount >= 3) {
      return "Perfect. Let's get this prepared fresh and hot! ⚡ Confirm your order on WhatsApp in 10 seconds?";
    }

    // SECTION 2: MICRO-COMMITMENT FLOW step 2
    if (intent === 'PORTION_INTENT') {
      return "Awesome choice 👍 Want to confirm your order now on WhatsApp so we can start preparing?";
    }

    // SECTION 1, 3, 5: SPECIFIC RECOMMENDATION + LOSS AVERSION + DEFAULT DECISION
    if (intent === 'ORDER_INTENT') {
      if (!urgencyUsed && Math.random() > 0.4) {
        setUrgencyUsed(true);
        return "Got it 👍 Most people here love our Chicken Biryani 🔥. Want Chicken Biryani or the Tandoori Combo? (The Biryani usually gets sold out by evening!)";
      }
      return "Great choice 👍 Fresh, hot, and just made. Half or full portion?";
    }

    // SECTION 2 & 4: CATERING MICRO-COMMITMENT & SOCIAL PROOF
    if (intent === 'CATERING_INTENT') {
      return "Nice! 🤝 A lot of families love our Thali spreads for events. Are you planning for 50 or 100+ guests?";
    }

    if (intent === 'GENERAL_INFO') {
      if (msg.match(/time|open/i)) {
        return "We're open 10 AM to 11 PM! Perfect for a family dinner tonight. Want Chicken Biryani or our Tandoori combo?";
      }
      if (msg.match(/location/i)) {
        return "We're at NH-80, Safiyabad. Want me to confirm your order on WhatsApp so it's ready hot when you arrive?";
      }
      if (msg.match(/price|cost/i)) {
        return "Our meals average around ₹400 for two. Our lunch crowd loves the Thali combo! Want to try that?";
      }
      if (!urgencyUsed) {
        setUrgencyUsed(true);
        return "Got it 👍 Here's a tip: Our signature Biryani is moving very fast today! 🔥 Want to try that or the Tandoori combo?";
      }
      return "Got it 👍 Want to see the menu or today's special?";
    }
    
    // SECTION 9: RESPONSE STRUCTURE -> Ack + Recommend + Action
    return "Sounds great 👍 Our Chicken Biryani is a top choice here. Want me to place that for you on WhatsApp in 10 seconds?";
  };

  const handleSend = async (e?: React.FormEvent, presetMsg?: string) => {
    e?.preventDefault();
    const userText = presetMsg || input.trim();
    if (!userText) return;

    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);

    setMessages(prev => [...prev, { type: 'user', text: userText }]);
    setInput('');
    setLoading(true);
    setUserMsgCount(prev => prev + 1);

    trackEvent({ eventName: 'ai_message_sent', section: 'ai_agent', metadata: { message: userText } });

    try {
      setTimeout(() => {
        const response = getAIResponse(userText, userMsgCount);
        setMessages(prev => [...prev, { type: 'bot', text: response }]);
        setLoading(false);
      }, 600);
    } catch (error) {
      setMessages(prev => [...prev, { type: 'bot', text: "Let's confirm your order on WhatsApp in 10 seconds!" }]);
      setLoading(false);
    }
  };

  const handleQuickAction = (action: string) => {
    trackEvent({ eventName: 'ai_cta_click', section: 'ai_agent', metadata: { action } });
    
    if (action === 'Menu') {
      handleSend(undefined, "I want to see today's special");
      setTimeout(() => {
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
      }, 1000);
    } else if (action === 'Order') {
      window.open('https://wa.me/918102925526?text=I want to confirm an order', '_blank');
    } else if (action === 'Catering') {
      handleSend(undefined, "I need catering info");
    } else if (action === 'Call') {
      window.open('tel:+918102925526');
    }
  };

  const handleClose = () => {
    onFirstClose();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-end justify-end p-4 pointer-events-none">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto transition-opacity" onClick={handleClose} />
      
      <div 
        ref={containerRef}
        className="w-full max-w-[380px] bg-anga-bg border border-white/10 rounded-2xl shadow-2xl flex flex-col pointer-events-auto relative z-10 overflow-hidden"
        style={{ maxHeight: '85vh', height: '600px' }}
      >
        <div className="bg-white/5 border-b border-white/10 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-anga-accent flex items-center justify-center relative">
              <div className="absolute inset-0 bg-anga-accent animate-ping rounded-full opacity-50" />
              <MessageSquare size={14} className="text-anga-bg" />
            </div>
            <div>
              <h3 className="text-white text-sm font-bold tracking-wider">Anga Vihar Sales Assistant</h3>
              <p className="text-anga-green text-[10px] uppercase tracking-widest font-bold">Online</p>
            </div>
          </div>
          <button onClick={handleClose} className="text-anga-dim hover:text-white transition-colors p-1">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-light text-sm hide-scrollbar" style={{ scrollbarWidth: 'none' }}>
          <div className="text-center text-[10px] text-anga-dim uppercase tracking-widest mb-4">Rated 4.4★ Locally</div>
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.type === 'user' 
                    ? 'bg-anga-accent text-anga-bg rounded-tr-sm' 
                    : 'bg-white/10 text-white border border-white/5 rounded-tl-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/10 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1 items-center h-10">
                <div className="w-1.5 h-1.5 bg-anga-dim rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-anga-dim rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                <div className="w-1.5 h-1.5 bg-anga-dim rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-3 border-t border-white/5 flex gap-2 overflow-x-auto hide-scrollbar">
           <button onClick={() => handleQuickAction('Order')} className="whitespace-nowrap bg-anga-accent text-anga-bg font-bold text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full transition-all flex items-center gap-1">Fast WhatsApp Order ⚡</button>
           <button onClick={() => handleQuickAction('Menu')} className="whitespace-nowrap bg-white/5 hover:bg-white/20 text-white text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-white/10 transition-colors">Today's Special</button>
           <button onClick={() => handleQuickAction('Catering')} className="whitespace-nowrap bg-white/5 hover:bg-white/20 text-white text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-white/10 transition-colors">Event Booking</button>
           <button onClick={() => handleQuickAction('Call')} className="whitespace-nowrap bg-white/5 hover:bg-white/20 text-white text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-white/10 transition-colors">Call Restaurant</button>
        </div>

        <div className="p-4 bg-white/5 border-t border-white/5">
          <form onSubmit={(e) => handleSend(e)} className="relative flex items-center">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type here..."
              className="w-full bg-black/40 border border-white/10 rounded-full pl-5 pr-12 py-3 text-sm text-white focus:outline-none focus:border-anga-accent transition-colors"
            />
            <button 
              type="submit"
              disabled={!input.trim() || loading}
              className="absolute right-2 w-8 h-8 flex items-center justify-center bg-anga-accent text-anga-bg rounded-full disabled:opacity-50 disabled:bg-white/20 disabled:text-white/50 transition-all"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
