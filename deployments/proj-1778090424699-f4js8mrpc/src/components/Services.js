'use client';
import React from 'react';

export default function Services() {
  const services = [
  {
    "title": "Beratung",
    "desc": "Professionelle Beratung für Ihre individuellen Anforderungen."
  },
  {
    "title": "Umsetzung",
    "desc": "Zuverlässige und qualitativ hochwertige Umsetzung Ihrer Projekte."
  },
  {
    "title": "Support",
    "desc": "Kontinuierliche Betreuung und Support nach Projektabschluss."
  }
];

  return (
    <section id="leistungen" className="py-24 lg:py-32 bg-surface">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="font-heading text-sm text-primary uppercase tracking-widest mb-4 block">
            Leistungen
          </span>
          <h2 className="font-heading text-headline text-text mb-6">
            Was wir für Sie tun
          </h2>
          <p className="font-body text-lead text-text-muted max-w-2xl mx-auto">
            Umfassende beratung-Leistungen aus einer Hand
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div 
              key={index}
              className="group p-8 bg-background rounded-2xl hover:shadow-xl transition-all duration-normal ease-smooth"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                <span className="font-heading text-2xl text-primary group-hover:text-white">{index + 1}</span>
              </div>
              <h3 className="font-heading text-title text-text mb-4">{service.title}</h3>
              <p className="font-body text-body text-text-muted">{service.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}