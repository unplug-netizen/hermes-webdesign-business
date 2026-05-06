'use client';
import React from 'react';

export default function Footer() {
  return (
    <footer className="py-12 bg-text text-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2">
            <h3 className="font-heading text-xl mb-4">Consulting Köln GmbH</h3>
            <p className="font-body text-sm text-white/60 max-w-sm">
              Ihr vertrauenswürdiger Partner für beratung in Deutschland und Umgebung.
            </p>
          </div>
          
          <div>
            <h4 className="font-heading text-sm uppercase tracking-widest mb-4">Navigation</h4>
            <ul className="space-y-2">
              <li><a href="#ueber-uns" className="font-body text-sm text-white/60 hover:text-white transition-colors">Über uns</a></li>
              <li><a href="#leistungen" className="font-body text-sm text-white/60 hover:text-white transition-colors">Leistungen</a></li>
              <li><a href="#galerie" className="font-body text-sm text-white/60 hover:text-white transition-colors">Galerie</a></li>
              <li><a href="#kontakt" className="font-body text-sm text-white/60 hover:text-white transition-colors">Kontakt</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading text-sm uppercase tracking-widest mb-4">Kontakt</h4>
            <ul className="space-y-2">
              <li className="font-body text-sm text-white/60">Deutschland</li>
              <li><a href="mailto:info@example.de" className="font-body text-sm text-white/60 hover:text-white transition-colors">info@example.de</a></li>
              <li><a href="tel:+49123456789" className="font-body text-sm text-white/60 hover:text-white transition-colors">+49 123 456 789</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-body text-xs text-white/40">
            © 2026 Consulting Köln GmbH. Alle Rechte vorbehalten.
          </p>
          <div className="flex gap-6">
            <a href="#" className="font-body text-xs text-white/40 hover:text-white transition-colors">Impressum</a>
            <a href="#" className="font-body text-xs text-white/40 hover:text-white transition-colors">Datenschutz</a>
          </div>
        </div>
      </div>
    </footer>
  );
}