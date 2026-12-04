export type StoryStatus =
  | 'ongoing'
  | 'completed'
  | 'hiatus'

export type StoryReaderWidth =
  | 'narrow'
  | 'standard'
  | 'wide'

export interface StoryProfile {
  subtitle: string
  authorName: string
  status: StoryStatus
  language: string
  genres: string[]
  tags: string[]
  contentRating: string | null
}

export interface StoryAssets {
  coverImageUrl: string | null
  heroImageUrl: string | null
  logoImageUrl: string | null
}

/**
 * Overrides editoriales seguros.
 *
 * Este contrato no acepta CSS arbitrario.
 * El Codex decide cómo resolver estas claves
 * y valores dentro de sus presets visuales.
 */
export const STORY_CARD_SLOTS = ["art", "logo", "title", "subtitle", "description", "metadata", "genres", "action", "ornament"] as const;
export type StoryCardSlotKey = typeof STORY_CARD_SLOTS[number];
export interface StoryCardSlot {
  key: StoryCardSlotKey; x: number; y: number; w: number; h: number;
  align: "start" | "center" | "end"; size: number; color: string | null; background: string | null;
  opacity: number; fit: "cover" | "contain"; layer: number;
}
export interface StoryCardGrid { minHeight: number; gap: number; padding: number; slots: StoryCardSlot[]; }
export function normalizeStoryCardGrid(value: unknown): StoryCardGrid {
  const v = isRecord(value) ? value : {};
  const bound = (n: unknown, min: number, max: number, fallback: number) => typeof n === "number" && Number.isFinite(n) ? Math.round(Math.min(max,Math.max(min,n))) : fallback;
  const hex = (n: unknown) => typeof n === "string" && /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(n) ? n : null;
  const starter = [{key:"art",x:1,y:1,w:12,h:5},{key:"title",x:1,y:6,w:12,h:2,size:28},{key:"description",x:1,y:8,w:12,h:3},{key:"action",x:1,y:11,w:12,h:2}];
  const slots: StoryCardSlot[] = [];
  for (const s of (Array.isArray(v.slots) ? v.slots : starter).slice(0,9)) {
    if (!isRecord(s) || !STORY_CARD_SLOTS.includes(s.key as StoryCardSlotKey) || slots.some(slot=>slot.key===s.key)) continue;
    const x=bound(s.x,1,12,1), y=bound(s.y,1,12,1);
    slots.push({key:s.key as StoryCardSlotKey,x,y,w:bound(s.w,1,13-x,13-x),h:bound(s.h,1,13-y,1),
      align:s.align==="center"||s.align==="end"?s.align:"start",size:bound(s.size,10,64,16),color:hex(s.color),background:hex(s.background),
      opacity:typeof s.opacity==="number"&&Number.isFinite(s.opacity)?Math.min(1,Math.max(0,s.opacity)):1,
      fit:s.fit==="contain"?"contain":"cover",layer:bound(s.layer,0,9,0)});
  }
  return {minHeight:bound(v.minHeight,180,720,380),gap:bound(v.gap,0,24,8),padding:bound(v.padding,0,40,16),slots};
}

export interface StoryCardDesign {
  grid?: StoryCardGrid;
  composition: "editorial" | "poster" | "split" | "minimal" | "custom";
  alignment: "start" | "center" | "end";
  image: "cover" | "hero" | "none";
  imageOpacity: number;
  radius: number;
  showDescription: boolean;
  showMetadata: boolean;
  showLogo: boolean;
  actionLabel: string;
}

export function normalizeStoryCardDesign(value: unknown): StoryCardDesign {
  const v = isRecord(value) ? value : {};
  const number = (n: unknown, fallback: number, max: number) =>
    typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : fallback;
  return {
    composition: v.composition === "poster" || v.composition === "split" || v.composition === "minimal" || v.composition === "custom" ? v.composition : "editorial",
    ...(v.composition === "custom" || v.grid !== undefined ? {grid: normalizeStoryCardGrid(v.grid)} : {}),
    alignment: v.alignment === "center" || v.alignment === "end" ? v.alignment : "start",
    image: v.image === "hero" || v.image === "none" ? v.image : "cover",
    imageOpacity: number(v.imageOpacity, 0.75, 1),
    radius: number(v.radius, 12, 40),
    showDescription: v.showDescription !== false,
    showMetadata: v.showMetadata !== false,
    showLogo: v.showLogo !== false,
    actionLabel: normalizeText(v.actionLabel).slice(0, 60) || "Abrir obra",
  };
}

export interface StoryVisuals {
  text?: string | null
  muted?: string | null
  cardDesign?: StoryCardDesign
  accent: string | null
  accentSoft: string | null
  background: string | null
  panel: string | null
  displayFontKey: string | null
  bodyFontKey: string | null
  ornamentKey: string | null
  textureKey: string | null
  readerWidth: StoryReaderWidth
}

const HEX_COLOR_PATTERN =
  /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null
  )
}

function normalizeText(
  value: unknown,
) {
  return typeof value === 'string'
    ? value.trim()
    : ''
}

