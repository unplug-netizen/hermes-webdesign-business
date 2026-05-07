import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Site Builder — generates Next.js/Astro project from Design DNA
class SiteBuilder {
  constructor(dna, assets) {
    this.dna = dna;
    this.assets = assets;
    this.projectId = dna.projectId;
    this.projectDir = path.join(__dirname, '..', 'deployments', this.projectId);
  }

  generateTailwindConfig() {
    const { colors, typography, animation } = this.dna;
    
    const hslToString = (hsl) => `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
    
    return `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '${hslToString(colors.primary)}',
          dark: 'hsl(${colors.primary.h}, ${colors.primary.s}%, ${Math.max(0, colors.primary.l - 15)}%)',
          light: 'hsl(${colors.primary.h}, ${colors.primary.s}%, ${Math.min(100, colors.primary.l + 15)}%)',
        },
        secondary: {
          DEFAULT: '${colors.secondary ? hslToString(colors.secondary) : hslToString(colors.primary)}',
        },
        accent: {
          DEFAULT: '${colors.accent ? hslToString(colors.accent) : hslToString(colors.primary)}',
        },
        surface: '${hslToString(colors.surface)}',
        background: '${hslToString(colors.background)}',
        text: {
          DEFAULT: '${hslToString(colors.text)}',
          muted: '${hslToString(colors.textMuted)}',
        },
      },
      fontFamily: {
        heading: ['${typography.fonts.heading}', 'sans-serif'],
        body: ['${typography.fonts.body}', 'serif'],
      },
      fontSize: {
        'display': ['${typography.scale['5xl']}px', { lineHeight: '${typography.scale.lineHeights?.tight || 1.1}', letterSpacing: '${typography.scale.letterSpacing?.tighter || '-0.05em'}' }],
        'headline': ['${typography.scale['4xl']}px', { lineHeight: '${typography.scale.lineHeights?.tight || 1.1}', letterSpacing: '${typography.scale.letterSpacing?.tight || '-0.025em'}' }],
        'title': ['${typography.scale['3xl']}px', { lineHeight: '${typography.scale.lineHeights?.snug || 1.25}' }],
        'subtitle': ['${typography.scale['2xl']}px', { lineHeight: '${typography.scale.lineHeights?.normal || 1.5}' }],
        'lead': ['${typography.scale.xl}px', { lineHeight: '${typography.scale.lineHeights?.relaxed || 1.625}' }],
        'body': ['${typography.scale.base}px', { lineHeight: '${typography.scale.lineHeights?.normal || 1.5}' }],
        'small': ['${typography.scale.sm}px', { lineHeight: '${typography.scale.lineHeights?.normal || 1.5}' }],
      },
      transitionTimingFunction: {
        'smooth': '${animation.easing.smooth}',
        'bounce': '${animation.easing.bounce}',
        'dramatic': '${animation.easing.dramatic}',
      },
      transitionDuration: {
        'fast': '${animation.durations.fast}',
        'normal': '${animation.durations.normal}',
        'slow': '${animation.durations.slow}',
        'dramatic': '${animation.durations.dramatic}',
      },
    },
  },
  plugins: [],
}`;
  }

  generateGlobalCSS() {
    const { colors, typography } = this.dna;
    const hslToVar = (name, hsl) => `--color-${name}: hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%);`;
    
    return `:root {
  /* Colors */
  ${hslToVar('primary', colors.primary)}
  ${colors.secondary ? hslToVar('secondary', colors.secondary) : ''}
  ${colors.accent ? hslToVar('accent', colors.accent) : ''}
  ${hslToVar('surface', colors.surface)}
  ${hslToVar('background', colors.background)}
  ${hslToVar('text', colors.text)}
  ${hslToVar('text-muted', colors.textMuted)}
  
  /* Typography Scale */
  --text-xs: ${typography.scale.xs || 12}px;
  --text-sm: ${typography.scale.sm || 14}px;
  --text-base: ${typography.scale.base || 16}px;
  --text-md: ${typography.scale.md || 18}px;
  --text-lg: ${typography.scale.lg || 20}px;
  --text-xl: ${typography.scale.xl || 24}px;
  --text-2xl: ${typography.scale['2xl'] || 30}px;
  --text-3xl: ${typography.scale['3xl'] || 36}px;
  --text-4xl: ${typography.scale['4xl'] || 48}px;
  --text-5xl: ${typography.scale['5xl'] || 60}px;
  
  /* Spacing */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-24: 6rem;
  --space-32: 8rem;
  
  /* Layout */
  --max-width: 1440px;
  --content-width: 1200px;
  --grid-gap: clamp(1rem, 2vw, 3rem);
  
  /* Animation */
  --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  --ease-dramatic: cubic-bezier(0.87, 0, 0.13, 1);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  font-family: var(--font-body), serif;
  font-size: var(--text-base);
  line-height: 1.5;
  color: var(--color-text);
  background-color: var(--color-background);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading), sans-serif;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

