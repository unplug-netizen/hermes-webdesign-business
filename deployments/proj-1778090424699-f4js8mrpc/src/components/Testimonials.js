'use client';
import React from 'react';

export default function Testimonials() {
  const testimonials = [
    {
      text: "Hervorragende Arbeit und professionelle Betreuung von Anfang an. Absolut empfehlenswert!",
      author: "Max Mustermann",
      role: "Geschäftsführer"
    },
    {
      text: "Das Team hat unsere Erwartungen übertroffen. Qualität und Zuverlässigkeit stehen an erster Stelle.",
      author: "Anna Schmidt",
      role: "Produktmanagerin"
    },
    {
      text: "Schnelle Umsetzung und erstklassiges Ergebnis. Wir sind sehr zufrieden mit der Zusammenarbeit.",
      author: "Thomas Weber",
      role: "Inhaber"
    }
  ];

  return (
    <section id="referenzen" className="py-24 lg:py-32 bg-surface">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="font-heading text-sm text-primary uppercase tracking-widest mb-4 block">
            Referenzen
          </span>
          <h2 className="font-heading text-headline text-text mb-6">
            Das sagen unsere Kunden
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, index) => (
            <div key={index} className="p-8 bg-background rounded-2xl">
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="font-body text-body text-text mb-6 italic">"{t.text}"</p>
              <div>
                <p className="font-heading text-sm font-semibold text-text">{t.author}</p>
                <p className="font-body text-sm text-text-muted">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}