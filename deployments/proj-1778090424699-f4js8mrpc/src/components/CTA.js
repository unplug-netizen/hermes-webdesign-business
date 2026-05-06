'use client';
import React from 'react';

export default function CTA() {
  return (
    <section id="kontakt" className="py-24 lg:py-32 relative overflow-hidden">
      <div className="absolute inset-0 bg-primary">
        <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary opacity-90" />
      </div>
      
      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-heading text-headline text-white mb-6">
          Bereit für den nächsten Schritt?
        </h2>
        <p className="font-body text-lead text-white/80 mb-10 max-w-2xl mx-auto">
          Kontaktieren Sie Consulting Köln GmbH noch heute und lassen Sie uns gemeinsam Ihr Projekt verwirklichen.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a 
            href="mailto:info@consulting-köln-gmbh.de"
            className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary font-heading text-lg rounded-lg hover:bg-background transition-all duration-normal ease-smooth"
          >
            E-Mail senden
          </a>
          <a 
            href="tel:+49123456789"
            className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white font-heading text-lg rounded-lg hover:bg-white hover:text-primary transition-all duration-normal ease-smooth"
          >
            Anrufen
          </a>
        </div>
      </div>
    </section>
  );
}