img {
  max-width: 100%;
  height: auto;
  display: block;
}

a {
  color: inherit;
  text-decoration: none;
}

/* Custom Scrollbar */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--color-surface);
}

::-webkit-scrollbar-thumb {
  background: var(--color-primary);
  border-radius: 4px;
}

/* Selection */
::selection {
  background: var(--color-primary);
  color: white;
}

/* Reduced Motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Mobile First Base */
@media (max-width: 768px) {
  html {
    font-size: 14px;
  }
}
`;
  }

  generateLayout() {
    const { layout } = this.dna;
    
    const layouts = {
      'asymmetric-grid': this.generateAsymmetricGrid(),
      'broken-grid': this.generateBrokenGrid(),
      'bento-grid': this.generateBentoGrid(),
      'horizontal-scroll': this.generateHorizontalScroll(),
      'immersive-storytelling': this.generateImmersiveStorytelling(),
      'kinetic-typography': this.generateKineticTypography(),
      'split-screen': this.generateSplitScreen(),
      'parallax-depth': this.generateParallaxDepth()
    };
    
    return layouts[layout.philosophy] || layouts['asymmetric-grid'];
  }

  generateAsymmetricGrid() {
    return `import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-12 gap-[var(--grid-gap)]">
          {children}
        </div>
      </div>
    </div>
  );
}`;
  }

  generateBrokenGrid() {
    return `import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <div className="relative">
        {/* Diagonal background element */}
        <div className="absolute inset-0 bg-primary/5 transform -skew-y-3 origin-top-left" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}`;
  }

  generateBentoGrid() {
    return `import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-min">
          {children}
        </div>
      </div>
    </div>
  );
}`;
  }

  generateHorizontalScroll() {
    return `import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background overflow-x-auto snap-x snap-mandatory">
      <div className="flex h-screen">
        {children}
      </div>
    </div>
  );
}`;
  }

  generateImmersiveStorytelling() {
    return `import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="relative">
        {children}
      </div>
    </div>
  );
}`;
  }

  generateKineticTypography() {
    return `import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </div>
  );
}`;
  }

  generateSplitScreen() {
    return `import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
        {children}
      </div>
    </div>
  );
}`;
  }

  generateParallaxDepth() {
    return `import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <div className="relative" style={{ perspective: '1000px' }}>
        {children}
      </div>
    </div>
  );
}`;
  }

  generateHero() {
    const { company, layout, microInteractions } = this.dna;
    const hasScrollReveal = microInteractions.find(i => i.name === 'scroll-reveal');
    const hasKineticType = microInteractions.find(i => i.name === 'kinetic-type');
    
    const heroImage = this.assets?.assets?.hero?.original || '/images/hero-placeholder.jpg';
    
    return `import React from 'react';
import Image from 'next/image';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="${heroImage}"
          alt="${company.name} - Hero"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/40 to-background" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <h1 className="font-heading text-display text-text mb-6 ${hasKineticType ? 'animate-kinetic' : ''}">
          ${company.name}
        </h1>
        <p className="font-body text-lead text-text-muted mb-8 max-w-2xl mx-auto">
          Willkommen bei ${company.name} — Ihr Partner für exzellente ${company.industry.toLowerCase()} in ${company.location}.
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
}`;
  }

  generateComponents() {
    const components = {};
    
    components.Hero = this.generateHero();
    components.About = this.generateAbout();
    components.Services = this.generateServices();
    components.Gallery = this.generateGallery();
    components.Testimonials = this.generateTestimonials();
    components.CTA = this.generateCTA();
    components.Footer = this.generateFooter();
    components.Navigation = this.generateNavigation();
    
    return components;
  }

  generateAbout() {
    const { company } = this.dna;
    
    return `import React from 'react';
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
                alt="Über ${company.name}"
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
              Ihr vertrauenswürdiger Partner in ${company.location}
            </h2>
            <p className="font-body text-lead text-text-muted mb-6">
              Seit Jahren stehen wir für Qualität und Zuverlässigkeit in der ${company.industry.toLowerCase()}. 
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
}`;
  }

  generateServices() {
    const { company } = this.dna;
    
    const services = [
      { title: 'Beratung', desc: 'Professionelle Beratung für Ihre individuellen Anforderungen.' },
      { title: 'Umsetzung', desc: 'Zuverlässige und qualitativ hochwertige Umsetzung Ihrer Projekte.' },
      { title: 'Support', desc: 'Kontinuierliche Betreuung und Support nach Projektabschluss.' }
    ];
    
    return `import React from 'react';

