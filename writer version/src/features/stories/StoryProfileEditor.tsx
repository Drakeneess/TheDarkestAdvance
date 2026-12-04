import {ReaderDesignEditor} from "./ReaderDesignEditor"
import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import type {
  CSSProperties,
} from 'react'

import {
  createPortal,
} from 'react-dom'

import type {
  Story,
} from '../../domain/models'

import type {
  StoryReaderWidth,
  StoryCardDesign,
  StoryStatus,
} from '../../domain/story-profile'

import {
  isStoryHexColor,
  normalizeStoryCardDesign,
  normalizeStoryCardGrid,
} from '../../domain/story-profile'

import { StoryCardGridView } from './StoryCardGridView'

import {
  StoryPublicationControls,
} from '../publishing/StoryPublicationControls'

import {
  StoryAssetField,
} from './StoryAssetField'

import {
  updateStoryEditorialProfile,
  updateStoryVisualIdentity,
} from './stories.service'

interface StoryProfileEditorProps {
  story: Story
  onClose: () => void
}

type StoryEditorTab =
  | 'profile'
  | 'identity'
  | 'reader'

function listToText(
  values: string[],
) {
  return values.join(', ')
}

function textToList(
  value: string,
) {
  return Array.from(
    new Set(
      value
        .split(/[\n,]/)
        .map(
          (item) => item.trim(),
        )
        .filter(Boolean),
    ),
  )
}

function optionalText(
  value: string,
) {
  const normalized =
    value.trim()

  return normalized || null
}

function previewColor(
  value: string,
  fallback: string,
) {
  return isStoryHexColor(value)
    ? value.trim()
    : fallback
}

