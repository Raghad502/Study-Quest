// Hand-authored layered SVG artwork for the player and enemies, rendered as
// cached <img> sprites and drawn with ctx.drawImage - a step up from flat
// canvas-primitive shapes toward a clean vector/anime look, with gradients
// for shading and big expressive eyes. Player art is parameterized by the
// chosen appearance so the same sprite is reused everywhere it's drawn
// (character creator preview, dashboard mini-preview, in-game sprite).

function svgToImage(svgString) {
  const img = new Image()
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`
  return img
}

function buildHairMarkup(hairStyle, hairColor) {
  if (hairStyle === 'long') {
    return {
      back: `
        <path d="M28 40 Q18 95 28 142 L44 142 Q37 92 45 42 Z" fill="${hairColor}"/>
        <path d="M92 40 Q102 95 92 142 L76 142 Q83 92 75 42 Z" fill="${hairColor}"/>
      `,
      front: `<path d="M20 45 Q17 4 60 5 Q103 4 100 45 Q90 23 60 23 Q30 23 20 45 Z" fill="${hairColor}"/>`,
    }
  }
  if (hairStyle === 'curly') {
    return {
      back: '',
      front: `
        <circle cx="34" cy="30" r="14" fill="${hairColor}"/>
        <circle cx="60" cy="19" r="17" fill="${hairColor}"/>
        <circle cx="86" cy="30" r="14" fill="${hairColor}"/>
        <circle cx="45" cy="15" r="13" fill="${hairColor}"/>
        <circle cx="75" cy="15" r="13" fill="${hairColor}"/>
      `,
    }
  }
  if (hairStyle === 'mohawk') {
    return {
      back: '',
      front: `<path d="M49 32 L53 0 L57 28 L60 -4 L63 28 L67 0 L71 32 Z" fill="${hairColor}"/>`,
    }
  }
  if (hairStyle === 'ponytail') {
    return {
      back: `<path d="M86 28 Q112 46 102 98 Q93 94 91 68 Q89 44 86 28 Z" fill="${hairColor}"/>`,
      front: `<path d="M20 45 Q18 6 60 7 Q102 6 100 45 Q90 25 60 25 Q30 25 20 45 Z" fill="${hairColor}"/>`,
    }
  }
  if (hairStyle === 'afro') {
    return {
      back: `<circle cx="60" cy="40" r="42" fill="${hairColor}"/>`,
      front: '',
    }
  }
  return {
    back: '',
    front: `<path d="M20 45 Q18 6 60 7 Q102 6 100 45 Q90 25 60 25 Q30 25 20 45 Z" fill="${hairColor}"/>`,
  }
}

function buildPlayerSvg(appearance) {
  const { skinTone, outfitColor, hairStyle, hairColor } = appearance
  const hair = buildHairMarkup(hairStyle, hairColor)

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160">
      <defs>
        <radialGradient id="faceShade" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="bodyShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.12"/>
        </linearGradient>
      </defs>

      <ellipse cx="60" cy="151" rx="26" ry="6" fill="#000000" opacity="0.15"/>

      ${hair.back}

      <rect x="38" y="112" width="16" height="34" rx="6" fill="#2B3A67"/>
      <rect x="66" y="112" width="16" height="34" rx="6" fill="#2B3A67"/>
      <rect x="38" y="112" width="16" height="34" rx="6" fill="url(#bodyShade)"/>
      <rect x="66" y="112" width="16" height="34" rx="6" fill="url(#bodyShade)"/>
      <ellipse cx="46" cy="148" rx="10" ry="6" fill="#3A2A18"/>
      <ellipse cx="74" cy="148" rx="10" ry="6" fill="#3A2A18"/>

      <rect x="14" y="70" width="16" height="42" rx="8" fill="${skinTone}"/>
      <rect x="90" y="70" width="16" height="42" rx="8" fill="${skinTone}"/>

      <rect x="32" y="62" width="56" height="56" rx="18" fill="${outfitColor}"/>
      <rect x="32" y="62" width="56" height="56" rx="18" fill="url(#bodyShade)"/>
      <rect x="54" y="66" width="12" height="18" rx="4" fill="#FFFFFF" opacity="0.5"/>

      <circle cx="26" cy="48" r="6" fill="${skinTone}"/>
      <circle cx="94" cy="48" r="6" fill="${skinTone}"/>

      <circle cx="60" cy="46" r="34" fill="${skinTone}"/>
      <circle cx="60" cy="46" r="34" fill="url(#faceShade)"/>

      ${hair.front}

      <ellipse cx="48" cy="48" rx="7" ry="9" fill="#2B2B2B"/>
      <ellipse cx="72" cy="48" rx="7" ry="9" fill="#2B2B2B"/>
      <circle cx="50.5" cy="44.5" r="2.4" fill="#FFFFFF"/>
      <circle cx="74.5" cy="44.5" r="2.4" fill="#FFFFFF"/>

      <ellipse cx="42" cy="56" rx="6" ry="3.5" fill="#FF9C9C" opacity="0.5"/>
      <ellipse cx="78" cy="56" rx="6" ry="3.5" fill="#FF9C9C" opacity="0.5"/>

      <path d="M52 60 Q60 66 68 60" stroke="#7A4A2B" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </svg>
  `
}

function buildGoombaSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <radialGradient id="gShade" cx="35%" cy="25%" r="80%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.1"/>
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="92" rx="30" ry="6" fill="#000000" opacity="0.15"/>
      <path d="M10 55 Q10 10 50 8 Q90 10 90 55 L90 78 L10 78 Z" fill="#8B4A2B"/>
      <path d="M10 55 Q10 10 50 8 Q90 10 90 55 L90 78 L10 78 Z" fill="url(#gShade)"/>
      <rect x="14" y="78" width="26" height="16" rx="7" fill="#4A2A16"/>
      <rect x="60" y="78" width="26" height="16" rx="7" fill="#4A2A16"/>
      <ellipse cx="35" cy="52" rx="11" ry="13" fill="#FFFFFF"/>
      <ellipse cx="65" cy="52" rx="11" ry="13" fill="#FFFFFF"/>
      <circle cx="37" cy="55" r="5" fill="#241505"/>
      <circle cx="63" cy="55" r="5" fill="#241505"/>
      <circle cx="35" cy="53" r="1.6" fill="#FFFFFF"/>
      <circle cx="61" cy="53" r="1.6" fill="#FFFFFF"/>
      <path d="M28 68 Q50 78 72 68" stroke="#3B2110" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>
  `
}

function buildBatSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <path d="M50 50 Q10 20 4 45 Q26 42 44 58 Z" fill="#2A1E3D"/>
      <path d="M50 50 Q90 20 96 45 Q74 42 56 58 Z" fill="#2A1E3D"/>
      <ellipse cx="50" cy="52" rx="22" ry="24" fill="#3E2C5E"/>
      <path d="M38 30 L34 12 L44 26 Z" fill="#3E2C5E"/>
      <path d="M62 30 L66 12 L56 26 Z" fill="#3E2C5E"/>
      <circle cx="42" cy="50" r="6" fill="#FFFFFF"/>
      <circle cx="58" cy="50" r="6" fill="#FFFFFF"/>
      <circle cx="42" cy="50" r="3" fill="#FF3B3B"/>
      <circle cx="58" cy="50" r="3" fill="#FF3B3B"/>
      <path d="M44 64 L50 70 L56 64" stroke="#1A1230" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </svg>
  `
}

function buildCrabSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <radialGradient id="crabShade" cx="35%" cy="25%" r="80%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.1"/>
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="88" rx="32" ry="6" fill="#000000" opacity="0.15"/>
      <path d="M4 46 Q0 30 14 28 Q10 40 20 48 Z" fill="#E8492B"/>
      <path d="M96 46 Q100 30 86 28 Q90 40 80 48 Z" fill="#E8492B"/>
      <ellipse cx="50" cy="60" rx="42" ry="28" fill="#FF6B3D"/>
      <ellipse cx="50" cy="60" rx="42" ry="28" fill="url(#crabShade)"/>
      <line x1="18" y1="78" x2="8" y2="90" stroke="#C9391E" stroke-width="4" stroke-linecap="round"/>
      <line x1="34" y1="86" x2="28" y2="96" stroke="#C9391E" stroke-width="4" stroke-linecap="round"/>
      <line x1="66" y1="86" x2="72" y2="96" stroke="#C9391E" stroke-width="4" stroke-linecap="round"/>
      <line x1="82" y1="78" x2="92" y2="90" stroke="#C9391E" stroke-width="4" stroke-linecap="round"/>
      <circle cx="34" cy="52" r="10" fill="#FFFFFF"/>
      <circle cx="66" cy="52" r="10" fill="#FFFFFF"/>
      <circle cx="34" cy="52" r="5" fill="#241505"/>
      <circle cx="66" cy="52" r="5" fill="#241505"/>
      <circle cx="32" cy="50" r="1.6" fill="#FFFFFF"/>
      <circle cx="64" cy="50" r="1.6" fill="#FFFFFF"/>
      <path d="M38 74 Q50 80 62 74" stroke="#C9391E" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>
  `
}

function buildPuffSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <ellipse cx="50" cy="60" rx="40" ry="26" fill="#FFFFFF"/>
      <ellipse cx="22" cy="50" rx="22" ry="20" fill="#FFFFFF"/>
      <ellipse cx="78" cy="50" rx="22" ry="20" fill="#FFFFFF"/>
      <ellipse cx="50" cy="34" rx="24" ry="20" fill="#FFFFFF"/>
      <circle cx="40" cy="58" r="5" fill="#2C2C2C"/>
      <circle cx="60" cy="58" r="5" fill="#2C2C2C"/>
      <circle cx="41.5" cy="56" r="1.6" fill="#FFFFFF"/>
      <circle cx="61.5" cy="56" r="1.6" fill="#FFFFFF"/>
      <path d="M42 68 Q50 74 58 68" stroke="#2C2C2C" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="30" cy="66" rx="5" ry="3" fill="#FFB6C1" opacity="0.6"/>
      <ellipse cx="70" cy="66" rx="5" ry="3" fill="#FFB6C1" opacity="0.6"/>
    </svg>
  `
}

