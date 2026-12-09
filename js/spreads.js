// Spread configurations for 1, 3, and 10-card Tarot readings

export const SPREADS = {
  1: {
    id: 1,
    name: 'Single Arcana',
    subtitle: 'Direct Answer & Daily Insight',
    count: 1,
    positions: [
      {
        index: 0,
        title: 'The Heart of the Answer',
        description: 'Direct insight, core energy, and guidance for your question.'
      }
    ]
  },
  3: {
    id: 3,
    name: 'Threefold Path',
    subtitle: 'Past · Present · Future',
    count: 3,
    positions: [
      {
        index: 0,
        title: 'Roots & Past',
        description: 'Influences, choices, and energies leading into this moment.'
      },
      {
        index: 1,
        title: 'Present Moment',
        description: 'Where you stand now and the central dynamic at play.'
      },
      {
        index: 2,
        title: 'Emerging Horizon',
        description: 'Likely direction and outcome if the current path continues.'
      }
    ]
  },
  10: {
    id: 10,
    name: 'Celtic Cross',
    subtitle: 'Deep 10-Card Panorama',
    count: 10,
    positions: [
      {
        index: 0,
        title: '1. The Present',
        description: 'The core of your situation and immediate atmosphere.'
      },
      {
        index: 1,
        title: '2. The Crossing',
        description: 'What crosses, challenges, or intensifies the present.'
      },
      {
        index: 2,
        title: '3. The Foundation',
        description: 'Deep subconscious roots and underlying truth.'
      },
      {
        index: 3,
        title: '4. Recent Past',
        description: 'Energies that are just now receding or completing.'
      },
      {
        index: 4,
        title: '5. Crowning Potential',
        description: 'Your conscious aim, ideal, or highest possible outcome.'
      },
      {
        index: 5,
        title: '6. Near Future',
        description: 'What is stepping onto the stage next.'
      },
      {
        index: 6,
        title: '7. Your Stance',
        description: 'Your inner attitude, mindset, and personal power here.'
      },
      {
        index: 7,
        title: '8. Environment',
        description: 'External people, circumstances, and outside influences.'
      },
      {
        index: 8,
        title: '9. Hopes & Fears',
        description: 'What your heart secretly longs for or worries about.'
      },
      {
        index: 9,
        title: '10. Final Outcome',
        description: 'The synthesis and culmination of all forces in motion.'
      }
    ]
  }
};

// Generates custom celestial / esoteric SVG art for each card face
export function getCardArtSVG(card) {
  const suitColors = {
    Major: { stroke: '#d4af37', accent: '#f3d87c', bg: '#161124' },
    Wands: { stroke: '#e88d4f', accent: '#f6c27a', bg: '#1b1216' },
    Cups: { stroke: '#6fb5d9', accent: '#b7e3f7', bg: '#101826' },
    Swords: { stroke: '#b8c4d9', accent: '#e7eefc', bg: '#131622' },
    Pentacles: { stroke: '#89b879', accent: '#d8e39e', bg: '#121b17' }
  };
  const palette = suitColors[card.suit] || suitColors.Major;

  let centerGlyph = '';
  if (card.suit === 'Wands') {
    centerGlyph = `
      <line x1="50" y1="22" x2="50" y2="88" stroke="${palette.stroke}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M50 22 C44 30, 56 32, 50 40 C46 33, 42 29, 50 22 Z" fill="${palette.accent}"/>
      <path d="M50 48 L57 43 M50 62 L43 57 M50 74 L56 69" stroke="${palette.accent}" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="50" cy="20" r="3" fill="${palette.accent}"/>
    `;
  } else if (card.suit === 'Cups') {
    centerGlyph = `
      <path d="M34 32 L66 32 C66 50, 57 58, 50 60 C43 58, 34 50, 34 32 Z" fill="none" stroke="${palette.stroke}" stroke-width="2.2"/>
      <line x1="50" y1="60" x2="50" y2="79" stroke="${palette.stroke}" stroke-width="2.2"/>
      <path d="M38 82 L62 82" stroke="${palette.stroke}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M40 38 Q50 44 60 38" fill="none" stroke="${palette.accent}" stroke-width="1.4" opacity="0.8"/>
      <circle cx="50" cy="24" r="3" fill="${palette.accent}" opacity="0.85"/>
    `;
  } else if (card.suit === 'Swords') {
    centerGlyph = `
      <line x1="50" y1="18" x2="50" y2="85" stroke="${palette.accent}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M50 18 L46 27 L54 27 Z" fill="${palette.accent}"/>
      <path d="M35 67 Q50 62 65 67" fill="none" stroke="${palette.stroke}" stroke-width="2.3" stroke-linecap="round"/>
      <circle cx="50" cy="87" r="3" fill="${palette.stroke}"/>
    `;
  } else if (card.suit === 'Pentacles') {
    centerGlyph = `
      <circle cx="50" cy="54" r="24" fill="none" stroke="${palette.stroke}" stroke-width="2"/>
      <polygon points="50,32 56,48 73,48 59,58 64,74 50,64 36,74 41,58 27,48 44,48" fill="none" stroke="${palette.accent}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="50" cy="54" r="4" fill="${palette.accent}" opacity="0.7"/>
    `;
  } else {
    // Major Arcana bespoke celestial geometry based on card number
    const angle = (card.number * 37) % 360;
    centerGlyph = `
      <circle cx="50" cy="54" r="25" fill="none" stroke="${palette.stroke}" stroke-width="1.5" stroke-dasharray="3 3"/>
      <circle cx="50" cy="54" r="16" fill="none" stroke="${palette.accent}" stroke-width="1.4"/>
      <g transform="rotate(${angle} 50 54)">
        <polygon points="50,24 58,46 80,54 58,62 50,84 42,62 20,54 42,46" fill="none" stroke="${palette.stroke}" stroke-width="1.5" stroke-linejoin="round"/>
      </g>
      <circle cx="50" cy="54" r="4.5" fill="${palette.accent}"/>
    `;
  }

  return `
    <svg viewBox="0 0 100 110" class="card-art-svg" aria-hidden="true">
      <defs>
        <radialGradient id="glow-${card.id}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${palette.bg}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect x="4" y="4" width="92" height="102" rx="6" fill="${palette.bg}" stroke="${palette.stroke}" stroke-width="1" stroke-opacity="0.55"/>
      <circle cx="50" cy="54" r="34" fill="url(#glow-${card.id})"/>
      <path d="M14 14 L22 14 M14 14 L14 22 M86 14 L78 14 M86 14 L86 22 M14 96 L22 96 M14 96 L14 88 M86 96 L78 96 M86 96 L86 88" stroke="${palette.stroke}" stroke-width="1" opacity="0.65"/>
      ${centerGlyph}
    </svg>
  `;
}
