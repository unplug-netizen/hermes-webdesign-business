'use client';
import React from 'react';
import Image from 'next/image';

export default function About() {
  return (
    <section id="ueber-uns" className="py-24 lg:py-32">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="relative">
            <div className="aspect-[4/5] relative rounded-2xl overflow-hidden">
              <Image
                src="/images/about.jpg"
                alt="Über Consulting Köln GmbH"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-accent/20 rounded-2xl -z-10" />
          </div>
          
          <div>
            <span className="font-heading text-sm text-primary uppercase tracking-widest mb-4 block">
              Über uns
            </span>
            <h2 className="font-heading text-headline text-text mb-6">
              Ihr vertrauenswürdiger Partner in Deutschland
            </h2>
            <p className="font-body text-lead text-text-muted mb-6">
              Seit Jahren stehen wir für Qualität und Zuverlässigkeit in der beratung. 
              Unser Team aus erfahrenen Experten begleitet Sie von der ersten Beratung bis zur erfolgreichen Umsetzung.
            </p>
            <p className="font-body text-body text-text-muted mb-8">
              Wir verstehen die individuellen Bedürfnisse unserer Kunden und entwickeln maßgeschneiderte Lösungen, 
              die überzeugen. Lassen Sie uns gemeinsam Ihre Ziele erreichen.
            </p>
            <a 
              href="#kontakt"
              className="inline-flex items-center text-primary font-heading text-lg hover:text-primary-dark transition-colors"
            >
              Mehr erfahren
              <svg className="ml-2 w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}