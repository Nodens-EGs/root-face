// 表情5パターンの絵（「表情5パターン」ページと同じ形）
const S = 'viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"';
const F = 'fill="currentColor" stroke="none"';
const EYE = `<ellipse class="blink" rx="7" ry="10" ${F}/>`;
const Z = `<text class="zz" font-size="16" text-anchor="middle" dominant-baseline="central" ${F}>z</text>`;

export const FACES = {
  normal: { label: "通常", svg: `<svg ${S}>
    <g transform="translate(32 42)">${EYE}</g><g transform="translate(68 42)">${EYE}</g>
    <path d="M38 70 Q50 74 62 70"/></svg>` },
  joy: { label: "喜び", svg: `<svg ${S}>
    <path d="M24 45 Q32 34 40 45"/><path d="M60 45 Q68 34 76 45"/>
    <path d="M34 64 Q50 82 66 64"/></svg>` },
  surprise: { label: "驚き", svg: `<svg ${S}>
    <circle cx="32" cy="40" r="11"/><circle cx="68" cy="40" r="11"/>
    <circle cx="32" cy="40" r="4" ${F}/><circle cx="68" cy="40" r="4" ${F}/>
    <ellipse cx="50" cy="72" rx="6" ry="8"/></svg>` },
  sad: { label: "悲しみ", svg: `<svg ${S}>
    <path d="M22 40 L40 34"/><path d="M78 40 L60 34"/>
    <ellipse cx="32" cy="48" rx="6" ry="7" ${F}/><ellipse cx="68" cy="48" rx="6" ry="7" ${F}/>
    <g transform="translate(73 56)"><path class="tear" d="M0 0 Q-4.5 6.5 -2.6 9.2 Q0 11.6 2.6 9.2 Q4.5 6.5 0 0Z" ${F}/></g>
    <path d="M38 74 Q50 66 62 74"/></svg>` },
  sleepy: { label: "眠い", svg: `<svg ${S}>
    <path d="M24 44 L40 44"/><path d="M60 44 L76 44"/><path d="M44 70 L56 70"/>
    <g transform="translate(68 32)">${Z}${Z}${Z}</g></svg>` },
};