export default function Services() {
  const services = ${JSON.stringify(services, null, 2)};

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
            Umfassende ${company.industry.toLowerCase()}-Leistungen aus einer Hand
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
}`;
  }

  generateGallery() {
    const productImages = this.assets?.assets 
      ? Object.entries(this.assets.assets)
          .filter(([key]) => key.startsWith('product-'))
          .map(([_, val]) => val.original)
      : [];
    
    return `import React from 'react';
import Image from 'next/image';

export default function Gallery() {
  const images = ${JSON.stringify(productImages)};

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
}`;
  }

  generateTestimonials() {
    return `import React from 'react';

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
}`;
  }

  generateCTA() {
    const { company } = this.dna;
    
    return `import React from 'react';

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
          Kontaktieren Sie ${company.name} noch heute und lassen Sie uns gemeinsam Ihr Projekt verwirklichen.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a 
            href="mailto:info@${company.name.toLowerCase().replace(/\s+/g, '-')}.de"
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
}`;
  }

  generateFooter() {
    const { company } = this.dna;
    
    return `import React from 'react';

export default function Footer() {
  return (
    <footer className="py-12 bg-text text-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2">
            <h3 className="font-heading text-xl mb-4">${company.name}</h3>
            <p className="font-body text-sm text-white/60 max-w-sm">
              Ihr vertrauenswürdiger Partner für ${company.industry.toLowerCase()} in ${company.location} und Umgebung.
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
              <li className="font-body text-sm text-white/60">${company.location}</li>
              <li><a href="mailto:info@example.de" className="font-body text-sm text-white/60 hover:text-white transition-colors">info@example.de</a></li>
              <li><a href="tel:+49123456789" className="font-body text-sm text-white/60 hover:text-white transition-colors">+49 123 456 789</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-body text-xs text-white/40">
            © ${new Date().getFullYear()} ${company.name}. Alle Rechte vorbehalten.
          </p>
          <div className="flex gap-6">
            <a href="#" className="font-body text-xs text-white/40 hover:text-white transition-colors">Impressum</a>
            <a href="#" className="font-body text-xs text-white/40 hover:text-white transition-colors">Datenschutz</a>
          </div>
        </div>
      </div>
    </footer>
  );
}`;
  }

  generateNavigation() {
    const { company } = this.dna;
    
    return `'use client';

