// 브랜드 로봇 '폴리' (작은 흰색 로봇, 하늘색 눈·안테나, 짙은 남색 배경)
// 랜딩 로고·가입 뱃지·파비콘(app/icon.svg)이 같은 그림을 쓴다. gradient id 대신 단색 레이어만 쓴다(여러 개 인라인 가능).

/** 배경 포함 (정사각 240) */
export const ROBOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="Poly robot">
<rect width="240" height="240" rx="52" fill="#0F1B33"/>
<circle cx="120" cy="128" r="92" fill="#16294A"/>
<circle cx="120" cy="128" r="70" fill="#1B3358" opacity=".7"/>
<path d="M120 62 V44" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>
<circle cx="120" cy="36" r="13" fill="#38BDF8" opacity=".35"/>
<circle cx="120" cy="36" r="9" fill="#7DD3FC"/>
<circle cx="117" cy="33" r="3" fill="#F0F9FF"/>
<rect x="46" y="96" width="16" height="34" rx="8" fill="#CBD5E1"/>
<rect x="178" y="96" width="16" height="34" rx="8" fill="#CBD5E1"/>
<rect x="56" y="60" width="128" height="104" rx="40" fill="#F8FAFC"/>
<path d="M66 96 Q70 66 104 64" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" fill="none" opacity=".9"/>
<rect x="74" y="82" width="92" height="56" rx="26" fill="#0B1424"/>
<ellipse cx="100" cy="109" rx="12" ry="13" fill="#38BDF8" opacity=".35"/>
<ellipse cx="140" cy="109" rx="12" ry="13" fill="#38BDF8" opacity=".35"/>
<ellipse cx="100" cy="109" rx="8.5" ry="10" fill="#7DD3FC"/>
<ellipse cx="140" cy="109" rx="8.5" ry="10" fill="#7DD3FC"/>
<circle cx="97" cy="105" r="3" fill="#F0F9FF"/>
<circle cx="137" cy="105" r="3" fill="#F0F9FF"/>
<path d="M110 126 Q120 132 130 126" stroke="#7DD3FC" stroke-width="3.5" stroke-linecap="round" fill="none"/>
<rect x="88" y="168" width="64" height="44" rx="20" fill="#F1F5F9"/>
<rect x="78" y="172" width="14" height="26" rx="7" fill="#E2E8F0"/>
<rect x="148" y="172" width="14" height="26" rx="7" fill="#E2E8F0"/>
<circle cx="120" cy="188" r="7" fill="#38BDF8"/>
<circle cx="120" cy="188" r="3" fill="#E0F2FE"/>
<rect x="104" y="161" width="32" height="10" rx="5" fill="#CBD5E1"/>
</svg>`;

// ROBOT_SVG는 ASCII만 쓴다(뱃지 PNG를 만드는 next/og가 data URL을 base64로 읽기 때문)
export const ROBOT_DATA_URL = `data:image/svg+xml;base64,${btoa(ROBOT_SVG)}`;
