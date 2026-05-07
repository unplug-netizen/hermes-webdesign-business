import React from 'react';
import Image from 'next/image';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-placeholder.jpg"
          alt="Schreinerei Müller GmbH - Hero"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/40 to-background" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <h1 className="font-heading text-display text-text mb-6 animate-kinetic">
          Schreinerei Müller GmbH
        </h1>
        <p className="font-body text-lead text-text-muted mb-8 max-w-2xl mx-auto">
          Willkommen bei Schreinerei Müller GmbH — Ihr Partner für exzellente beratung in Deutschland.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a 
            href="#kontakt" 
            className="inline-flex items-center justify-center px-8 py-4 bg-primary text-white font-heading text-lg rounded-lg hover:bg-primary-dark transition-all duration-normal ease-smooth magnetic-button"
          >
            Kontakt aufnehmen
          </a>
          <a 
            href="#leistungen" 
            className="inline-flex items-center justify-center px-8 py-4 border-2 border-text text-text font-heading text-lg rounded-lg hover:bg-text hover:text-background transition-all duration-normal ease-smooth"
          >
            Leistungen entdecken
          </a>
        </div>
      </div>
      
      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
        <div className="w-6 h-10 border-2 border-text rounded-full flex justify-center">
          <div className="w-1 h-3 bg-text rounded-full mt-2 animate-bounce" />
        </div>
      </div>
    </section>
  );
}