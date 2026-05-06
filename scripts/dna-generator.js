import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Design DNA Generator — creates unique design identity per project
class DNAGenerator {
  constructor() {
    this.usedLayouts = new Set();
    this.usedColorHarmonies = new Set();
    this.usedFontPairs = new Set();
    
    this.layoutPhilosophies = [
      'asymmetric-grid',
      'broken-grid',
      'bento-grid',
      'horizontal-scroll',
      'immersive-storytelling',
      'kinetic-typography',
      'split-screen',
      'parallax-depth'
    ];
    
    this.colorHarmonies = [
      'analogous',
      'complementary',
      'triadic',
      'split-complementary',
      'tetradic'
    ];
    
    this.fontPairs = [
      { heading: 'Inter', body: 'Playfair Display', style: 'elegant-editorial' },
      { heading: 'Space Grotesk', body: 'Cormorant Garamond', style: 'tech-classic' },
      { heading: 'DM Sans', body: 'DM Serif Display', style: 'modern-heritage' },
      { heading: 'Clash Display', body: 'Plus Jakarta Sans', style: 'bold-clean' },
      { heading: 'Satoshi', body: 'Zodiak', style: 'geometric-serif' },
      { heading: 'Cabinet Grotesk', body: 'Sentient', style: 'futuristic-human' },
      { heading: 'General Sans', body: 'Boska', style: 'minimal-luxury' }
    ];
    
    this.microInteractions = [
      { name: 'scroll-reveal', tech: 'GSAP ScrollTrigger', intensity: 'subtle' },
      { name: 'magnetic-buttons', tech: 'GSAP + custom physics', intensity: 'medium' },
      { name: 'text-scramble', tech: 'Custom JS', intensity: 'high' },
      { name: 'image-mask-transition', tech: 'GSAP Flip', intensity: 'medium' },
      { name: 'custom-cursor', tech: 'CSS + JS tracking', intensity: 'subtle' },
      { name: 'smooth-scroll', tech: 'Lenis', intensity: 'subtle' },
      { name: '3d-tilt', tech: 'CSS transform-style', intensity: 'medium' },
      { name: 'parallax-layers', tech: 'GSAP ScrollTrigger', intensity: 'medium' },
      { name: 'kinetic-type', tech: 'GSAP SplitText', intensity: 'high' },
      { name: 'liquid-hover', tech: 'SVG filters', intensity: 'high' }
    ];
  }

  generateHSL(baseHue, harmony) {
    const colors = {};
    
    switch (harmony) {
      case 'analogous':
        colors.primary = { h: baseHue, s: 70, l: 50 };
        colors.secondary = { h: (baseHue + 30) % 360, s: 60, l: 55 };
        colors.accent = { h: (baseHue - 30 + 360) % 360, s: 80, l: 60 };
        break;
        
      case 'complementary':
        colors.primary = { h: baseHue, s: 70, l: 50 };
        colors.secondary = { h: (baseHue + 180) % 360, s: 60, l: 55 };
        colors.accent = { h: baseHue, s: 85, l: 65 };
        break;
        
      case 'triadic':
        colors.primary = { h: baseHue, s: 70, l: 50 };
        colors.secondary = { h: (baseHue + 120) % 360, s: 60, l: 55 };
        colors.accent = { h: (baseHue + 240) % 360, s: 65, l: 60 };
        break;
        
      case 'split-complementary':
        colors.primary = { h: baseHue, s: 70, l: 50 };
        colors.secondary = { h: (baseHue + 150) % 360, s: 60, l: 55 };
        colors.accent = { h: (baseHue + 210) % 360, s: 65, l: 60 };
        break;
        
      case 'tetradic':
        colors.primary = { h: baseHue, s: 70, l: 50 };
        colors.secondary = { h: (baseHue + 90) % 360, s: 60, l: 55 };
        colors.accent = { h: (baseHue + 180) % 360, s: 65, l: 60 };
        colors.surface = { h: (baseHue + 270) % 360, s: 20, l: 95 };
        break;
    }
    
    // Generate surface and text colors
    colors.surface = colors.surface || { h: baseHue, s: 10, l: 96 };
    colors.text = { h: baseHue, s: 15, l: 15 };
    colors.textMuted = { h: baseHue, s: 10, l: 45 };
    colors.background = { h: baseHue, s: 5, l: 98 };
    
    return colors;
  }