function normalizeOptionalText(
  value: unknown,
) {
  const normalized =
    normalizeText(value)

  return normalized.length > 0
    ? normalized
    : null
}

export function isStoryHexColor(
  value: unknown,
): value is string {
  return (
    typeof value === 'string' &&
    HEX_COLOR_PATTERN.test(
      value.trim(),
    )
  )
}

export function isStoryPublicAssetUrl(
  value: unknown,
): value is string {
  if (typeof value !== 'string') {
    return false
  }

  try {
    const url =
      new URL(
        value.trim(),
      )

    return (
      url.protocol === 'http:' ||
      url.protocol === 'https:'
    )
  } catch {
    return false
  }
}

function normalizeOptionalHexColor(
  value: unknown,
) {
  const normalized =
    normalizeOptionalText(value)

  if (
    !normalized ||
    !isStoryHexColor(
      normalized,
    )
  ) {
    return null
  }

  return normalized
}

function normalizeOptionalPublicAssetUrl(
  value: unknown,
) {
  const normalized =
    normalizeOptionalText(value)

  if (
    !normalized ||
    !isStoryPublicAssetUrl(
      normalized,
    )
  ) {
    return null
  }

  return normalized
}

function normalizeStringList(
  value: unknown,
) {
  if (!Array.isArray(value)) {
    return []
  }

  return Array.from(
    new Set(
      value
        .filter(
          (item): item is string =>
            typeof item === 'string',
        )
        .map(
          (item) => item.trim(),
        )
        .filter(Boolean),
    ),
  )
}

function normalizeStoryStatus(
  value: unknown,
): StoryStatus {
  switch (value) {
    case 'completed':
    case 'hiatus':
    case 'ongoing':
      return value

    default:
      return 'ongoing'
  }
}

function normalizeReaderWidth(
  value: unknown,
): StoryReaderWidth {
  switch (value) {
    case 'narrow':
    case 'wide':
    case 'standard':
      return value

    default:
      return 'standard'
  }
}

export function createDefaultStoryProfile(): StoryProfile {
  return {
    subtitle: '',
    authorName: '',
    status: 'ongoing',
    language: 'es',
    genres: [],
    tags: [],
    contentRating: null,
  }
}

export function createDefaultStoryAssets(): StoryAssets {
  return {
    coverImageUrl: null,
    heroImageUrl: null,
    logoImageUrl: null,
  }
}

export function createDefaultStoryVisuals(): StoryVisuals {
  return {
    accent: null,
    accentSoft: null,
    background: null,
    panel: null,
    displayFontKey: null,
    bodyFontKey: null,
    ornamentKey: null,
    textureKey: null,
    readerWidth: 'standard',
  }
}

export function normalizeStoryProfile(
  value: unknown,
): StoryProfile {
  if (!isRecord(value)) {
    return createDefaultStoryProfile()
  }

  return {
    subtitle:
      normalizeText(
        value.subtitle,
      ),

    authorName:
      normalizeText(
        value.authorName,
      ),

    status:
      normalizeStoryStatus(
        value.status,
      ),

    language:
      normalizeText(
        value.language,
      ) || 'es',

    genres:
      normalizeStringList(
        value.genres,
      ),

    tags:
      normalizeStringList(
        value.tags,
      ),

    contentRating:
      normalizeOptionalText(
        value.contentRating,
      ),
  }
}

export function normalizeStoryAssets(
  value: unknown,
): StoryAssets {
  if (!isRecord(value)) {
    return createDefaultStoryAssets()
  }

  return {
    coverImageUrl:
      normalizeOptionalPublicAssetUrl(
        value.coverImageUrl,
      ),

    heroImageUrl:
      normalizeOptionalPublicAssetUrl(
        value.heroImageUrl,
      ),

    logoImageUrl:
      normalizeOptionalPublicAssetUrl(
        value.logoImageUrl,
      ),
  }
}

export function normalizeStoryVisuals(
  value: unknown,
): StoryVisuals {
  if (!isRecord(value)) {
    return createDefaultStoryVisuals()
  }

  return {
    accent:
      normalizeOptionalHexColor(
        value.accent,
      ),

    accentSoft:
      normalizeOptionalHexColor(
        value.accentSoft,
      ),

    background:
      normalizeOptionalHexColor(
        value.background,
      ),

    panel:
      normalizeOptionalHexColor(
        value.panel,
      ),

    displayFontKey:
      normalizeOptionalText(
        value.displayFontKey,
      ),

    bodyFontKey:
      normalizeOptionalText(
        value.bodyFontKey,
      ),

    ornamentKey:
      normalizeOptionalText(
        value.ornamentKey,
      ),

    textureKey:
      normalizeOptionalText(
        value.textureKey,
      ),

    ...(value.text !== undefined ? { text: normalizeOptionalHexColor(value.text) } : {}),
    ...(value.muted !== undefined ? { muted: normalizeOptionalHexColor(value.muted) } : {}),
    ...(value.cardDesign !== undefined ? { cardDesign: normalizeStoryCardDesign(value.cardDesign) } : {}),
    readerWidth:
      normalizeReaderWidth(
        value.readerWidth,
      ),
  }
}
