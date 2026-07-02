import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

/* Deterministic lit-window pattern */
const lit = (r, c) => (r * 3 + c * 7) % 5 !== 0;

/* ─────────────────────────────────────────────────────────
   BACKGROUND SCENE  (static SVG: sky, buildings, street)
   ───────────────────────────────────────────────────────── */
function Backdrop() {
  return (
    <svg
      viewBox="0 0 400 440"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#6FB1F0" />
          <stop offset="40%"  stopColor="#A8D2F5" />
          <stop offset="75%"  stopColor="#DCE7F3" />
          <stop offset="100%" stopColor="#FBE7D4" />
        </linearGradient>
        <radialGradient id="sunGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%"   stopColor="#FFF3BF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFF3BF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hqGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#26456B" />
          <stop offset="100%" stopColor="#14294480" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="plaza" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#D7DEE7" />
          <stop offset="100%" stopColor="#C1CAD6" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="400" height="440" fill="url(#sky)" />

      {/* Sun with glow + rotating rays */}
      <circle cx="342" cy="52" r="60" fill="url(#sunGlow)" />
      <g opacity="0.5">
        <g>
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1="342" y1="52" x2="342" y2="12"
              stroke="#FDE68A" strokeWidth="3" strokeLinecap="round"
              transform={`rotate(${i * 30} 342 52)`} />
          ))}
          <animateTransform attributeName="transform" type="rotate"
            from="0 342 52" to="360 342 52" dur="60s" repeatCount="indefinite" />
        </g>
      </g>
      <circle cx="342" cy="52" r="26" fill="#FDE68A" opacity="0.9" />
      <circle cx="342" cy="52" r="18" fill="#FCD34D" />

      {/* ── Far buildings ── */}
      <rect x="10"  y="150" width="70" height="200" rx="3" fill="#A9C4E0" />
      <rect x="330" y="130" width="66" height="220" rx="3" fill="#A9C4E0" />

      {/* ── Left building ── */}
      <rect x="34" y="176" width="86" height="174" rx="3" fill="#2D5A8E" />
      <rect x="34" y="170" width="86" height="9"  rx="2" fill="#1A3A5C" />
      {[0,1,2,3,4,5].map(r => [0,1,2].map(c => {
        const on = lit(r,c);
        return (
          <rect key={`l${r}${c}`} x={44+c*26} y={186+r*24} width="14" height="12" rx="2"
            fill={on ? '#FCD34D' : '#22456B'}>
            {on && (r+c) % 3 === 0 && (
              <animate attributeName="opacity" values="1;0.35;1" dur={`${3 + (r+c) % 3}s`} repeatCount="indefinite" />
            )}
          </rect>
        );
      }))}

      {/* ── Center HQ ── */}
      <rect x="150" y="120" width="100" height="230" rx="3" fill="url(#hqGrad)" />
      <rect x="150" y="120" width="100" height="230" rx="3" fill="#1E3A5F" opacity="0.55" />
      <rect x="150" y="113" width="100" height="10" rx="2" fill="#0F2040" />
      {/* Flagpole + waving flag */}
      <line x1="200" y1="90" x2="200" y2="115" stroke="#9CA3AF" strokeWidth="1.5" />
      <path d="M200 92 Q210 90 218 94 Q210 98 200 96 Z" fill="#F4B400">
        <animate attributeName="d"
          values="M200 92 Q210 90 218 94 Q210 98 200 96 Z;
                  M200 92 Q210 96 218 92 Q210 96 200 96 Z;
                  M200 92 Q210 90 218 94 Q210 98 200 96 Z"
          dur="1.8s" repeatCount="indefinite" />
      </path>
      <rect x="168" y="122" width="64"  height="16" rx="3" fill="#F4B400" />
      <text x="200" y="134" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#003087">HINDALCO</text>
      {[0,1,2,3,4,5,6].map(r => [0,1,2].map(c => {
        const on = lit(r+1,c+2);
        return (
          <rect key={`c${r}${c}`} x={162+c*28} y={148+r*24} width="16" height="13" rx="2"
            fill={on ? '#FCD34D' : '#2D5A8E'}>
            {on && (r+c) % 4 === 0 && (
              <animate attributeName="opacity" values="1;0.4;1" dur={`${4 + (r+c) % 3}s`} repeatCount="indefinite" />
            )}
          </rect>
        );
      }))}
      {/* Entrance */}
      <rect x="180" y="316" width="40" height="34" rx="4" fill="#F4B400" opacity="0.7" />
      <line x1="200" y1="316" x2="200" y2="350" stroke="#D97706" strokeWidth="1.5" opacity="0.5" />

      {/* ── Right building ── */}
      <rect x="284" y="160" width="82" height="190" rx="3" fill="#2D5A8E" />
      <rect x="284" y="154" width="82" height="9"  rx="2" fill="#1A3A5C" />
      {[0,1,2,3,4,5].map(r => [0,1,2].map(c => {
        const on = lit(r+2,c+1);
        return (
          <rect key={`r${r}${c}`} x={294+c*25} y={170+r*24} width="14" height="12" rx="2"
            fill={on ? '#FCD34D' : '#22456B'}>
            {on && (r+c) % 3 === 1 && (
              <animate attributeName="opacity" values="1;0.4;1" dur={`${3.5 + (r+c) % 3}s`} repeatCount="indefinite" />
            )}
          </rect>
        );
      }))}

      {/* Ground / plaza */}
      <rect x="0" y="350" width="400" height="90" fill="url(#plaza)" />
      <rect x="0" y="350" width="400" height="5"  fill="#AEB8C6" />
      {/* Grass strip */}
      <rect x="0" y="350" width="400" height="10" fill="#7FBF6B" opacity="0.55" />

      {/* Flower beds */}
      {[40, 240, 350].map((fx, i) => (
        <g key={i}>
          <circle cx={fx}    cy="356" r="3" fill="#F472B6" />
          <circle cx={fx+7}  cy="356" r="3" fill="#FBBF24" />
          <circle cx={fx+14} cy="356" r="3" fill="#F87171" />
        </g>
      ))}

      {/* Road at very bottom */}
      <rect x="0" y="400" width="400" height="40" fill="#7E8896" />
      <rect x="0" y="400" width="400" height="3"  fill="#8A94A0" />
      {[20,70,120,170,220,270,320,370].map(x => (
        <rect key={x} x={x} y="418" width="20" height="4" rx="2" fill="#F3F4F6" opacity="0.9" />
      ))}

      {/* Trees */}
      <rect x="126" y="322" width="7" height="28" fill="#7A5C3E" />
      <ellipse cx="129" cy="312" rx="15" ry="18" fill="#2F9E5E" />
      <ellipse cx="129" cy="302" rx="10" ry="12" fill="#43C777" />
      <rect x="268" y="322" width="7" height="28" fill="#7A5C3E" />
      <ellipse cx="271" cy="312" rx="15" ry="18" fill="#2F9E5E" />
      <ellipse cx="271" cy="302" rx="10" ry="12" fill="#43C777" />

      {/* Lamp posts with warm glow */}
      <rect x="96"  y="300" width="4" height="50" fill="#4B5563" />
      <circle cx="98"  cy="298" r="8" fill="#FDE68A" opacity="0.35" />
      <ellipse cx="98"  cy="300" rx="8" ry="4" fill="#374151" />
      <ellipse cx="98"  cy="298" rx="5" ry="3" fill="#FCD34D" />
      <rect x="300" y="300" width="4" height="50" fill="#4B5563" />
      <circle cx="302" cy="298" r="8" fill="#FDE68A" opacity="0.35" />
      <ellipse cx="302" cy="300" rx="8" ry="4" fill="#374151" />
      <ellipse cx="302" cy="298" rx="5" ry="3" fill="#FCD34D" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────
   MOVING THINGS  (drifting clouds, car, birds)
   ───────────────────────────────────────────────────────── */