  generateTypographyScale(baseSize = 16) {
    const ratio = Math.random() > 0.5 ? 1.333 : 1.25; // Major Third vs Major Second
    
    return {
      base: baseSize,
      ratio,
      scale: {
        xs: Math.round(baseSize / ratio),
        sm: Math.round(baseSize / Math.sqrt(ratio)),
        base: baseSize,
        md: Math.round(baseSize * ratio),
        lg: Math.round(baseSize * Math.pow(ratio, 2)),
        xl: Math.round(baseSize * Math.pow(ratio, 3)),
        '2xl': Math.round(baseSize * Math.pow(ratio, 4)),
        '3xl': Math.round(baseSize * Math.pow(ratio, 5)),
        '4xl': Math.round(baseSize * Math.pow(ratio, 6)),
        '5xl': Math.round(baseSize * Math.pow(ratio, 7))
      },
      lineHeights: {
        tight: 1.1,
        snug: 1.25,
        normal: 1.5,
        relaxed: 1.625,
        loose: 2
      },
      letterSpacing: {
        tighter: '-0.05em',
        tight: '-0.025em',
        normal: '0',
        wide: '0.025em',
        wider: '0.05em',
        widest: '0.1em'
      }
    };
  }

  selectUnique(options, usedSet) {
    const available = options.filter(o => !usedSet.has(o));
    if (available.length === 0) {
      // Reset if all used
      usedSet.clear();
      return options[Math.floor(Math.random() * options.length)];
    }
    const selected = available[Math.floor(Math.random() * available.length)];
    usedSet.add(selected);
    return selected;
  }

