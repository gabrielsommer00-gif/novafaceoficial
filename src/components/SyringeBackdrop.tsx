interface SyringeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  strokeColor: string;
  tintColor: string;
  track: 'nf-syringe-a' | 'nf-syringe-b' | 'nf-syringe-c';
  mobileVisible: boolean;
}

const SYRINGE_SPECS: SyringeSpec[] = [
  {
    id: 1,
    left: '6%',
    size: 46,
    duration: '26s',
    delay: '-4s',
    strokeColor: '#C4611D',
    tintColor: '#FFFFFF',
    track: 'nf-syringe-a',
    mobileVisible: true,
  },
  {
    id: 2,
    left: '20%',
    size: 38,
    duration: '31s',
    delay: '-15s',
    strokeColor: '#C4611D',
    tintColor: '#CAF6E9',
    track: 'nf-syringe-b',
    mobileVisible: false,
  },
  {
    id: 3,
    left: '36%',
    size: 42,
    duration: '28s',
    delay: '-9s',
    strokeColor: '#0B0B0B',
    tintColor: '#F8CFD3',
    track: 'nf-syringe-c',
    mobileVisible: true,
  },
  {
    id: 4,
    left: '58%',
    size: 40,
    duration: '33s',
    delay: '-21s',
    strokeColor: '#C4611D',
    tintColor: '#F5E8E2',
    track: 'nf-syringe-a',
    mobileVisible: false,
  },
  {
    id: 5,
    left: '76%',
    size: 44,
    duration: '27s',
    delay: '-12s',
    strokeColor: '#C4611D',
    tintColor: '#CAF6E9',
    track: 'nf-syringe-b',
    mobileVisible: true,
  },
  {
    id: 6,
    left: '90%',
    size: 36,
    duration: '30s',
    delay: '-18s',
    strokeColor: '#0B0B0B',
    tintColor: '#F8CFD3',
    track: 'nf-syringe-c',
    mobileVisible: true,
  },
];

function AestheticSyringeVector({
  size,
  strokeColor,
  tintColor,
}: {
  size: number;
  strokeColor: string;
  tintColor: string;
}) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.45)}
      viewBox="0 0 40 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Delicate fine needle */}
      <path
        d="M20 3V12.5"
        stroke={strokeColor}
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      {/* Tapered needle hub */}
      <path
        d="M17.5 16L18.5 12.5H21.5L22.5 16"
        fill={tintColor}
        fillOpacity="0.85"
        stroke={strokeColor}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Slender aesthetic syringe barrel */}
      <rect
        x="15.5"
        y="16"
        width="9"
        height="25"
        rx="1.6"
        fill={tintColor}
        fillOpacity="0.78"
        stroke={strokeColor}
        strokeWidth="1.15"
      />
      {/* Subtle serum highlight inside barrel */}
      <rect
        x="17"
        y="25"
        width="6"
        height="14.5"
        rx="0.8"
        fill="#F8CFD3"
        fillOpacity="0.62"
      />
      {/* Fine graduation ticks */}
      <path
        d="M16 21.5H19M16 26.5H18.5M16 31.5H19M16 36.5H18.5"
        stroke={strokeColor}
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
      {/* Finger flange */}
      <path
        d="M11.5 41H28.5"
        stroke={strokeColor}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Plunger rod */}
      <path
        d="M20 41V51"
        stroke={strokeColor}
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Thumb rest */}
      <path
        d="M14.5 51.5H25.5"
        stroke={strokeColor}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SyringeBackdrop() {
  return (
    <div
      aria-hidden="true"
      data-testid="syringe-backdrop"
      className="fixed inset-0 z-[1] overflow-hidden pointer-events-none select-none"
    >
      {SYRINGE_SPECS.map((item) => (
        <div
          key={item.id}
          style={{
            left: item.left,
            top: 0,
            animationDuration: item.duration,
            animationDelay: item.delay,
          }}
          className={`absolute ${item.track} ${
            item.mobileVisible ? 'block' : 'hidden md:block'
          }`}
        >
          <AestheticSyringeVector
            size={item.size}
            strokeColor={item.strokeColor}
            tintColor={item.tintColor}
          />
        </div>
      ))}
    </div>
  );
}