// Study Pet Companion - a cute flying creature that grows more elaborate as
// it levels up with the player's lifetime XP: tier 1 plain, tier 2 gains
// little ears, tier 3 gains a golden star crown, tier 4 gains a golden aura
// ring, tier 5 ("legendary") gets a rainbow-gradient body and sparkle trail.
function buildPetSvg(tier) {
  const bodyColor =
    tier === 5 ? 'url(#petRainbow)' : tier === 4 ? '#FFC94A' : tier === 3 ? '#FF6FCF' : tier === 2 ? '#7C5CFC' : '#5CC8FC'
  const accentColor = tier === 5 ? '#C56BFF' : bodyColor
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <defs>
        <radialGradient id="petShade" cx="35%" cy="25%" r="80%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.5"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.08"/>
        </radialGradient>
        <linearGradient id="petRainbow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FF6B6B"/>
          <stop offset="25%" stop-color="#FFD93D"/>
          <stop offset="50%" stop-color="#6BFF8C"/>
          <stop offset="75%" stop-color="#6BCBFF"/>
          <stop offset="100%" stop-color="#C56BFF"/>
        </linearGradient>
      </defs>
      ${tier >= 4 ? '<circle cx="40" cy="46" r="34" fill="none" stroke="#FFE9A8" stroke-width="2" opacity="0.8"/><circle cx="40" cy="46" r="38" fill="none" stroke="#FFE9A8" stroke-width="1" opacity="0.4"/>' : ''}
      <ellipse cx="18" cy="42" rx="16" ry="10" fill="#FFFFFF" opacity="0.85" transform="rotate(-20 18 42)"/>
      <ellipse cx="62" cy="42" rx="16" ry="10" fill="#FFFFFF" opacity="0.85" transform="rotate(20 62 42)"/>
      <circle cx="40" cy="46" r="26" fill="${bodyColor}"/>
      <circle cx="40" cy="46" r="26" fill="url(#petShade)"/>
      ${tier >= 2 ? `<circle cx="30" cy="20" r="4" fill="${accentColor}"/><circle cx="50" cy="20" r="4" fill="${accentColor}"/>` : ''}
      <circle cx="32" cy="44" r="6" fill="#241505"/>
      <circle cx="48" cy="44" r="6" fill="#241505"/>
      <circle cx="30" cy="42" r="1.8" fill="#FFFFFF"/>
      <circle cx="46" cy="42" r="1.8" fill="#FFFFFF"/>
      <ellipse cx="26" cy="52" rx="4" ry="2.4" fill="#FF9C9C" opacity="0.6"/>
      <ellipse cx="54" cy="52" rx="4" ry="2.4" fill="#FF9C9C" opacity="0.6"/>
      <path d="M34 56 Q40 60 46 56" stroke="#241505" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${tier >= 3 ? '<path d="M40 4 L43 13 L52 13 L45 18 L48 27 L40 22 L32 27 L35 18 L28 13 L37 13 Z" fill="#FFD54A" stroke="#B87E00" stroke-width="1"/>' : ''}
      ${tier >= 5 ? '<circle cx="12" cy="20" r="2" fill="#FFFFFF"/><circle cx="68" cy="16" r="2.4" fill="#FFFFFF"/><circle cx="70" cy="55" r="1.8" fill="#FFFFFF"/><circle cx="8" cy="58" r="2" fill="#FFFFFF"/>' : ''}
    </svg>
  `
}

const ENEMY_BUILDERS = {
  goomba: buildGoombaSvg,
  bat: buildBatSvg,
  puff: buildPuffSvg,
  crab: buildCrabSvg,
}

const enemySpriteCache = new Map()
const playerSpriteCache = new Map()

function getEnemySprite(kind) {
  if (!enemySpriteCache.has(kind)) {
    const builder = ENEMY_BUILDERS[kind] ?? buildGoombaSvg
    enemySpriteCache.set(kind, svgToImage(builder()))
  }
  return enemySpriteCache.get(kind)
}

function getPlayerSprite(appearance) {
  const key = `${appearance.skinTone}|${appearance.outfitColor}|${appearance.hairStyle}|${appearance.hairColor}`
  if (!playerSpriteCache.has(key)) {
    playerSpriteCache.set(key, svgToImage(buildPlayerSvg(appearance)))
  }
  return playerSpriteCache.get(key)
}

function drawWhenReady(ctx, img, x, y, width, height) {
  if (img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, x, y, width, height)
    return
  }
  img.addEventListener('load', () => ctx.drawImage(img, x, y, width, height), { once: true })
}

export function drawPlayerSprite(ctx, x, y, width, height, appearance) {
  drawWhenReady(ctx, getPlayerSprite(appearance), x, y, width, height)
}

export function drawEnemySprite(ctx, kind, x, y, width, height) {
  drawWhenReady(ctx, getEnemySprite(kind), x, y, width, height)
}

// --- Environment: ground, platforms, pipes, coins, clouds ---
// Same cached-SVG-as-image approach as the character/enemy art above, but
// these are only ever drawn inside the 60fps game loop, so instead of a
// deferred onload callback (which would be wrong for a tiled draw spanning
// many drawImage calls), we just skip the frame if the sprite isn't loaded
// yet - the very next frame will have it ready.

function buildGrassCapSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 16">
      <rect width="32" height="16" fill="#4CAF50"/>
      <rect width="32" height="5" fill="#7ED957"/>
      <path d="M0 5 Q4 1 8 5 T16 5 T24 5 T32 5 V16 H0 Z" fill="#4CAF50"/>
    </svg>
  `
}

function buildDirtFillSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
      <defs>
        <linearGradient id="dirtShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.15"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.15"/>
        </linearGradient>
      </defs>
      <rect width="32" height="32" fill="#8B5A2B"/>
      <rect width="32" height="32" fill="url(#dirtShade)"/>
      <circle cx="8" cy="10" r="2" fill="#6B4423" opacity="0.5"/>
      <circle cx="23" cy="20" r="2.4" fill="#6B4423" opacity="0.5"/>
      <circle cx="16" cy="6" r="1.4" fill="#A0703F" opacity="0.5"/>
      <circle cx="26" cy="8" r="1.6" fill="#6B4423" opacity="0.4"/>
      <circle cx="6" cy="24" r="1.8" fill="#A0703F" opacity="0.4"/>
    </svg>
  `
}

function buildSandCapSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 16">
      <rect width="32" height="16" fill="#F5D76E"/>
      <rect width="32" height="5" fill="#FFF0B0"/>
      <path d="M0 5 Q4 2 8 5 T16 5 T24 5 T32 5 V16 H0 Z" fill="#F5D76E"/>
      <circle cx="9" cy="11" r="1.4" fill="#E0B84A" opacity="0.6"/>
      <circle cx="23" cy="9" r="1.2" fill="#E0B84A" opacity="0.6"/>
    </svg>
  `
}

function buildSandFillSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
      <defs>
        <linearGradient id="sandShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.1"/>
        </linearGradient>
      </defs>
      <rect width="32" height="32" fill="#E0B84A"/>
      <rect width="32" height="32" fill="url(#sandShade)"/>
      <circle cx="8" cy="10" r="1.8" fill="#C9971F" opacity="0.5"/>
      <circle cx="23" cy="20" r="2" fill="#C9971F" opacity="0.5"/>
      <circle cx="16" cy="6" r="1.2" fill="#FFE5A0" opacity="0.5"/>
      <circle cx="26" cy="8" r="1.4" fill="#C9971F" opacity="0.4"/>
      <circle cx="6" cy="24" r="1.6" fill="#FFE5A0" opacity="0.4"/>
    </svg>
  `
}

function buildStoneCapSvg(brick, mortar) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 16">
      <rect width="32" height="16" fill="${brick}"/>
      <rect width="32" height="3" fill="#FFFFFF" opacity="0.15"/>
      <rect x="0" y="0" width="15" height="16" fill="none" stroke="${mortar}" stroke-width="1.2"/>
      <rect x="16" y="0" width="16" height="16" fill="none" stroke="${mortar}" stroke-width="1.2"/>
    </svg>
  `
}

function buildStoneFillSvg(brick, mortar) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
      <rect width="32" height="32" fill="${brick}"/>
      <rect x="0" y="0" width="15" height="15" fill="none" stroke="${mortar}" stroke-width="1.2"/>
      <rect x="16" y="0" width="16" height="15" fill="none" stroke="${mortar}" stroke-width="1.2"/>
      <rect x="8" y="16" width="16" height="16" fill="none" stroke="${mortar}" stroke-width="1.2"/>
      <rect x="24" y="16" width="16" height="16" fill="none" stroke="${mortar}" stroke-width="1.2"/>
      <rect x="-8" y="16" width="16" height="16" fill="none" stroke="${mortar}" stroke-width="1.2"/>
    </svg>
  `
}

function buildWoodPlatformSvg(color, outline) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 32">
      <defs>
        <linearGradient id="woodShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.15"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="98" height="30" rx="6" fill="${color}"/>
      <rect x="1" y="1" width="98" height="30" rx="6" fill="url(#woodShade)"/>
      <line x1="4" y1="11" x2="96" y2="11" stroke="${outline}" stroke-width="1.5" opacity="0.6"/>
      <line x1="4" y1="21" x2="96" y2="21" stroke="${outline}" stroke-width="1.5" opacity="0.6"/>
      <rect x="1" y="1" width="98" height="30" rx="6" fill="none" stroke="${outline}" stroke-width="2"/>
    </svg>
  `
}