  generate(companyData) {
    const projectId = `proj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Industry-based hue bias
    const industryHues = {
      'Gastronomie': 25,      // Warm orange
      'Handwerk': 35,         // Earthy brown
      'Gesundheit': 160,      // Calming green
      'Rechtsanwälte': 220,   // Trust blue
      'Immobilien': 200,      // Professional blue
      'Fitness': 340,         // Energetic red
      'Beauty': 300,          // Luxury purple
      'Beratung': 210         // Corporate blue
    };
    
    const baseHue = industryHues[companyData.industry] || Math.floor(Math.random() * 360);
    
    // Select unique elements
    const layout = this.selectUnique(this.layoutPhilosophies, this.usedLayouts);
    const harmony = this.selectUnique(this.colorHarmonies, this.usedColorHarmonies);
    const fontPair = this.fontPairs[Math.floor(Math.random() * this.fontPairs.length)];
    
    // Select 5-7 micro-interactions
    const numInteractions = 5 + Math.floor(Math.random() * 3);
    const shuffled = [...this.microInteractions].sort(() => Math.random() - 0.5);
    const selectedInteractions = shuffled.slice(0, numInteractions);
    
    // Determine visual hierarchy pattern
    const hierarchyPatterns = ['f-pattern', 'z-pattern', 'content-first', 'visual-first'];
    const hierarchy = hierarchyPatterns[Math.floor(Math.random() * hierarchyPatterns.length)];
    
    const dna = {
      projectId,
      company: {
        name: companyData.name,
        industry: companyData.industry,
        location: companyData.location
      },
      generatedAt: new Date().toISOString(),
      uniqueness: {
        layout,
        colorHarmony: harmony,
        fontPair: `${fontPair.heading} + ${fontPair.body}`,
        hierarchy
      },
      colors: this.generateHSL(baseHue, harmony),
      typography: {
        fonts: {
          heading: fontPair.heading,
          body: fontPair.body,
          style: fontPair.style
        },
        scale: this.generateTypographyScale(),
        weights: {
          heading: [400, 500, 600, 700],
          body: [300, 400, 500]
        }
      },
      layout: {
        philosophy: layout,
        hierarchy,
        grid: this.generateGrid(layout),
        breakpoints: {
          mobile: '375px',
          tablet: '768px',
          desktop: '1440px',
          wide: '1920px'
        }
      },
      microInteractions: selectedInteractions,
      animation: {
        easing: {
          smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
          bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
          dramatic: 'cubic-bezier(0.87, 0, 0.13, 1)'
        },
        durations: {
          fast: '150ms',
          normal: '300ms',
          slow: '500ms',
          dramatic: '800ms'
        }
      },
      assets: {
        style: this.selectAssetStyle(companyData.industry),
        resolution: { width: 1920, height: 1080 },
        formats: ['webp', 'avif'],
        count: {
          hero: 1,
          product: 3,
          atmospheric: 2,
          texture: 1,
          decorative: 2
        }
      }
    };
    
    // Save
    const outputPath = path.join(__dirname, '..', 'design-dna', `${projectId}.json`);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(dna, null, 2));
    
    console.log(`🎨 Design-DNA generiert: ${projectId}`);
    console.log(`   Layout: ${layout}`);
    console.log(`   Farbharmonie: ${harmony} (H: ${baseHue})`);
    console.log(`   Fonts: ${fontPair.heading} + ${fontPair.body}`);
    console.log(`   Interaktionen: ${selectedInteractions.map(i => i.name).join(', ')}`);
    
    return dna;
  }

  generateGrid(philosophy) {
    const grids = {
      'asymmetric-grid': {
        type: 'css-grid',
        columns: 12,
        gap: 'clamp(1rem, 2vw, 3rem)',
        areas: 'asymmetric',
        features: ['offset-columns', 'overlapping-elements', 'variable-width']
      },
      'broken-grid': {
        type: 'mixed',
        columns: 12,
        gap: '2rem',
        features: ['elements-breaking-grid', 'intentional-overlap', 'diagonal-lines']
      },
      'bento-grid': {
        type: 'css-grid',
        columns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.5rem',
        features: ['card-based', 'masonry-like', 'variable-card-sizes']
      },
      'horizontal-scroll': {
        type: 'flex',
        direction: 'horizontal',
        features: ['scroll-snap', 'pin-sections', 'progress-indicator']
      },
      'immersive-storytelling': {
        type: 'full-bleed',
        features: ['viewport-locked-sections', 'scroll-driven-narrative', 'layered-depth']
      },
      'kinetic-typography': {
        type: 'flex',
        features: ['text-as-hero', 'animated-headlines', 'type-driven-layout']
      },
      'split-screen': {
        type: 'css-grid',
        columns: 2,
        features: ['50-50-split', 'sticky-panels', 'contrasting-sides']
      },
      'parallax-depth': {
        type: 'layered',
        features: ['multiple-z-layers', 'scroll-speed-variation', 'depth-perception']
      }
    };
    
    return grids[philosophy] || grids['asymmetric-grid'];
  }

  selectAssetStyle(industry) {
    const styles = {
      'Gastronomie': ['photorealistic-food', 'analog-film', 'warm-lighting'],
      'Handwerk': ['documentary', 'texture-focused', 'authentic'],
      'Gesundheit': ['clean-minimal', 'soft-lighting', 'calming'],
      'Rechtsanwälte': ['corporate-editorial', 'dramatic-lighting', 'prestige'],
      'Immobilien': ['architectural', 'drone-aerial', 'luxury'],
      'Fitness': ['dynamic-action', 'high-contrast', 'energetic'],
      'Beauty': ['soft-glamour', 'macro-detail', 'pastel-dreamy'],
      'Beratung': ['professional-editorial', 'abstract-geometric', 'trustworthy']
    };
    
    const industryStyles = styles[industry] || ['photorealistic', 'professional', 'modern'];
    return industryStyles[Math.floor(Math.random() * industryStyles.length)];
  }
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const generator = new DNAGenerator();
  
  // Example usage
  const exampleCompany = {
    name: 'Beispiel GmbH',
    industry: 'Gastronomie',
    location: 'Berlin'
  };
  
  generator.generate(exampleCompany);
}

export default DNAGenerator;