function Cloud({ className, scale = 1 }) {
  return (
    <svg width={70 * scale} height={34 * scale} viewBox="0 0 70 34" className={className}>
      <g fill="#ffffff" opacity="0.92">
        <ellipse cx="22" cy="22" rx="18" ry="12" />
        <ellipse cx="40" cy="16" rx="16" ry="13" />
        <ellipse cx="54" cy="23" rx="14" ry="11" />
        <rect x="18" y="20" width="40" height="12" rx="6" />
      </g>
    </svg>
  );
}

function Bird({ className }) {
  return (
    <svg width="22" height="10" viewBox="0 0 22 10" className={className}>
      <path d="M1 8 Q6 1 11 7 Q16 1 21 8" stroke="#5B6B7B" strokeWidth="1.6"
            fill="none" strokeLinecap="round" />
    </svg>
  );
}

function MovingLayer() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Drifting clouds */}
      <motion.div className="absolute top-[10%]"
        initial={{ x: '-25%' }} animate={{ x: '120%' }}
        transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}>
        <Cloud scale={1.1} />
      </motion.div>
      <motion.div className="absolute top-[24%]"
        initial={{ x: '110%' }} animate={{ x: '-30%' }}
        transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}>
        <Cloud scale={0.8} />
      </motion.div>
      <motion.div className="absolute top-[4%]"
        initial={{ x: '40%' }} animate={{ x: '130%' }}
        transition={{ duration: 68, repeat: Infinity, ease: 'linear' }}>
        <Cloud scale={0.6} />
      </motion.div>

      {/* Birds */}
      <motion.div className="absolute top-[16%]"
        initial={{ x: '-10%' }} animate={{ x: '115%' }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear', delay: 4 }}>
        <Bird />
      </motion.div>
      <motion.div className="absolute top-[19%]"
        initial={{ x: '-16%' }} animate={{ x: '115%' }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear', delay: 4.6 }}>
        <Bird />
      </motion.div>

      {/* Car driving along the road */}
      <motion.div className="absolute" style={{ bottom: '3%' }}
        initial={{ x: '-20%' }} animate={{ x: '120%' }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear', delay: 2 }}>
        <svg width="70" height="28" viewBox="0 0 70 28">
          <rect x="6" y="10" width="58" height="12" rx="4" fill="#DC2626" />
          <path d="M18 10 Q24 2 40 2 L52 2 Q58 3 60 10 Z" fill="#EF4444" />
          <rect x="26" y="4" width="12" height="6" rx="1.5" fill="#BFDBFE" opacity="0.9" />
          <rect x="40" y="4" width="10" height="6" rx="1.5" fill="#BFDBFE" opacity="0.9" />
          <circle cx="20" cy="23" r="5" fill="#1F2937" />
          <circle cx="20" cy="23" r="2" fill="#9CA3AF" />
          <circle cx="50" cy="23" r="5" fill="#1F2937" />
          <circle cx="50" cy="23" r="2" fill="#9CA3AF" />
        </svg>
      </motion.div>

      {/* A second little car the other way */}
      <motion.div className="absolute" style={{ bottom: '0.5%' }}
        initial={{ x: '120%' }} animate={{ x: '-25%' }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear', delay: 7 }}>
        <svg width="60" height="24" viewBox="0 0 60 24" style={{ transform: 'scaleX(-1)' }}>
          <rect x="5" y="9" width="50" height="10" rx="4" fill="#2563EB" />
          <path d="M15 9 Q20 3 34 3 L44 3 Q50 4 52 9 Z" fill="#3B82F6" />
          <rect x="22" y="4" width="10" height="5" rx="1.5" fill="#DBEAFE" opacity="0.9" />
          <circle cx="17" cy="20" r="4" fill="#1F2937" />
          <circle cx="43" cy="20" r="4" fill="#1F2937" />
        </svg>
      </motion.div>

      {/* Floating sparkles for a touch of magic */}
      {[
        { l: '18%', d: 0,   s: 5 },
        { l: '46%', d: 1.5, s: 4 },
        { l: '68%', d: 0.8, s: 6 },
        { l: '82%', d: 2.2, s: 4 },
      ].map((p, i) => (
        <motion.div key={i} className="absolute"
          style={{ left: p.l, bottom: '30%' }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: [-6, -60], opacity: [0, 0.9, 0] }}
          transition={{ duration: 4 + p.d, repeat: Infinity, ease: 'easeOut', delay: p.d }}>
          <svg width={p.s * 2} height={p.s * 2} viewBox="0 0 12 12">
            <path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" fill="#FDE68A" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   CHARACTERS  (bob gently; mentor's mouth moves when talking)
   ───────────────────────────────────────────────────────── */
function Mentor({ talking }) {
  return (
    <svg viewBox="0 0 80 120" className="w-full h-auto">
      <ellipse cx="40" cy="114" rx="22" ry="4" fill="rgba(0,0,0,0.15)">
        <animate attributeName="rx" values="22;18;22" dur="1s" repeatCount="indefinite" />
      </ellipse>
      {/* Legs – walking cycle */}
      <g>
        <rect x="30" y="82" width="8" height="30" rx="4" fill="#1A1A1A" />
        <ellipse cx="33" cy="112" rx="8" ry="3" fill="#0A0A0A" />
        <animateTransform attributeName="transform" type="rotate"
          values="-11 34 84; 11 34 84; -11 34 84" dur="1s" repeatCount="indefinite" />
      </g>
      <g>
        <rect x="42" y="82" width="8" height="30" rx="4" fill="#1A1A1A" />
        <ellipse cx="47" cy="112" rx="8" ry="3" fill="#0A0A0A" />
        <animateTransform attributeName="transform" type="rotate"
          values="11 46 84; -11 46 84; 11 46 84" dur="1s" repeatCount="indefinite" />
      </g>
      {/* Body – navy suit */}
      <rect x="24" y="42" width="32" height="42" rx="5" fill="#003087" />
      <rect x="36" y="42" width="8"  height="42" fill="#fff" />
      <polygon points="36,42 40,54 30,49" fill="#fff" />
      <polygon points="44,42 40,54 50,49" fill="#fff" />
      <polygon points="37,46 43,46 44,66 40,72 36,66" fill="#DC2626" />
      {/* Arms – gesture when talking, otherwise swing while walking */}
      <motion.g
        style={{ originX: '24px', originY: '46px' }}
        animate={talking ? { rotate: [0, -14, 0] } : { rotate: 0 }}
        transition={{ duration: 1.6, repeat: talking ? Infinity : 0, ease: 'easeInOut' }}>
        <rect x="14" y="44" width="10" height="30" rx="5" fill="#003087" />
        <circle cx="18" cy="74" r="6" fill="#FDDCB5" />
      </motion.g>
      <g>
        <rect x="56" y="44" width="10" height="30" rx="5" fill="#003087" />
        <circle cx="62" cy="74" r="6" fill="#FDDCB5" />
        <animateTransform attributeName="transform" type="rotate"
          values="8 61 47; -8 61 47; 8 61 47" dur="1s" repeatCount="indefinite" />
      </g>
      {/* Neck + head */}
      <rect x="35" y="32" width="10" height="8" fill="#FDDCB5" />
      <ellipse cx="40" cy="24" rx="15" ry="14" fill="#FDDCB5" />
      <path d="M25 22 Q26 8 40 7 Q54 8 55 22" fill="#4A3728" />
      {/* Eyes */}
      <circle cx="34" cy="23" r="2.4" fill="#1A1A1A" />
      <circle cx="46" cy="23" r="2.4" fill="#1A1A1A" />
      <circle cx="35" cy="22.2" r="0.8" fill="#fff" />
      <circle cx="47" cy="22.2" r="0.8" fill="#fff" />
      {/* Glasses */}
      <rect x="29" y="20" width="8" height="6" rx="2" fill="none" stroke="#4A3728" strokeWidth="1.1" />
      <rect x="43" y="20" width="8" height="6" rx="2" fill="none" stroke="#4A3728" strokeWidth="1.1" />
      <line x1="37" y1="23" x2="43" y2="23" stroke="#4A3728" strokeWidth="1.1" />
      {/* Mouth */}
      {talking ? (
        <motion.ellipse cx="40" cy="31" rx="3.4" fill="#B45309"
          animate={{ ry: [1, 3, 1.4, 2.6, 1] }}
          transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }} />
      ) : (
        <path d="M36 31 Q40 34 44 31" stroke="#B45309" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}

function Junior({ reacting }) {
  return (
    <svg viewBox="0 0 72 112" className="w-full h-auto">
      <ellipse cx="36" cy="106" rx="19" ry="3.5" fill="rgba(0,0,0,0.13)">
        <animate attributeName="rx" values="19;15;19" dur="1.05s" repeatCount="indefinite" />
      </ellipse>
      {/* Legs – walking cycle */}
      <g>
        <rect x="27" y="78" width="7" height="27" rx="3.5" fill="#1F2937" />
        <ellipse cx="30" cy="105" rx="7" ry="2.6" fill="#0A0A0A" />
        <animateTransform attributeName="transform" type="rotate"
          values="10 30 80; -10 30 80; 10 30 80" dur="1.05s" repeatCount="indefinite" />
      </g>
      <g>
        <rect x="38" y="78" width="7" height="27" rx="3.5" fill="#1F2937" />
        <ellipse cx="42" cy="105" rx="7" ry="2.6" fill="#0A0A0A" />
        <animateTransform attributeName="transform" type="rotate"
          values="-10 41 80; 10 41 80; -10 41 80" dur="1.05s" repeatCount="indefinite" />
      </g>
      {/* Body – charcoal blazer */}
      <rect x="22" y="40" width="28" height="40" rx="5" fill="#374151" />
      <rect x="32" y="40" width="8"  height="40" fill="#F3F4F6" />
      <polygon points="32,40 36,51 26,46" fill="#F3F4F6" />
      <polygon points="40,40 36,51 46,46" fill="#F3F4F6" />
      {/* Arms — one lifts when reacting */}
      <motion.g
        style={{ originX: '50px', originY: '44px' }}
        animate={reacting ? { rotate: [0, -38, -30] } : { rotate: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}>
        <rect x="50" y="42" width="9" height="27" rx="4.5" fill="#374151" />
        <circle cx="54.5" cy="69" r="5" fill="#FDDCB5" />
      </motion.g>
      <g>
        <rect x="13" y="42" width="9" height="27" rx="4.5" fill="#374151" />
        <circle cx="17.5" cy="69" r="5" fill="#FDDCB5" />
        <animateTransform attributeName="transform" type="rotate"
          values="-9 17 45; 9 17 45; -9 17 45" dur="1.05s" repeatCount="indefinite" />
      </g>
      {/* Neck + head */}
      <rect x="31" y="30" width="10" height="8" fill="#FDDCB5" />
      <ellipse cx="36" cy="22" rx="13.5" ry="12.5" fill="#FDDCB5" />
      <path d="M23 20 Q24 8 36 7 Q48 8 49 20" fill="#1A1A1A" />
      {/* Eyes */}
      <circle cx="31" cy="21" r="2.2" fill="#1A1A1A" />
      <circle cx="41" cy="21" r="2.2" fill="#1A1A1A" />
      <circle cx="32" cy="20.3" r="0.7" fill="#fff" />
      <circle cx="42" cy="20.3" r="0.7" fill="#fff" />
      {/* Smile */}
      <path d="M32 28 Q36 31 40 28" stroke="#B45309" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────
   THOUGHT / SPEECH CLOUD
   ───────────────────────────────────────────────────────── */
function ThoughtCloud({ children, tone = 'question', tailX = '30px' }) {
  const bg = {
    question: '#ffffff',
    correct:  '#ECFDF5',
    wrong:    '#FFFBEB',
  }[tone];
  const border = {
    question: '#E5E7EB',
    correct:  '#A7F3D0',
    wrong:    '#FDE68A',
  }[tone];

  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0, y: 12 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.5, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="relative"
      style={{ transformOrigin: `${tailX} 100%` }}
    >
      {/* scalloped top bumps — cloud fluff */}
      <div className="absolute -top-2 left-0 right-0 flex justify-around px-6 pointer-events-none">
        {[9, 14, 12, 14, 9].map((s, i) => (
          <span key={i} className="rounded-full"
            style={{ width: s, height: s, background: bg, border: `1px solid ${border}` }} />
        ))}
      </div>

      <div className="relative rounded-[24px] px-5 py-4"
        style={{ background: bg, border: `1.5px solid ${border}`, boxShadow: '0 10px 26px rgba(0,0,0,0.14)' }}>
        {children}
      </div>

      {/* downward speech pointer toward the character's head */}
      <svg width="30" height="20" viewBox="0 0 30 20"
        className="absolute" style={{ bottom: -17, left: `calc(${tailX} - 15px)` }}>
        <path d="M3 0 L27 0 L13 19 Z" fill={bg} stroke={border} strokeWidth="1.5" />
        <line x1="4" y1="0.5" x2="26" y2="0.5" stroke={bg} strokeWidth="3" />
      </svg>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────
   REPLY OPTIONS  (the "you" character's possible answers)
   ───────────────────────────────────────────────────────── */
function ReplyBubble({ label, text, state, onClick, disabled, index }) {
  const ring = {
    correct: 'border-[#34D399] bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]',
    wrong:   'border-[#FBBF24] bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]',
    idle:    'border-[#E5E7EB] bg-white/95 hover:border-[#3B6FD4]',
    muted:   'border-[#E5E7EB] bg-white/90 opacity-55',
  }[state];

  const badge = {
    correct: 'bg-gradient-to-br from-[#10B981] to-[#059669] text-white',
    wrong:   'bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white',
    idle:    'bg-gradient-to-br from-[#DCE7FA] to-[#C3D6F5] text-[#003087]',
    muted:   'bg-[#EEF2FF] text-[#003087]',
  }[state];

  return (
    <motion.button
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.15 + index * 0.07, type: 'spring', stiffness: 220, damping: 22 }}
      whileHover={disabled ? {} : { scale: 1.02, x: -3 }}
      whileTap={disabled ? {} : { scale: 0.97 }}
      onClick={onClick}
      disabled={disabled}
      className={`group w-full text-left rounded-2xl border-2 pl-3 pr-4 py-3 text-sm flex items-center gap-3 backdrop-blur-sm transition-colors ${ring} ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
      style={{ boxShadow: '0 6px 18px rgba(0,0,0,0.12)' }}
    >
      <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-sm font-black shadow-sm transition-transform group-hover:scale-110 ${badge}`}>
        {state === 'correct' ? '✓' : state === 'wrong' ? '~' : label}
      </span>
      <span className={`flex-1 leading-snug ${
        state === 'correct' ? 'text-[#047857] font-semibold' :
        state === 'wrong'   ? 'text-[#B45309] font-medium' : 'text-[#1F2937]'
      }`}>{text}</span>
    </motion.button>
  );
}

/* ─────────────────────────────────────────────────────────
   MAIN COMPONENT
   ───────────────────────────────────────────────────────── */
export default function QuestionCard({ question, feedback, onAnswer, questionNumber, totalQuestions }) {
  const [reflectText, setReflectText] = useState('');
  const answered = !!feedback;
  const isReflection = question.question_type === 'reflection';

  /* Typewriter: Rajesh "types out" the question, mouth moving while he speaks */
  const fullText = question.question_text || '';
  const [typed, setTyped] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    clearInterval(timerRef.current);
    if (answered) {
      setTyped(fullText);
      setTypingDone(true);
      return;
    }
    setTyped('');
    setTypingDone(false);
    let i = 0;
    timerRef.current = setInterval(() => {
      i += 1;
      setTyped(fullText.slice(0, i));
      if (i >= fullText.length) {
        clearInterval(timerRef.current);
        setTypingDone(true);
      }
    }, 24);
    return () => clearInterval(timerRef.current);
  }, [question.id, answered, fullText]);

  const speaking = !answered && !typingDone;
  const showReply = answered || typingDone;

  function pick(label) {
    const right = label?.toUpperCase() === question.correct_answer?.toUpperCase();
    if (right && !isReflection) {
      confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 }, colors: ['#F4B400', '#003087', '#fff'] });
    }
    onAnswer(question.id, label);
  }

  function optState(label) {
    if (!feedback) return 'idle';
    const isCorrect = label?.toUpperCase() === feedback.correct_answer?.toUpperCase();
    if (isCorrect) return 'correct';
    if (feedback.selected === label) return 'wrong';
    return 'muted';
  }

  const tfOptions = [{ label: 'True', text: 'True' }, { label: 'False', text: 'False' }];
  const options = question.question_type === 'true_false' ? tfOptions : (question.options || []);

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="absolute inset-0 overflow-hidden"
    >
      {/* Full-bleed background scene */}
      <Backdrop />
      <MovingLayer />

      {/* progress dots (top-center, under the timer) */}
      <div className="absolute top-11 left-0 right-0 z-30 flex justify-center gap-1.5">
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <div key={i} className="rounded-full transition-all"
            style={{
              width: i === questionNumber - 1 ? 11 : 7,
              height: i === questionNumber - 1 ? 11 : 7,
              background: i <= questionNumber - 1 ? '#003087' : 'rgba(255,255,255,0.8)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.18)',
            }} />
        ))}
      </div>

      {/* ── LEFT: Rajesh + his speech cloud overhead ── */}
      <div className="absolute bottom-0 left-1 z-20 flex flex-col items-start justify-end"
        style={{ width: 'min(49%, 330px)', maxHeight: '92%' }}>

        {/* Speech cloud, tail points down to his head */}
        <div className="w-full mb-1 px-1">
          <AnimatePresence mode="wait">
            {!answered ? (
              <ThoughtCloud key="q" tone="question" tailX="46px">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#0047B3] to-[#002766] text-white text-[10px] font-black flex items-center justify-center shadow-sm">R</span>
                  <span className="text-[12px] font-bold text-[#003087]">Rajesh</span>
                  {speaking && (
                    <span className="flex items-center gap-0.5 ml-1">
                      {[0, 1, 2].map(i => (
                        <motion.span key={i} className="w-1 h-1 rounded-full bg-[#93B4E8]"
                          animate={{ opacity: [0.3, 1, 0.3], y: [0, -1.5, 0] }}
                          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.16 }} />
                      ))}
                    </span>
                  )}
                </div>
                <p className="text-[13.5px] leading-relaxed text-[#1A1A1A] font-medium min-h-[2.5em]">
                  "{typed}
                  {speaking && (
                    <motion.span className="inline-block w-[2px] h-[1em] align-middle bg-[#003087] ml-0.5"
                      animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }} />
                  )}
                  {typingDone && '"'}
                </p>
              </ThoughtCloud>
            ) : !isReflection ? (
              <ThoughtCloud key="fb" tone={feedback.is_correct ? 'correct' : 'wrong'} tailX="46px">
                <p className={`text-[13px] font-bold mb-0.5 ${feedback.is_correct ? 'text-[#059669]' : 'text-[#92400E]'}`}>
                  {feedback.is_correct ? 'Exactly right!' : "Ah, here's the thing —"}
                </p>
                {feedback.explanation && (
                  <p className="text-[12px] leading-snug text-[#4B5563]">{feedback.explanation}</p>
                )}
              </ThoughtCloud>
            ) : (
              <ThoughtCloud key="rf" tone="question" tailX="46px">
                <p className="text-[13px] font-semibold text-[#003087] mb-0.5">Thanks for sharing that.</p>
                {feedback.explanation && (
                  <p className="text-[12px] leading-snug text-[#4B5563]">{feedback.explanation}</p>
                )}
              </ThoughtCloud>
            )}
          </AnimatePresence>
        </div>

        {/* Rajesh */}
        <motion.div style={{ width: 'min(32vw, 150px)' }}
          animate={{ y: [0, -5, 0], x: ['0vw', '30vw', '30vw', '0vw'] }}
          transition={{
            y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
            x: { duration: 9, times: [0, 0.4, 0.75, 1], repeat: Infinity, ease: 'easeInOut' },
          }}>
          <Mentor talking={speaking} />
        </motion.div>
        <span className="mt-0.5 ml-3 text-[10px] font-bold text-[#003087] bg-white/90 px-2 py-0.5 rounded-full shadow-sm">
          Rajesh · Mentor
        </span>
      </div>

      {/* ── RIGHT: You + your reply cloud overhead ── */}
      <div className="absolute bottom-0 right-1 z-20 flex flex-col items-end justify-end"
        style={{ width: 'min(50%, 360px)', maxHeight: '94%' }}>

        {/* Reply cloud, tail points down to your head — appears after Rajesh finishes */}
        <AnimatePresence>
          {showReply && (
            <motion.div
              className="w-full mb-1 px-1"
              initial={{ opacity: 0, y: 16, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            >
              <div className="relative rounded-[22px] px-3.5 pt-3 pb-3.5 bg-white/95 backdrop-blur-sm border-[1.5px] border-[#E5E7EB]"
                style={{ boxShadow: '0 10px 26px rgba(0,0,0,0.15)' }}>
                <div className="flex items-center gap-2 mb-2 justify-end">
                  <span className="text-[11px] font-bold text-[#374151]">
                    {answered ? 'You said' : isReflection ? 'Your reply' : 'How would you reply?'}
                  </span>
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#4B5563] to-[#1F2937] text-white text-[10px] font-black flex items-center justify-center shadow-sm">Y</span>
                </div>

                {isReflection ? (
                  answered ? (
                    <div className="rounded-xl border-2 border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2.5 text-sm text-[#374151]">
                      {feedback.selected || '(no response)'}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        value={reflectText}
                        onChange={e => setReflectText(e.target.value)}
                        rows={3}
                        placeholder="Say it in your own words…"
                        className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#E5E7EB] focus:border-[#003087] focus:ring-2 focus:ring-[#003087]/10 focus:outline-none text-sm text-[#1A1A1A] resize-none transition"
                      />
                      <button
                        onClick={() => pick(reflectText || '(no response)')}
                        className="w-full py-2.5 bg-[#003087] hover:bg-[#002070] text-white text-sm font-medium rounded-xl transition shadow"
                      >
                        Say it to Rajesh →
                      </button>
                    </div>
                  )
                ) : (
                  <div className="space-y-2">
                    {options.map((opt, i) => (
                      <ReplyBubble
                        key={opt.label}
                        index={i}
                        label={opt.label}
                        text={opt.text}
                        state={optState(opt.label)}
                        disabled={answered}
                        onClick={() => !answered && pick(opt.label)}
                      />
                    ))}
                  </div>
                )}

                {/* pointer down to You */}
                <svg width="30" height="20" viewBox="0 0 30 20"
                  className="absolute" style={{ bottom: -17, right: '34px' }}>
                  <path d="M3 0 L27 0 L17 19 Z" fill="#ffffff" stroke="#E5E7EB" strokeWidth="1.5" />
                  <line x1="4" y1="0.5" x2="26" y2="0.5" stroke="#ffffff" strokeWidth="3" />
                </svg>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* You */}
        <motion.div style={{ width: 'min(28vw, 132px)' }}
          animate={{ y: [0, -4, 0], x: ['0vw', '-16vw', '-16vw', '0vw'] }}
          transition={{
            y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 },
            x: { duration: 9, times: [0, 0.4, 0.75, 1], repeat: Infinity, ease: 'easeInOut' },
          }}>
          <Junior reacting={answered && feedback?.is_correct} />
        </motion.div>
        <span className="mt-0.5 mr-3 text-[10px] font-bold text-[#374151] bg-white/90 px-2 py-0.5 rounded-full shadow-sm">
          You
        </span>
      </div>
    </motion.div>
  );
}
