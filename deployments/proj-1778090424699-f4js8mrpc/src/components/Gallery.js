'use client';
import React from 'react';
import Image from 'next/image';

export default function Gallery() {
  const images = [];

  return (
    <section id="galerie" className="py-24 lg:py-32">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="font-heading text-sm text-primary uppercase tracking-widest mb-4 block">
            Galerie
          </span>
          <h2 className="font-heading text-headline text-text mb-6">
            Unsere Arbeiten
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((src, idx) => (
            <div key={idx} className="relative aspect-[4/3] rounded-2xl overflow-hidden group">
              <Image
                src={src}
                alt={'Arbeit ' + (idx + 1)}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-slow ease-smooth"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-normal" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}