export function StoryProfileEditor({
  story,
  onClose,
}: StoryProfileEditorProps) {
  const [
    activeTab,
    setActiveTab,
  ] = useState<StoryEditorTab>(
    'profile',
  )

  const [title, setTitle] =
    useState(story.title)

  const [subtitle, setSubtitle] =
    useState(
      story.profile.subtitle,
    )

  const [description, setDescription] =
    useState(story.description)

  const [authorName, setAuthorName] =
    useState(
      story.profile.authorName,
    )

  const [status, setStatus] =
    useState<StoryStatus>(
      story.profile.status,
    )

  const [language, setLanguage] =
    useState(
      story.profile.language,
    )

  const [contentRating, setContentRating] =
    useState(
      story.profile.contentRating ?? '',
    )

  const [genresText, setGenresText] =
    useState(
      listToText(
        story.profile.genres,
      ),
    )

  const [tagsText, setTagsText] =
    useState(
      listToText(
        story.profile.tags,
      ),
    )

  const [
    profileSavedMessage,
    setProfileSavedMessage,
  ] = useState<string | null>(null)

  const themeKey = story.themeKey || 'codex'
  const [textColor, setTextColor] = useState(story.visuals.text ?? '')
  const [mutedColor, setMutedColor] = useState(story.visuals.muted ?? '')
  const [cardDesign, setCardDesign] = useState(() => normalizeStoryCardDesign(story.visuals.cardDesign))
  const [gridText,setGridText]=useState(()=>JSON.stringify(normalizeStoryCardGrid(story.visuals.cardDesign?.grid),null,2))
  const gridPreview=useMemo(()=>{try{const parsed=JSON.parse(gridText);if(!Array.isArray(parsed?.slots)||!parsed.slots.length)return null;const grid=normalizeStoryCardGrid(parsed);return grid.slots.length?grid:null}catch{return null}},[gridText])
  function changeCard<K extends keyof StoryCardDesign>(key: K, value: StoryCardDesign[K]) {
    setCardDesign(previous => ({ ...previous, [key]: value }))
    setIdentitySavedMessage(null)
  }

  const [
    coverImageUrl,
    setCoverImageUrl,
  ] = useState(
    story.assets.coverImageUrl ?? '',
  )

  const [
    heroImageUrl,
    setHeroImageUrl,
  ] = useState(
    story.assets.heroImageUrl ?? '',
  )

  const [
    logoImageUrl,
    setLogoImageUrl,
  ] = useState(
    story.assets.logoImageUrl ?? '',
  )

  const [accent, setAccent] =
    useState(
      story.visuals.accent ?? '',
    )

  const [accentSoft, setAccentSoft] =
    useState(
      story.visuals.accentSoft ?? '',
    )

  const [background, setBackground] =
    useState(
      story.visuals.background ?? '',
    )

  const [panel, setPanel] =
    useState(
      story.visuals.panel ?? '',
    )

  const [
    displayFontKey,
    setDisplayFontKey,
  ] = useState(
    story.visuals.displayFontKey ?? '',
  )

  const [
    bodyFontKey,
    setBodyFontKey,
  ] = useState(
    story.visuals.bodyFontKey ?? '',
  )

  const [
    ornamentKey,
    setOrnamentKey,
  ] = useState(
    story.visuals.ornamentKey ?? '',
  )

  const [
    textureKey,
    setTextureKey,
  ] = useState(
    story.visuals.textureKey ?? '',
  )

  const [
    readerWidth,
    setReaderWidth,
  ] = useState<StoryReaderWidth>(
    story.visuals.readerWidth,
  )

  const [
    identitySavedMessage,
    setIdentitySavedMessage,
  ] = useState<string | null>(null)

  const genres =
    useMemo(
      () => textToList(genresText),
      [genresText],
    )

  const tags =
    useMemo(
      () => textToList(tagsText),
      [tagsText],
    )

  const identityPreviewStyle =
    useMemo<CSSProperties>(
      () => ({
        background:
          previewColor(
            background,
            '#0b0c10',
          ),
        borderColor:
          previewColor(
            accent,
            '#7b93be',
          ),
        color:
          previewColor(
            accentSoft,
            '#c6d1e5',
          ),
      }),
      [
        background,
        accent,
        accentSoft,
      ],
    )

  const identityPanelStyle =
    useMemo<CSSProperties>(
      () => ({
        background:
          previewColor(
            panel,
            '#111217',
          ),
        borderColor:
          previewColor(
            accent,
            '#7b93be',
          ),
      }),
      [panel, accent],
    )

  useEffect(() => {
    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener(
      'keydown',
      handleKeyDown,
    )

    return () => {
      document.removeEventListener(
        'keydown',
        handleKeyDown,
      )
    }
  }, [onClose])

  function markProfileDirty() {
    setProfileSavedMessage(null)
  }

  function markIdentityDirty() {
    setIdentitySavedMessage(null)
  }

  function submitProfile() {
    updateStoryEditorialProfile(
      story,
      {
        title,
        description,
        subtitle,
        authorName,
        status,
        language,
        genres,
        tags,
        contentRating:
          contentRating.trim() || null,
      },
    )

    setProfileSavedMessage(
      'Ficha guardada localmente.',
    )
  }

  function submitIdentity() {
    if(cardDesign.composition==='custom'&&!gridPreview){setIdentitySavedMessage('Corrige la cuadrícula JSON antes de guardar.');return}
    updateStoryVisualIdentity(
      story,
      {
        themeKey,
        assets: {
          coverImageUrl:
            optionalText(
              coverImageUrl,
            ),
          heroImageUrl:
            optionalText(
              heroImageUrl,
            ),
          logoImageUrl:
            optionalText(
              logoImageUrl,
            ),
        },
        visuals: {
          text: optionalText(textColor),
          muted: optionalText(mutedColor),
          cardDesign: normalizeStoryCardDesign({...cardDesign,...(gridPreview?{grid:gridPreview}:{})}),
          accent:
            optionalText(accent),
          accentSoft:
            optionalText(
              accentSoft,
            ),
          background:
            optionalText(
              background,
            ),
          panel:
            optionalText(panel),
          displayFontKey:
            optionalText(
              displayFontKey,
            ),
          bodyFontKey:
            optionalText(
              bodyFontKey,
            ),
          ornamentKey:
            optionalText(
              ornamentKey,
            ),
          textureKey:
            optionalText(
              textureKey,
            ),
          readerWidth,
        },
      },
    )

    setIdentitySavedMessage(
      'Identidad guardada localmente.',
    )
  }

  return createPortal(
    <div
      className="story-profile-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose()
        }
      }}
    >
      <section
        className="story-profile-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-profile-title"
      >
        <header className="story-profile-header">
          <div>
            <span>
              Historia
            </span>

            <h2 id="story-profile-title">
              {story.title}
            </h2>
          </div>

          <button
            type="button"
            className="story-profile-close"
            aria-label="Cerrar ficha"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div
          className="story-profile-tabs"
          role="tablist"
          aria-label="Editor de historia"
        >
          <button
            type="button"
            role="tab"
            aria-selected={
              activeTab === 'profile'
            }
            className={
              activeTab === 'profile'
                ? 'active'
                : ''
            }
            onClick={() => {
              setActiveTab('profile')
            }}
          >
            Ficha
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={
              activeTab === 'identity'
            }
            className={
              activeTab === 'identity'
                ? 'active'
                : ''
            }
            onClick={() => {
              setActiveTab('identity')
            }}
          >
            Identidad
          </button>
          <button type="button" role="tab" aria-selected={activeTab==='reader'} className={activeTab==='reader'?'active':''} onClick={()=>setActiveTab('reader')}>Reader Design</button>
        </div>

        {activeTab === 'reader' ? <ReaderDesignEditor story={story}/> : activeTab === 'profile' ? (
          <div className="story-profile-content">
            <form
              className="story-profile-form"
              onSubmit={(event) => {
                event.preventDefault()
                submitProfile()
              }}
            >
              <section className="story-profile-section">
                <div className="story-profile-section-heading">
                  <span>01</span>
                  <h3>Información</h3>
                </div>

                <label>
                  <span>Título</span>
                  <input
                    required
                    value={title}
                    onChange={(event) => {
                      setTitle(
                        event.target.value,
                      )
                      markProfileDirty()
                    }}
                  />
                </label>

                <label>
                  <span>Subtítulo</span>
                  <input
                    value={subtitle}
                    placeholder="Opcional"
                    onChange={(event) => {
                      setSubtitle(
                        event.target.value,
                      )
                      markProfileDirty()
                    }}
                  />
                </label>

                <label>
                  <span>Autor visible</span>
                  <input
                    value={authorName}
                    placeholder="Opcional"
                    onChange={(event) => {
                      setAuthorName(
                        event.target.value,
                      )
                      markProfileDirty()
                    }}
                  />
                </label>
              </section>

              <section className="story-profile-section">
                <div className="story-profile-section-heading">
                  <span>02</span>
                  <h3>Sinopsis</h3>
                </div>

                <label>
                  <span>Descripción pública</span>
                  <textarea
                    rows={7}
                    value={description}
                    placeholder="Describe la obra sin convertir esto en la contraportada de una edición escolar."
                    onChange={(event) => {
                      setDescription(
                        event.target.value,
                      )
                      markProfileDirty()
                    }}
                  />
                </label>
              </section>

              <section className="story-profile-section story-profile-grid-section">
                <div className="story-profile-section-heading">
                  <span>03</span>
                  <h3>Clasificación</h3>
                </div>

                <div className="story-profile-fields-grid">
                  <label>
                    <span>Estado</span>
                    <select
                      value={status}
                      onChange={(event) => {
                        setStatus(
                          event.target.value as StoryStatus,
                        )
                        markProfileDirty()
                      }}
                    >
                      <option value="ongoing">
                        En publicación
                      </option>
                      <option value="completed">
                        Completada
                      </option>
                      <option value="hiatus">
                        En pausa
                      </option>
                    </select>
                  </label>

                  <label>
                    <span>Idioma</span>
                    <input
                      value={language}
                      placeholder="es"
                      onChange={(event) => {
                        setLanguage(
                          event.target.value,
                        )
                        markProfileDirty()
                      }}
                    />
                  </label>

                  <label>
                    <span>Clasificación</span>
                    <input
                      value={contentRating}
                      placeholder="Ej. 16+"
                      onChange={(event) => {
                        setContentRating(
                          event.target.value,
                        )
                        markProfileDirty()
                      }}
                    />
                  </label>
                </div>
              </section>

              <section className="story-profile-section">
                <div className="story-profile-section-heading">
                  <span>04</span>
                  <h3>Taxonomía</h3>
                </div>

                <label>
                  <span>Géneros</span>
                  <input
                    value={genresText}
                    placeholder="Fantasía urbana, psicológico"
                    onChange={(event) => {
                      setGenresText(
                        event.target.value,
                      )
                      markProfileDirty()
                    }}
                  />
                  <small>
                    Separados por comas.
                  </small>
                </label>

                <label>
                  <span>Etiquetas</span>
                  <input
                    value={tagsText}
                    placeholder="TCC, magia, Filadelfia"
                    onChange={(event) => {
                      setTagsText(
                        event.target.value,
                      )
                      markProfileDirty()
                    }}
                  />
                  <small>
                    Separadas por comas.
                  </small>
                </label>

                {(genres.length > 0 ||
                  tags.length > 0) && (
                    <div className="story-profile-chip-preview">
                      {genres.map(
                        (genre) => (
                          <span
                            key={`genre:${genre}`}
                            className="genre"
                          >
                            {genre}
                          </span>
                        ),
                      )}

                      {tags.map(
                        (tag) => (
                          <span
                            key={`tag:${tag}`}
                          >
                            {tag}
                          </span>
                        ),
                      )}
                    </div>
                )}
              </section>

              <footer className="story-profile-form-footer">
                <div>
                  {profileSavedMessage ??
                    'Los cambios se guardan en Writer. Publicarlos es una acción separada.'}
                </div>

                <button
                  type="submit"
                  className="story-profile-save"
                >
                  Guardar ficha
                </button>
              </footer>
            </form>

            <aside className="story-profile-publication-column">
              <div className="story-profile-section-heading">
                <span>05</span>
                <h3>Publicación</h3>
              </div>

              <p>
                Publica la metadata actual de la obra sin crear ni modificar versiones de capítulos.
              </p>

              <StoryPublicationControls
                story={story}
              />
            </aside>
          </div>
        ) : (
          <div className="story-profile-content story-identity-content">
            <form
              className="story-profile-form"
              onSubmit={(event) => {
                event.preventDefault()
                submitIdentity()
              }}
            >
              <section className="story-profile-section">
                <div className="story-profile-section-heading">
                  <span>01</span>
                  <h3>Base visual</h3>
                </div>

                <div className="story-profile-fields-grid story-identity-base-grid">
                  <p>Identidad definida por Writer. Los temas históricos ya no controlan el diseño del Codex.</p>

                  <label>
                    <span>Ancho de lectura</span>
                    <select
                      value={readerWidth}
                      onChange={(event) => {
                        setReaderWidth(
                          event.target.value as StoryReaderWidth,
                        )
                        markIdentityDirty()
                      }}
                    >
                      <option value="narrow">
                        Estrecho
                      </option>
                      <option value="standard">
                        Estándar
                      </option>
                      <option value="wide">
                        Amplio
                      </option>
                    </select>
                  </label>
                </div>
              </section>

              <section className="story-profile-section">
                <div className="story-profile-section-heading"><span>02</span><h3>Selector de historia</h3></div>
                <div className="story-profile-fields-grid">
                  <label><span>Composición</span><select value={cardDesign.composition} onChange={e => changeCard('composition', e.target.value as StoryCardDesign['composition'])}>
                    <option value="editorial">Editorial</option><option value="poster">Póster</option><option value="split">Dividida</option><option value="minimal">Tipográfica</option><option value="custom">Cuadrícula libre (avanzado)</option>
                  </select></label>
                  <label><span>Alineación</span><select value={cardDesign.alignment} onChange={e => changeCard('alignment', e.target.value as StoryCardDesign['alignment'])}>
                    <option value="start">Izquierda</option><option value="center">Centro</option><option value="end">Derecha</option>
                  </select></label>
                  <label><span>Imagen</span><select value={cardDesign.image} onChange={e => changeCard('image', e.target.value as StoryCardDesign['image'])}>
                    <option value="cover">Portada</option><option value="hero">Hero</option><option value="none">Sin imagen</option>
                  </select></label>
                  <label><span>Opacidad {Math.round(cardDesign.imageOpacity * 100)}%</span><input type="range" min="0" max="1" step=".05" value={cardDesign.imageOpacity} onChange={e => changeCard('imageOpacity', Number(e.target.value))}/></label>
                  <label><span>Radio {cardDesign.radius}px</span><input type="range" min="0" max="40" value={cardDesign.radius} onChange={e => changeCard('radius', Number(e.target.value))}/></label>
                  <label><span>Acción</span><input maxLength={60} value={cardDesign.actionLabel} onChange={e => changeCard('actionLabel', e.target.value)}/></label>
                  <label><span>Texto principal</span><input value={textColor} placeholder="#F1E9E0" onChange={e => {setTextColor(e.target.value);markIdentityDirty()}}/></label>
                  <label><span>Texto secundario</span><input value={mutedColor} placeholder="#A99CA3" onChange={e => {setMutedColor(e.target.value);markIdentityDirty()}}/></label>
                  <label><input type="checkbox" checked={cardDesign.showDescription} onChange={e => changeCard('showDescription', e.target.checked)}/> Mostrar sinopsis</label>
                  <label><input type="checkbox" checked={cardDesign.showMetadata} onChange={e => changeCard('showMetadata', e.target.checked)}/> Mostrar metadatos</label>
                  <label><input type="checkbox" checked={cardDesign.showLogo} onChange={e => changeCard('showLogo', e.target.checked)}/> Mostrar logo</label>
                </div>
                {cardDesign.composition==='custom'?<>
                  <label><span>Composición JSON — cuadrícula de 12 × 12</span><textarea rows={18} spellCheck={false} value={gridText} onChange={e=>{setGridText(e.target.value);markIdentityDirty()}} style={{fontFamily:'monospace'}}/><small>Slots: art, logo, title, subtitle, description, metadata, genres, action, ornament. Define x, y, w, h (1–12), align, size (10–64), color, background, opacity, fit y layer (0–9). Los slots omitidos no se muestran.</small></label>
                  <button type="button" onClick={()=>{setGridText(JSON.stringify(normalizeStoryCardGrid(null),null,2));markIdentityDirty()}}>Restablecer cuadrícula inicial</button>
                  {!gridPreview?<p role="alert">JSON inválido o sin elementos reconocidos.</p>:<div style={{'--story-text':previewColor(textColor,'#f1f1f1'),'--story-muted':previewColor(mutedColor,'#b5b5bd'),'--story-display-font':displayFontKey==='mono'?'monospace':displayFontKey==='sans'?'system-ui':'Georgia, serif','--story-body-font':bodyFontKey==='mono'?'monospace':bodyFontKey==='serif'?'Georgia, serif':'system-ui',background:previewColor(panel,'#191a20'),borderRadius:cardDesign.radius,overflow:'hidden',border:'1px solid '+previewColor(accent,'#a4a6b2')} as CSSProperties}>
                    <StoryCardGridView grid={gridPreview} imageOpacity={cardDesign.imageOpacity} values={{art:cardDesign.image==='none'?undefined:cardDesign.image==='hero'?heroImageUrl:coverImageUrl,logo:cardDesign.showLogo?logoImageUrl:undefined,title,subtitle,description:cardDesign.showDescription?description:undefined,metadata:cardDesign.showMetadata?[status,authorName].filter(Boolean).join(' · '):undefined,genres:cardDesign.showMetadata?genres.join(' · '):undefined,action:cardDesign.actionLabel+' →',ornament:ornamentKey==='none'?'':ornamentKey==='star'?'✦':ornamentKey==='diamond'?'◆':'§'}}/>
                  </div>}
                </>:<div style={{position:'relative', overflow:'hidden', isolation:'isolate', padding:'1.25rem', minHeight:180, borderRadius:cardDesign.radius, background:previewColor(panel,'#15151b'), color:previewColor(textColor,'#f1e9e0'), textAlign:cardDesign.alignment, border:'1px solid '+previewColor(accent,'#8a2a45'), display:cardDesign.composition==='split'?'grid':'block', gridTemplateColumns:'1fr 1fr', gap:12}}>
                  {cardDesign.image !== 'none' && (cardDesign.image==='hero'?heroImageUrl:coverImageUrl) && <img alt="" src={cardDesign.image==='hero'?heroImageUrl:coverImageUrl} style={{width:'100%',height:cardDesign.composition==='poster'?130:100,objectFit:'cover',opacity:cardDesign.imageOpacity,borderRadius:cardDesign.radius}}/>}
                  <div>{cardDesign.showLogo && logoImageUrl && <img alt="" src={logoImageUrl} style={{maxWidth:100,maxHeight:35}}/>}<h3>{title}</h3>{cardDesign.showDescription && <p>{description}</p>}{cardDesign.showMetadata && <small>{authorName} · {status}</small>}<p>{cardDesign.actionLabel || 'Abrir obra'} →</p></div>
                </div>}
              </section>

              <section className="story-profile-section">
                <div className="story-profile-section-heading">
                  <span>02</span>
                  <h3>Recursos</h3>
                </div>

                <StoryAssetField
                  storyId={story.id}
                  kind="cover"
                  label="Portada"
                  value={coverImageUrl}
                  onChange={(value) => {
                    setCoverImageUrl(value)
                    markIdentityDirty()
                  }}
                />

                <StoryAssetField
                  storyId={story.id}
                  kind="hero"
                  label="Hero / banner"
                  value={heroImageUrl}
                  onChange={(value) => {
                    setHeroImageUrl(value)
                    markIdentityDirty()
                  }}
                />

                <StoryAssetField
                  storyId={story.id}
                  kind="logo"
                  label="Logo / emblema"
                  value={logoImageUrl}
                  onChange={(value) => {
                    setLogoImageUrl(value)
                    markIdentityDirty()
                  }}
                />

                <small>
                  Subir genera una URL pública versionada nueva. La referencia solo entra en la historia al guardar la identidad; el asset anterior se conserva para no romper publicaciones ya servidas.
                </small>
              </section>

              <section className="story-profile-section">
                <div className="story-profile-section-heading">
                  <span>03</span>
                  <h3>Paleta</h3>
                </div>

                <div className="story-identity-color-grid">
                  <label>
                    <span>Acento</span>
                    <div className="story-identity-color-input">
                      <input
                        value={accent}
                        placeholder="Valor neutro si está vacío"
                        onChange={(event) => {
                          setAccent(
                            event.target.value,
                          )
                          markIdentityDirty()
                        }}
                      />
                      <i
                        aria-hidden="true"
                        style={{
                          background:
                            isStoryHexColor(accent)
                              ? accent.trim()
                              : 'transparent',
                        }}
                      />
                    </div>
                  </label>

                  <label>
                    <span>Acento suave</span>
                    <div className="story-identity-color-input">
                      <input
                        value={accentSoft}
                        placeholder="Valor neutro si está vacío"
                        onChange={(event) => {
                          setAccentSoft(
                            event.target.value,
                          )
                          markIdentityDirty()
                        }}
                      />
                      <i
                        aria-hidden="true"
                        style={{
                          background:
                            isStoryHexColor(accentSoft)
                              ? accentSoft.trim()
                              : 'transparent',
                        }}
                      />
                    </div>
                  </label>

                  <label>
                    <span>Fondo</span>
                    <div className="story-identity-color-input">
                      <input
                        value={background}
                        placeholder="Valor neutro si está vacío"
                        onChange={(event) => {
                          setBackground(
                            event.target.value,
                          )
                          markIdentityDirty()
                        }}
                      />
                      <i
                        aria-hidden="true"
                        style={{
                          background:
                            isStoryHexColor(background)
                              ? background.trim()
                              : 'transparent',
                        }}
                      />
                    </div>
                  </label>

                  <label>
                    <span>Panel</span>
                    <div className="story-identity-color-input">
                      <input
                        value={panel}
                        placeholder="Valor neutro si está vacío"
                        onChange={(event) => {
                          setPanel(
                            event.target.value,
                          )
                          markIdentityDirty()
                        }}
                      />
                      <i
                        aria-hidden="true"
                        style={{
                          background:
                            isStoryHexColor(panel)
                              ? panel.trim()
                              : 'transparent',
                        }}
                      />
                    </div>
                  </label>
                </div>

                <small>
                  Solo se guardan colores hex válidos (#RGB, #RGBA, #RRGGBB o #RRGGBBAA). Vacío o inválido hereda del tema.
                </small>
              </section>

              <section className="story-profile-section">
                <div className="story-profile-section-heading">
                  <span>04</span>
                  <h3>Presets</h3>
                </div>

                <div className="story-profile-fields-grid story-identity-preset-grid">
                  <label>
                    <span>Fuente de títulos</span>
                    <input
                      value={displayFontKey}
                      placeholder="serif / sans / mono"
                      onChange={(event) => {
                        setDisplayFontKey(
                          event.target.value,
                        )
                        markIdentityDirty()
                      }}
                    />
                  </label>

                  <label>
                    <span>Fuente de lectura</span>
                    <input
                      value={bodyFontKey}
                      placeholder="serif / sans / mono"
                      onChange={(event) => {
                        setBodyFontKey(
                          event.target.value,
                        )
                        markIdentityDirty()
                      }}
                    />
                  </label>

                  <label>
                    <span>Ornamento</span>
                    <input
                      value={ornamentKey}
                      placeholder="section / diamond / star / none"
                      onChange={(event) => {
                        setOrnamentKey(
                          event.target.value,
                        )
                        markIdentityDirty()
                      }}
                    />
                  </label>

                  <label>
                    <span>Textura</span>
                    <input
                      value={textureKey}
                      placeholder="none / grain / paper / scanlines"
                      onChange={(event) => {
                        setTextureKey(
                          event.target.value,
                        )
                        markIdentityDirty()
                      }}
                    />
                  </label>
                </div>

                <small>
                  Son claves registradas, no nombres de clases. Una clave desconocida cae al valor del tema en el Codex.
                </small>
              </section>

              <footer className="story-profile-form-footer">
                <div>
                  {identitySavedMessage ??
                    'La identidad se sincroniza como parte de Story y se publica con la metadata de la obra.'}
                </div>

                <button
                  type="submit"
                  className="story-profile-save"
                >
                  Guardar identidad
                </button>
              </footer>
            </form>

            <aside className="story-profile-preview-column">
              <div className="story-profile-section-heading">
                <span>05</span>
                <h3>Vista previa</h3>
              </div>

              <p>
                Aproximación local. El render final depende de los presets registrados por el Codex.
              </p>

              <div
                className="story-identity-preview"
                style={identityPreviewStyle}
              >
                {heroImageUrl.trim() && (
                  <img
                    className="story-identity-preview-hero"
                    src={heroImageUrl.trim()}
                    alt=""
                  />
                )}

                <div
                  className="story-identity-preview-panel"
                  style={identityPanelStyle}
                >
                  {logoImageUrl.trim() && (
                    <img
                      className="story-identity-preview-logo"
                      src={logoImageUrl.trim()}
                      alt=""
                    />
                  )}

                  {coverImageUrl.trim() && (
                    <img
                      className="story-identity-preview-cover"
                      src={coverImageUrl.trim()}
                      alt=""
                    />
                  )}

                  <div className="story-identity-preview-copy">
                    <small>
                      {'Identidad publicada'}
                    </small>

                    <strong>
                      {title.trim() ||
                        story.title}
                    </strong>

                    <span>
                      {subtitle.trim() ||
                        'Sin subtítulo'}
                    </span>
                  </div>
                </div>
              </div>

              <dl className="story-identity-preview-metadata">
                <div>
                  <dt>Lectura</dt>
                  <dd>{readerWidth}</dd>
                </div>
                <div>
                  <dt>Títulos</dt>
                  <dd>
                    {displayFontKey.trim() ||
                      'tema'}
                  </dd>
                </div>
                <div>
                  <dt>Cuerpo</dt>
                  <dd>
                    {bodyFontKey.trim() ||
                      'tema'}
                  </dd>
                </div>
                <div>
                  <dt>Ornamento</dt>
                  <dd>
                    {ornamentKey.trim() ||
                      'tema'}
                  </dd>
                </div>
                <div>
                  <dt>Textura</dt>
                  <dd>
                    {textureKey.trim() ||
                      'tema'}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        )}
      </section>
    </div>,
    document.body,
  )
}
