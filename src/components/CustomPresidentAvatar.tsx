export interface CustomPresidentConfig {
  name: string;
  skinTone: string;
  hair: 'afro' | 'lowcut' | 'braids' | 'fila' | 'zanna' | 'redcap';
  outfitColor: string;
  backgroundId: 'reformer' | 'technocrat' | 'populist';
}

export const SKIN_TONES = [
  { label: 'Deep', hex: '#4A2511' },
  { label: 'Rich', hex: '#6B3A1E' },
  { label: 'Warm', hex: '#8D5524' },
  { label: 'Golden', hex: '#B57B4C' },
];

export const HAIR_STYLES: { id: CustomPresidentConfig['hair']; label: string }[] = [
  { id: 'afro', label: 'Afro' },
  { id: 'lowcut', label: 'Low-Cut' },
  { id: 'braids', label: 'Braids' },
  { id: 'fila', label: 'Fila Cap' },
  { id: 'zanna', label: 'Zanna' },
  { id: 'redcap', label: 'Red Cap' },
];

export const OUTFIT_COLORS = [
  { label: 'Emerald', hex: '#065F46' },
  { label: 'Navy', hex: '#1E3A8A' },
  { label: 'Ivory', hex: '#E5E7EB' },
  { label: 'Royal Gold', hex: '#B45309' },
  { label: 'Crimson', hex: '#991B1B' },
];

/** Renders a clean, stylized 3D-shaded Afro-Toon Nigerian President bust SVG */
export function CustomPresidentAvatar({
  config,
  className = 'h-full w-full',
}: {
  config: CustomPresidentConfig;
  className?: string;
}) {
  const { skinTone, hair, outfitColor } = config;
  return (
    <svg viewBox="0 0 160 160" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="presBg" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#123A2B" />
          <stop offset="100%" stopColor="#05130E" />
        </radialGradient>
        <linearGradient id="goldEmb" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#B8862D" />
        </linearGradient>
      </defs>

      {/* Rich Aso Rock Emblem Backdrop */}
      <rect width="160" height="160" fill="url(#presBg)" />
      <circle cx="80" cy="76" r="56" fill="none" stroke="url(#goldEmb)" strokeOpacity="0.28" strokeWidth="2" />

      {/* Shoulders & Presidential Agbada / Suit */}
      <path d="M22 160 C24 122 46 112 80 112 C114 112 136 122 138 160 Z" fill={outfitColor} />
      {/* Gold Embroidery V-Collar */}
      <path d="M62 114 L80 144 L98 114" fill="none" stroke="url(#goldEmb)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Tiny Nigerian Flag Lapel Pin */}
      <rect x="104" y="132" width="4" height="8" fill="#10B981" rx="0.5" />
      <rect x="108" y="132" width="4" height="8" fill="#FFFFFF" />
      <rect x="112" y="132" width="4" height="8" fill="#10B981" rx="0.5" />

      {/* Neck */}
      <rect x="68" y="96" width="24" height="22" rx="10" fill={skinTone} />

      {/* Hair behind head (Afro / Braids) */}
      {hair === 'afro' && <circle cx="80" cy="60" r="36" fill="#141414" />}
      {hair === 'braids' && (
        <g fill="#161616">
          <circle cx="80" cy="54" r="30" />
          <rect x="48" y="60" width="9" height="44" rx="4.5" />
          <rect x="103" y="60" width="9" height="44" rx="4.5" />
        </g>
      )}

      {/* Ears */}
      <circle cx="51" cy="74" r="6" fill={skinTone} />
      <circle cx="109" cy="74" r="6" fill={skinTone} />

      {/* Head */}
      <rect x="53" y="42" width="54" height="62" rx="26" fill={skinTone} />

      {/* Hair / Cap on Top */}
      {hair === 'lowcut' && (
        <path d="M54 62 C54 43 66 37 80 37 C94 37 106 43 106 62 C102 52 93 48 80 48 C67 48 58 52 54 62 Z" fill="#161616" />
      )}
      {hair === 'fila' && (
        <g>
          <path d="M51 56 C53 34 72 28 96 34 C107 37 112 46 109 56 Z" fill="#E6C57A" stroke="#1A2921" strokeWidth="1.5" />
          <path d="M53 54 Q80 49 107 54" fill="none" stroke="#92620E" strokeWidth="2.5" />
        </g>
      )}
      {hair === 'zanna' && (
        <g>
          <rect x="53" y="29" width="54" height="27" rx="7" fill="#F8FAFC" stroke="#1A2921" strokeWidth="1.5" />
          <path d="M55 42 L65 34 L75 42 L85 34 L95 42 L105 34" fill="none" stroke="#059669" strokeWidth="2.5" />
        </g>
      )}
      {hair === 'redcap' && (
        <g>
          <path d="M52 55 C54 33 66 28 80 28 C94 28 106 33 108 55 Z" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.5" />
          <path d="M96 32 L113 18 L104 37 Z" fill="#FEF3C7" />
        </g>
      )}

      {/* Expressive Eyes & Eyebrows */}
      <path d="M62 64 Q68 61 74 64" fill="none" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M86 64 Q92 61 98 64" fill="none" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="68" cy="72" r="3.4" fill="#111827" />
      <circle cx="92" cy="72" r="3.4" fill="#111827" />
      <circle cx="69" cy="71" r="1.1" fill="#FFFFFF" />
      <circle cx="93" cy="71" r="1.1" fill="#FFFFFF" />

      {/* Warm Confident Smile */}
      <path d="M70 86 Q80 94 90 86" fill="none" stroke="#23120B" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
