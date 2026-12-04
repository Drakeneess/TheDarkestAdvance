import {readerCssError,readerCodeError,READER_CODE_LIMIT,READER_OVERRIDE_LIMIT} from "./reader-design"
import { z } from 'zod'

const STORY_LAYOUT_MAX_LENGTH =
  100_000

const unsafeHtmlPatterns = [
  /<\s*script\b/i,
  /<\s*iframe\b/i,
  /<\s*object\b/i,
  /<\s*embed\b/i,
  /<\s*form\b/i,
  /<\s*input\b/i,
  /<\s*button\b/i,
  /<\s*textarea\b/i,
  /<\s*select\b/i,
  /<\s*link\b/i,
  /<\s*base\b/i,
  /<\s*meta\b/i,
  /<\s*style\b/i,
  /\son[a-z0-9_-]+\s*=/i,
  /javascript\s*:/i,
  /vbscript\s*:/i,
  /data\s*:\s*text\/html/i,
]

const unsafeCssPatterns = [
  /@import\b/i,
  /javascript\s*:/i,
  /vbscript\s*:/i,
  /expression\s*\(/i,
  /-moz-binding\s*:/i,
  /url\s*\(\s*['"]?\s*data\s*:\s*text\/html/i,
]

function containsUnsafeHtml(
  value: string,
) {
  return unsafeHtmlPatterns.some(
    (pattern) => pattern.test(value),
  )
}

function containsUnsafeCss(
  value: string,
) {
  return unsafeCssPatterns.some(
    (pattern) => pattern.test(value),
  )
}

const publicAssetUrlSchema =
  z.string().refine(
    (value) => {
      try {
        const url =
          new URL(value)

        return (
          url.protocol === 'http:' ||
          url.protocol === 'https:'
        )
      } catch {
        return false
      }
    },
    {
      message:
        'El asset debe usar una URL pública http/https válida.',
    },
  )

const storyProfileSchema =
  z.object({
    subtitle:
      z.string().default(''),

    authorName:
      z.string().default(''),

    status:
      z
        .enum([
          'ongoing',
          'completed',
          'hiatus',
        ])
        .default('ongoing'),

    language:
      z.string().min(1).default('es'),

    genres:
      z
        .array(z.string())
        .default([]),

    tags:
      z
        .array(z.string())
        .default([]),

    contentRating:
      z
        .string()
        .nullable()
        .default(null),
  })
  .default({
    subtitle: '',
    authorName: '',
    status: 'ongoing',
    language: 'es',
    genres: [],
    tags: [],
    contentRating: null,
  })

const storyAssetsSchema =
  z.object({
    coverImageUrl:
      publicAssetUrlSchema
        .nullable()
        .default(null),

    heroImageUrl:
      publicAssetUrlSchema
        .nullable()
        .default(null),

    logoImageUrl:
      publicAssetUrlSchema
        .nullable()
        .default(null),
  })
  .default({
    coverImageUrl: null,
    heroImageUrl: null,
    logoImageUrl: null,
  })

const cardHex = z.string().regex(/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i).nullable()
const cardSlotSchema = z.object({
  key:z.enum(['art','logo','title','subtitle','description','metadata','genres','action','ornament']),
  x:z.number().int().min(1).max(12),y:z.number().int().min(1).max(12),
  w:z.number().int().min(1).max(12),h:z.number().int().min(1).max(12),
  align:z.enum(['start','center','end']),size:z.number().int().min(10).max(64),
  color:cardHex,background:cardHex,opacity:z.number().min(0).max(1),fit:z.enum(['cover','contain']),layer:z.number().int().min(0).max(9),
}).refine(s=>s.x+s.w<=13&&s.y+s.h<=13,'Slot outside card grid')
const cardGridSchema=z.object({
  minHeight:z.number().int().min(180).max(720),gap:z.number().int().min(0).max(24),padding:z.number().int().min(0).max(40),
  slots:z.array(cardSlotSchema).max(9).refine(s=>new Set(s.map(v=>v.key)).size===s.length,'Duplicate card slot')
})
const storyCardDesignSchema = z.object({
  grid:cardGridSchema.optional(),
  composition: z.enum(['editorial', 'poster', 'split', 'minimal', 'custom']),
  alignment: z.enum(['start', 'center', 'end']),
  image: z.enum(['cover', 'hero', 'none']),
  imageOpacity: z.number().min(0).max(1),
  radius: z.number().min(0).max(40),
  showDescription: z.boolean(),
  showMetadata: z.boolean(),
  showLogo: z.boolean(),
  actionLabel: z.string().min(1).max(60),
})

const storyVisualsSchema =
  z.object({
    text: z.string().regex(/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i).nullable().optional(),
    muted: z.string().regex(/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i).nullable().optional(),
    cardDesign: storyCardDesignSchema.optional(),
    accent:
      z
        .string()
        .nullable()
        .default(null),

    accentSoft:
      z
        .string()
        .nullable()
        .default(null),

    background:
      z
        .string()
        .nullable()
        .default(null),

    panel:
      z
        .string()
        .nullable()
        .default(null),

    displayFontKey:
      z
        .string()
        .nullable()
        .default(null),

    bodyFontKey:
      z
        .string()
        .nullable()
        .default(null),

    ornamentKey:
      z
        .string()
        .nullable()
        .default(null),

    textureKey:
      z
        .string()
        .nullable()
        .default(null),

    readerWidth:
      z
        .enum([
          'narrow',
          'standard',
          'wide',
        ])
        .default('standard'),
  })
  .default({
    accent: null,
    accentSoft: null,
    background: null,
    panel: null,
    displayFontKey: null,
    bodyFontKey: null,
    ornamentKey: null,
    textureKey: null,
    readerWidth: 'standard',
  })

const readerColor=z.string().regex(/^#[0-9a-f]{6}$/i).optional()
export const readerDesignSchema=z.object({mode:z.enum(['standard','css','custom']),colors:z.object({background:readerColor,panel:readerColor,accent:readerColor,accentSoft:readerColor,text:readerColor,muted:readerColor}),font:z.enum(['inherit','serif','sans','mono']),fontSize:z.number().min(14).max(30),lineHeight:z.number().min(1.35).max(2.4),paragraphSpacing:z.number().min(.4).max(2),width:z.number().int().min(40).max(100),rail:z.enum(['left','right','top','hidden']),dropCap:z.boolean(),separator:z.enum(['inherit','none','diamond','line','ornate']),html:z.string().max(READER_CODE_LIMIT),css:z.string().max(READER_CODE_LIMIT)}).superRefine((d,ctx)=>{if(d.mode!=='standard'){const error=d.mode==='css'?readerCssError(d.css):readerCodeError(d.html,d.css);if(error)ctx.addIssue({code:'custom',message:error,path:[d.mode==='css'?'css':'html']})}})
export const readerDesignSetSchema=z.object({base:readerDesignSchema.optional(),overrides:z.record(z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/).refine(s=>!['__proto__','constructor','prototype'].includes(s)),readerDesignSchema).refine(v=>Object.keys(v).length<=READER_OVERRIDE_LIMIT)})

export const storyLayoutSchema =
  z.object({
    readerDesign:readerDesignSetSchema.optional(),
    mode:
      z
        .enum([
          'preset',
          'custom',
        ])
        .default('preset'),

    html:
      z
        .string()
        .max(STORY_LAYOUT_MAX_LENGTH)
        .default(''),

    css:
      z
        .string()
        .max(STORY_LAYOUT_MAX_LENGTH)
        .default(''),
  })
  .superRefine(
    (layout, context) => {
      if (layout.mode !== 'custom') {
        return
      }

      if (containsUnsafeHtml(layout.html)) {
        context.addIssue({
          code:
            z.ZodIssueCode.custom,
          path: ['html'],
          message:
            'El HTML personalizado contiene elementos activos o URLs no permitidas.',
        })
      }

      if (containsUnsafeCss(layout.css)) {
        context.addIssue({
          code:
            z.ZodIssueCode.custom,
          path: ['css'],
          message:
            'El CSS personalizado contiene construcciones no permitidas.',
        })
      }
    },
  )
  .default({
    mode: 'preset',
    html: '',
    css: '',
  })

export const publishableStorySchema =
  z.object({
    id: z.string().min(1),
    slug: z.string().min(1),
    title: z.string(),
    description: z.string(),
    themeKey: z.string().min(1),
    profile: storyProfileSchema,
    assets: storyAssetsSchema,
    visuals: storyVisualsSchema,
    layout: storyLayoutSchema,
  }).passthrough()

export const publishableChapterSchema =
  z.object({
    id: z.string().min(1),
    storyId: z.string().min(1),
    slug: z.string().min(1),
    title: z.string(),
    order: z.number().int(),
  }).passthrough()

export const publishableVersionSchema =
  z.object({
    id: z.string().min(1),
    chapterId: z.string().min(1),
    content: z.string(),
  }).passthrough()
