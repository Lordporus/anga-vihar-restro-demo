// src/lib/intelligence.ts

import React from 'react';

interface HeatmapPoint { x: number; y: number; val: number }
interface SectionData { id: string; timeSpent: number; scrollDepth: number; clicks: number }

class ConversionEngine {
  private sessionId: string;
  public variant: 'A' | 'B';
  public isReturning: boolean;
  public heatpoints: HeatmapPoint[] = [];
  public sectionData: Record<string, SectionData> = {};
  
  private currentSection: string = 'hero';
  private sectionEntryTime: number = Date.now();
  private maxScroll: number = 0;
  
  private fpsFrames: number = 0;
  private fpsLastTime: number = performance.now();
  public isLowPerf: boolean = false;
  
  public dataStream: Array<{ type: string, payload: any, time: string }> = [];

  constructor() {
    this.sessionId = Math.random().toString(36).substring(2, 10);
    
    // 5. Returning User Detection
    const hasVisited = localStorage.getItem('anga_visited');
    this.isReturning = !!hasVisited;
    if (!hasVisited) localStorage.setItem('anga_visited', 'true');

    // 3. A/B Testing Assignment
    const savedVariant = localStorage.getItem('anga_ab_variant');
    if (savedVariant === 'A' || savedVariant === 'B') {
      this.variant = savedVariant;
    } else {
      this.variant = Math.random() > 0.5 ? 'A' : 'B';
      localStorage.setItem('anga_ab_variant', this.variant);
    }
    
    this.logEvent('session_start', { variant: this.variant, returning: this.isReturning });
    this.startTracking();
  }

  get ctaText() {
    return this.variant === 'A' ? 'Order on WhatsApp' : 'Get Today\'s Special';
  }

  private startTracking() {
    // 2. Heatmap Tracker (Throttled Move + Clicks)
    let lastMove = 0;
    document.addEventListener('mousemove', (e) => {
      const now = Date.now();
      if (now - lastMove > 100) {
        this.recordHeatmap(e.pageX, e.pageY);
        lastMove = now;
      }
    });
    document.addEventListener('click', (e) => {
      this.recordHeatmap(e.pageX, e.pageY, 5); // heavier weight for clicks
    });

    // 9. Performance Guard
    const measurePerf = () => {
      this.fpsFrames++;
      const now = performance.now();
      if (now - this.fpsLastTime >= 1000) {
        const fps = this.fpsFrames;
        if (fps < 30) {
          this.isLowPerf = true;
          document.body.classList.add('low-perf-mode');
        }
        this.fpsFrames = 0;
        this.fpsLastTime = now;
      }
      requestAnimationFrame(measurePerf);
    };
    requestAnimationFrame(measurePerf);
  }

  private recordHeatmap(x: number, y: number, weight = 1) {
    this.heatpoints.push({ x, y, val: weight });
    if (this.heatpoints.length > 500) this.heatpoints.shift(); // Keep memory lean
    localStorage.setItem('anga_heatmap', JSON.stringify(this.heatpoints.slice(-100)));
  }

  // 1. SECTION-LEVEL ANALYTICS
  public switchSection(newSectionId: string) {
    if (this.currentSection === newSectionId) return;
    
    const timeSpent = Date.now() - this.sectionEntryTime;
    
    if (!this.sectionData[this.currentSection]) {
      this.sectionData[this.currentSection] = { id: this.currentSection, timeSpent: 0, scrollDepth: 0, clicks: 0 };
    }
    
    this.sectionData[this.currentSection].timeSpent += timeSpent;
    
    this.logEvent('section_view', {
      section: this.currentSection,
      durationInSec: Math.floor(timeSpent / 1000)
    });

    this.currentSection = newSectionId;
    this.sectionEntryTime = Date.now();
  }

  public trackCTAClick(section: string, label: string) {
    if (!this.sectionData[section]) {
      this.sectionData[section] = { id: section, timeSpent: 0, scrollDepth: 0, clicks: 0 };
    }
    this.sectionData[section].clicks += 1;
    this.logEvent('cta_click', { section, label, variant: this.variant });
    
    // Update local storage aggregate
    const clicks = parseInt(localStorage.getItem(`clicks_variant_${this.variant}`) || '0');
    localStorage.setItem(`clicks_variant_${this.variant}`, (clicks + 1).toString());
  }

  public updateScrollDepth(percent: number) {
    if (percent > this.maxScroll) {
      this.maxScroll = percent;
      if (this.maxScroll % 10 === 0) { // Log every 10%
        this.logEvent('scroll_depth', { depth: `${this.maxScroll}%` });
      }
    }
  }

  private logEvent(type: string, payload: any) {
    const log = { type, payload, time: new Date().toISOString() };
    this.dataStream.unshift(log);
    if (this.dataStream.length > 50) this.dataStream.pop();
    
    // Persist session log
    const sessionLogs = JSON.parse(localStorage.getItem(this.sessionId) || '[]');
    sessionLogs.push(log);
    localStorage.setItem(this.sessionId, JSON.stringify(sessionLogs));
    
    console.log(`[Intelligence] ${type}:`, payload);
  }
}

export const engine = new ConversionEngine();

// Ripple micro-interaction utility
export const addRipple = (e: React.MouseEvent<HTMLElement>) => {
  const button = e.currentTarget;
  const circle = document.createElement('span');
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;

  const rect = button.getBoundingClientRect();
  
  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${e.clientX - rect.left - radius}px`;
  circle.style.top = `${e.clientY - rect.top - radius}px`;
  circle.classList.add('ripple-element'); 

  const ripple = button.getElementsByClassName('ripple-element')[0];
  if (ripple) ripple.remove();

  button.appendChild(circle);
  setTimeout(() => circle.remove(), 600);
};