import React, { useState, useEffect } from 'react';

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '#ueber-uns', label: 'Über uns' },
    { href: '#leistungen', label: 'Leistungen' },
    { href: '#galerie', label: 'Galerie' },
    { href: '#referenzen', label: 'Referenzen' },
    { href: '#kontakt', label: 'Kontakt' },
  ];

  return (
    <nav 
      className={\`fixed top-0 left-0 right-0 z-50 transition-all duration-normal ease-smooth \${
        isScrolled ? 'bg-background/90 backdrop-blur-md shadow-sm' : 'bg-transparent'
      }\`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <a href="#" className="font-heading text-xl text-text">
            ${company.name}
          </a>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-body text-sm text-text-muted hover:text-text transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#kontakt"
              className="px-6 py-2 bg-primary text-white font-heading text-sm rounded-lg hover:bg-primary-dark transition-colors"
            >
              Termin vereinbaren
            </a>
          </div>
          
          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Menü öffnen"
          >
            <div className="w-6 h-5 relative">
              <span className={\`absolute left-0 w-full h-0.5 bg-text transition-all duration-normal \${isMobileMenuOpen ? 'top-2 rotate-45' : 'top-0'}\`} />
              <span className={\`absolute left-0 top-2 w-full h-0.5 bg-text transition-all duration-normal \${isMobileMenuOpen ? 'opacity-0' : 'opacity-100'}\`} />
              <span className={\`absolute left-0 w-full h-0.5 bg-text transition-all duration-normal \${isMobileMenuOpen ? 'top-2 -rotate-45' : 'top-4'}\`} />
            </div>
          </button>
        </div>
        
        {/* Mobile Menu */}
        <div className={\`md:hidden overflow-hidden transition-all duration-normal ease-smooth \${
          isMobileMenuOpen ? 'max-h-96 pb-6' : 'max-h-0'
        }\`}>
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-body text-base text-text-muted hover:text-text transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}`;
  }

  generatePage() {
    const components = this.generateComponents();
    
    return `import Navigation from '../components/Navigation';
import Hero from '../components/Hero';
import About from '../components/About';
import Services from '../components/Services';
import Gallery from '../components/Gallery';
import Testimonials from '../components/Testimonials';
import CTA from '../components/CTA';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <main>
      <Navigation />
      <Hero />
      <About />
      <Services />
      <Gallery />
      <Testimonials />
      <CTA />
      <Footer />
    </main>
  );
}`;
  }

  generatePackageJSON() {
    return JSON.stringify({
      name: `hermes-site-${this.projectId}`,
      version: '1.0.0',
      private: true,
      scripts: {
        dev: 'next dev',
        build: 'next build',
        start: 'next start',
        lint: 'next lint'
      },
      dependencies: {
        'next': '14.0.0',
        'react': '^18.2.0',
        'react-dom': '^18.2.0',
        'tailwindcss': '^3.3.0',
        'autoprefixer': '^10.4.16',
        'postcss': '^8.4.31',
        'gsap': '^3.12.2',
        '@gsap/react': '^2.0.0'
      }
    }, null, 2);
  }

  async build() {
    console.log(`\n🔨 HERMES Site Builder — Projekt: ${this.projectId}\n`);
    
    // Create project structure
    const dirs = [
      'src/app',
      'src/components',
      'src/lib',
      'public/images',
      'public/fonts'
    ];
    
    for (const dir of dirs) {
      fs.mkdirSync(path.join(this.projectDir, dir), { recursive: true });
    }
    
    // Write files
    fs.writeFileSync(path.join(this.projectDir, 'tailwind.config.js'), this.generateTailwindConfig());
    fs.writeFileSync(path.join(this.projectDir, 'postcss.config.js'), `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`);
    fs.writeFileSync(path.join(this.projectDir, 'src/app/globals.css'), this.generateGlobalCSS());
    fs.writeFileSync(path.join(this.projectDir, 'src/app/layout.js'), `import './globals.css';

export const metadata = {
  title: '${this.dna.company.name} — ${this.dna.company.industry} in ${this.dna.company.location}',
  description: 'Professionelle ${this.dna.company.industry.toLowerCase()}-Leistungen in ${this.dna.company.location}. Kontaktieren Sie uns für eine unverbindliche Beratung.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}`);
    fs.writeFileSync(path.join(this.projectDir, 'src/app/page.js'), this.generatePage());
    
    // Write components
    const components = this.generateComponents();
    for (const [name, content] of Object.entries(components)) {
      fs.writeFileSync(path.join(this.projectDir, 'src/components', `${name}.js`), content);
    }
    
    fs.writeFileSync(path.join(this.projectDir, 'package.json'), this.generatePackageJSON());
    fs.writeFileSync(path.join(this.projectDir, 'next.config.js'), `/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true
  }
};

module.exports = nextConfig;`);
    
    // Copy assets
    if (this.assets?.assets) {
      for (const [key, asset] of Object.entries(this.assets.assets)) {
        if (asset.original && fs.existsSync(asset.original)) {
          const dest = path.join(this.projectDir, 'public', 'images', `${key}.png`);
          fs.copyFileSync(asset.original, dest);
        }
      }
    }
    
    console.log(`✅ Projektstruktur erstellt: ${this.projectDir}`);
    console.log(`   Komponenten: ${Object.keys(components).length}`);
    console.log(`   Layout: ${this.dna.layout.philosophy}`);
    
    return this.projectDir;
  }
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dnaPath = process.argv[2];
  const assetsPath = process.argv[3];
  
  if (!dnaPath) {
    console.log('Verwendung: node builder.js <dna.json> [assets.json]');
    process.exit(1);
  }
  
  const dna = JSON.parse(fs.readFileSync(dnaPath, 'utf8'));
  const assets = assetsPath ? JSON.parse(fs.readFileSync(assetsPath, 'utf8')) : null;
  
  const builder = new SiteBuilder(dna, assets);
  builder.build().catch(console.error);
}

export default SiteBuilder;