function buildStonePlatformSvg(color, outline) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 32">
      <defs>
        <linearGradient id="stonePlatShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.15"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="98" height="30" rx="4" fill="${color}"/>
      <rect x="1" y="1" width="98" height="30" rx="4" fill="url(#stonePlatShade)"/>
      <path d="M20 1 L24 30" stroke="${outline}" stroke-width="1.2" opacity="0.5"/>
      <path d="M55 1 L50 30" stroke="${outline}" stroke-width="1.2" opacity="0.5"/>
      <path d="M78 1 L82 30" stroke="${outline}" stroke-width="1.2" opacity="0.5"/>
      <rect x="1" y="1" width="98" height="30" rx="4" fill="none" stroke="${outline}" stroke-width="2"/>
    </svg>
  `
}

function buildSandPlatformSvg(color, outline) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 32">
      <defs>
        <linearGradient id="sandPlatShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.1"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="98" height="30" rx="8" fill="${color}"/>
      <rect x="1" y="1" width="98" height="30" rx="8" fill="url(#sandPlatShade)"/>
      <circle cx="18" cy="12" r="1.6" fill="${outline}" opacity="0.5"/>
      <circle cx="34" cy="20" r="1.4" fill="${outline}" opacity="0.5"/>
      <circle cx="52" cy="10" r="1.8" fill="${outline}" opacity="0.5"/>
      <circle cx="68" cy="18" r="1.4" fill="${outline}" opacity="0.5"/>
      <circle cx="84" cy="12" r="1.6" fill="${outline}" opacity="0.5"/>
      <rect x="1" y="1" width="98" height="30" rx="8" fill="none" stroke="${outline}" stroke-width="2"/>
    </svg>
  `
}

function buildCloudPlatformSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 32">
      <defs>
        <radialGradient id="cloudPlatShade" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="#DCEEFF"/>
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="20" rx="48" ry="11" fill="url(#cloudPlatShade)"/>
      <ellipse cx="18" cy="17" rx="16" ry="9" fill="url(#cloudPlatShade)"/>
      <ellipse cx="82" cy="17" rx="16" ry="9" fill="url(#cloudPlatShade)"/>
      <ellipse cx="50" cy="10" rx="20" ry="9" fill="url(#cloudPlatShade)"/>
    </svg>
  `
}

function buildPipeSvg(green, greenLight, outline) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 0 72 100">
      <defs>
        <linearGradient id="pipeShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.25"/>
          <stop offset="35%" stop-color="#FFFFFF" stop-opacity="0.25"/>
          <stop offset="60%" stop-color="#000000" stop-opacity="0"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.25"/>
        </linearGradient>
      </defs>
      <rect x="0" y="20" width="56" height="80" fill="${green}"/>
      <rect x="0" y="20" width="56" height="80" fill="url(#pipeShade)"/>
      <rect x="0" y="20" width="56" height="80" fill="none" stroke="${outline}" stroke-width="3"/>
      <rect x="-8" y="0" width="72" height="22" rx="4" fill="${greenLight}"/>
      <rect x="-8" y="0" width="72" height="22" rx="4" fill="url(#pipeShade)"/>
      <rect x="-8" y="0" width="72" height="22" rx="4" fill="none" stroke="${outline}" stroke-width="3"/>
    </svg>
  `
}

function buildCoinSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
      <defs>
        <radialGradient id="coinShade" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#FFF6C8"/>
          <stop offset="55%" stop-color="#FFD54A"/>
          <stop offset="100%" stop-color="#E0A400"/>
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill="url(#coinShade)" stroke="#B87E00" stroke-width="2"/>
      <circle cx="20" cy="20" r="12" fill="none" stroke="#FFF0B0" stroke-width="1.5" opacity="0.7"/>
      <ellipse cx="14" cy="13" rx="5" ry="3" fill="#FFFFFF" opacity="0.55"/>
      <text x="20" y="26" font-size="16" font-weight="bold" text-anchor="middle" fill="#B87E00" font-family="Georgia, serif">$</text>
    </svg>
  `
}

function buildSpikeSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50">
      <defs>
        <linearGradient id="spikeShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8A8A96"/>
          <stop offset="100%" stop-color="#4A4A54"/>
        </linearGradient>
      </defs>
      <rect x="0" y="42" width="100" height="8" fill="#3A3A44"/>
      <polygon points="5,50 20,10 35,50" fill="url(#spikeShade)" stroke="#26262E" stroke-width="1.5"/>
      <polygon points="30,50 45,4 60,50" fill="url(#spikeShade)" stroke="#26262E" stroke-width="1.5"/>
      <polygon points="55,50 70,10 85,50" fill="url(#spikeShade)" stroke="#26262E" stroke-width="1.5"/>
      <polygon points="80,50 95,16 100,50" fill="url(#spikeShade)" stroke="#26262E" stroke-width="1.5"/>
      <polygon points="18,16 20,10 22,16" fill="#E8E8F0" opacity="0.8"/>
      <polygon points="43,10 45,4 47,10" fill="#E8E8F0" opacity="0.8"/>
      <polygon points="68,16 70,10 72,16" fill="#E8E8F0" opacity="0.8"/>
    </svg>
  `
}

