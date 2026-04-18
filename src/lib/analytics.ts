/**
 * Simple analytics utility for conversion tracking.
 * This logs events to console and could be easily connected to Google Analytics.
 */

export type ConversionEvent = {
  eventName: 'whatsapp_click' | 'call_click' | 'form_submit' | 'exit_intent_click' | 'ai_open' | 'ai_message_sent' | 'ai_cta_click';
  section: string;
  metadata?: Record<string, any>;
};

export const trackEvent = (event: ConversionEvent) => {
  const timestamp = new Date().toISOString();
  const payload = {
    ...event,
    timestamp,
    url: window.location.href,
    userAgent: navigator.userAgent,
  };

  // Log to console for development/demo purposes
  console.log('📊 [Analytics Event]:', payload);

  // Example of how to send to GA if it were installed:
  // if (window.gtag) {
  //   window.gtag('event', event.eventName, {
  //     event_category: 'conversion',
  //     event_label: event.section,
  //     ...event.metadata
  //   });
  // }
};

/**
 * Higher-order function to wrap a click handler with tracking.
 */
export const withTracking = (
  handler: () => void,
  event: ConversionEvent
) => {
  return () => {
    trackEvent(event);
    handler();
  };
};