function buildCloudSvg(color) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50">
      <defs>
        <radialGradient id="cloudShade" cx="40%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.95"/>
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="32" rx="46" ry="16" fill="url(#cloudShade)"/>
      <ellipse cx="24" cy="24" rx="20" ry="15" fill="url(#cloudShade)"/>
      <ellipse cx="74" cy="24" rx="22" ry="16" fill="url(#cloudShade)"/>
      <ellipse cx="48" cy="14" rx="20" ry="14" fill="url(#cloudShade)"/>
    </svg>
  `
}

const groundTileCache = new Map()
const platformTileCache = new Map()
const pipeSpriteCache = new Map()
const cloudSpriteCache = new Map()
let coinSprite = null
let spikeSprite = null
const petSpriteCache = new Map()

function getGroundTiles(theme) {
  const key = theme.groundStyle === 'grass' || theme.groundStyle === 'sand'
    ? theme.groundStyle
    : `stone-${theme.brick}-${theme.brickMortar}`
  if (!groundTileCache.has(key)) {
    let cap, fill
    if (theme.groundStyle === 'grass') {
      cap = buildGrassCapSvg()
      fill = buildDirtFillSvg()
    } else if (theme.groundStyle === 'sand') {
      cap = buildSandCapSvg()
      fill = buildSandFillSvg()
    } else {
      cap = buildStoneCapSvg(theme.brick, theme.brickMortar)
      fill = buildStoneFillSvg(theme.brick, theme.brickMortar)
    }
    groundTileCache.set(key, { cap: svgToImage(cap), fill: svgToImage(fill) })
  }
  return groundTileCache.get(key)
}

function getPlatformTile(theme) {
  const key = `${theme.platformStyle}-${theme.platform}-${theme.platformOutline}`
  if (!platformTileCache.has(key)) {
    let svg
    if (theme.platformStyle === 'cloud') svg = buildCloudPlatformSvg()
    else if (theme.platformStyle === 'sand') svg = buildSandPlatformSvg(theme.platform, theme.platformOutline)
    else if (theme.platformStyle === 'stone') svg = buildStonePlatformSvg(theme.platform, theme.platformOutline)
    else svg = buildWoodPlatformSvg(theme.platform, theme.platformOutline)
    platformTileCache.set(key, svgToImage(svg))
  }
  return platformTileCache.get(key)
}

function getPipeSprite(theme) {
  const key = `${theme.pipeGreen}-${theme.pipeGreenLight}-${theme.pipeOutline}`
  if (!pipeSpriteCache.has(key)) {
    pipeSpriteCache.set(key, svgToImage(buildPipeSvg(theme.pipeGreen, theme.pipeGreenLight, theme.pipeOutline)))
  }
  return pipeSpriteCache.get(key)
}

function getCloudSprite(color) {
  if (!cloudSpriteCache.has(color)) {
    cloudSpriteCache.set(color, svgToImage(buildCloudSvg(color)))
  }
  return cloudSpriteCache.get(color)
}

function getCoinSprite() {
  if (!coinSprite) coinSprite = svgToImage(buildCoinSvg())
  return coinSprite
}

function getSpikeSprite() {
  if (!spikeSprite) spikeSprite = svgToImage(buildSpikeSvg())
  return spikeSprite
}

function getPetSprite(tier) {
  if (!petSpriteCache.has(tier)) {
    petSpriteCache.set(tier, svgToImage(buildPetSvg(tier)))
  }
  return petSpriteCache.get(tier)
}

function isReady(img) {
  return img.complete && img.naturalWidth > 0
}

const GROUND_TILE_SIZE = 32
const GROUND_CAP_HEIGHT = 16
const PLATFORM_TILE_WIDTH = 50
const PIPE_LIP_OVERHANG = 8

export function drawGroundStrip(ctx, theme, x, y, width, height) {
  const { cap, fill } = getGroundTiles(theme)
  if (!isReady(cap) || !isReady(fill)) return

  const cols = Math.ceil(width / GROUND_TILE_SIZE)
  for (let c = 0; c < cols; c++) {
    const tw = Math.min(GROUND_TILE_SIZE, width - c * GROUND_TILE_SIZE)
    ctx.drawImage(cap, x + c * GROUND_TILE_SIZE, y, tw, GROUND_CAP_HEIGHT)
  }

  const remaining = height - GROUND_CAP_HEIGHT
  const rows = Math.ceil(remaining / GROUND_TILE_SIZE)
  for (let r = 0; r < rows; r++) {
    const th = Math.min(GROUND_TILE_SIZE, remaining - r * GROUND_TILE_SIZE)
    for (let c = 0; c < cols; c++) {
      const tw = Math.min(GROUND_TILE_SIZE, width - c * GROUND_TILE_SIZE)
      ctx.drawImage(fill, x + c * GROUND_TILE_SIZE, y + GROUND_CAP_HEIGHT + r * GROUND_TILE_SIZE, tw, th)
    }
  }
}

export function drawPlatformStrip(ctx, theme, x, y, width, height, dangerRatio = 0) {
  const img = getPlatformTile(theme)
  if (!isReady(img)) return

  const cols = Math.ceil(width / PLATFORM_TILE_WIDTH)
  for (let c = 0; c < cols; c++) {
    const tw = Math.min(PLATFORM_TILE_WIDTH, width - c * PLATFORM_TILE_WIDTH)
    ctx.drawImage(img, x + c * PLATFORM_TILE_WIDTH, y, tw, height)
  }

  if (dangerRatio > 0.4) {
    ctx.fillStyle = `rgba(255, 59, 59, ${Math.min(0.55, dangerRatio * 0.6)})`
    ctx.fillRect(x, y, width, height)
  }
}

export function drawPipeSprite(ctx, pipe, theme) {
  const img = getPipeSprite(theme)
  if (!isReady(img)) return
  ctx.drawImage(img, pipe.x - PIPE_LIP_OVERHANG, pipe.y, pipe.width + PIPE_LIP_OVERHANG * 2, pipe.height)
}

export function drawCoinSprite(ctx, x, y, size) {
  const img = getCoinSprite()
  if (!isReady(img)) return
  ctx.drawImage(img, x - size / 2, y - size / 2, size, size)
}

export function drawCloudSprite(ctx, x, y, color, width = 90, height = 45) {
  const img = getCloudSprite(color)
  if (!isReady(img)) return
  ctx.drawImage(img, x, y - height / 2, width, height)
}

export function drawSpikeSprite(ctx, x, y, width, height) {
  const img = getSpikeSprite()
  if (!isReady(img)) return
  ctx.drawImage(img, x, y, width, height)
}

export function drawPetSprite(ctx, x, y, size, tier) {
  const img = getPetSprite(tier)
  if (!isReady(img)) return
  ctx.drawImage(img, x - size / 2, y - size / 2, size, size)
}
