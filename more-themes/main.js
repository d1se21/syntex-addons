// More Themes: palettes for the dark and the light look of Syntex.
// Every palette is a set of the CSS variables of Syntex (styles.css of this add-on), switched on by a class on <html>:
// mt-dark-<id> works while Syntex is dark, mt-light-<id> while it is light, so "as the system" picks between the two.
// "Your colours": four colours chosen by the user (background, panels, text, accent); the other variables are mixed
// from them and written into a <style> of this add-on. Saved themes: such four colours kept under a name.
// The settings show every theme as a card (a little picture of its colours); the colours are picked in a box of the
// add-on's own (the one of the system looked foreign in Syntex).

const DARK = [
  { id: 'default', label: 'Syntex' },
  { id: 'nord', label: 'Nord' },
  { id: 'dracula', label: 'Dracula' },
  { id: 'gruvbox', label: 'Gruvbox' },
  { id: 'solarized', label: 'Solarized' },
  { id: 'catppuccin', label: 'Catppuccin Mocha' },
  { id: 'contrast', label: { ru: 'Высокий контраст', en: 'High contrast' } },
  { id: 'custom', label: { ru: 'Свои цвета', en: 'Your colours' } }
]

const LIGHT = [
  { id: 'default', label: 'Syntex' },
  { id: 'gruvbox', label: 'Gruvbox' },
  { id: 'solarized', label: 'Solarized' },
  { id: 'catppuccin', label: 'Catppuccin Latte' },
  { id: 'sepia', label: { ru: 'Сепия', en: 'Sepia' } },
  { id: 'contrast', label: { ru: 'Высокий контраст', en: 'High contrast' } },
  { id: 'custom', label: { ru: 'Свои цвета', en: 'Your colours' } }
]

// the dark look of Syntex itself is the one the add-on starts with; Nord and the others are a choice
// Colours come from the installed palette. Keep theme-specific rules separate
// from its variables so syntax highlighting and UI colours stay intact.
const treatments = {
  nord: {leading:'1.6',weight:'600',scale:'90%',dividerStyle:'fade',radius:'8px'},
  dracula: {weight:'700',scale:'100%',spacing:'0.5em',radius:'8px',dividerStyle:'fade'},
  gruvbox: {headingFont:'Georgia',leading:'1.6',weight:'700',radius:'4px',rows:'on'},
  solarized: {scale:'90%',weight:'600',leading:'1.6',spacing:'0.5em',rows:'on',radius:'4px'},
  catppuccin: {weight:'700',scale:'90%',leading:'1.6',radius:'12px',dividerStyle:'fade',rows:'on'},
  sepia: {font:'Georgia',headingFont:'Georgia',weight:'500',leading:'1.8',spacing:'0.8em',radius:'4px',dividerStyle:'dotted'},
  contrast: {weight:'800',leading:'1.6',underline:'solid',dividerStyle:'solid',radius:'4px'}
}
function styled(kind,id) {
  const base=readTheme(kind,id) ?? START[kind]
  if(!treatments[id])return base
  const {bg,text,accent}=base
  if(id==='contrast')return {...base,...treatments[id],rule:text,h1:text,h2:text}
  const ink=mix(accent,text,id==='solarized'?0.48:0.24)
  return {...base,...treatments[id],h1:ink,h2:mix(ink,text,0.48),link:ink,
    rule:mix(bg,accent,0.46),table:mix(bg,accent,0.125),stripe:mix(bg,text,0.034)}
}
const DEFAULTS = { dark: 'default', light: 'default' }

// the four colours a palette of one's own is made of, and where they start: the colours of Syntex
const KEYS = [
  { id: 'bg', label: { ru: 'Фон', en: 'Background' } },
  { id: 'panel', label: { ru: 'Панели', en: 'Panels' } },
  { id: 'text', label: { ru: 'Интерфейс', en: 'Interface' } },
  { id: 'accent', label: { ru: 'Акцент', en: 'Accent' } },
  { id: 'divider', label: { ru: 'Разделители', en: 'Dividers' } },
  { id: 'logo', label: { ru: 'Логотип', en: 'Logo' } },
  { id: 'word', label: { ru: 'Название', en: 'App name' } },
  ...[1,2,3,4,5,6].map(n=>({id:'h'+n,label:{ru:'Заголовок '+n,en:'Heading '+n}})),
  { id:'rule',label:{ru:'Линии',en:'Rules'} },
  { id:'table',label:{ru:'Шапка таблицы',en:'Table header'} },
  { id:'stripe',label:{ru:'Чётные строки',en:'Even rows'} },
  { id:'link',label:{ru:'Ссылки',en:'Links'} },
  { id:'highlight',label:{ru:'Маркер',en:'Highlight'} },
  { id: 'editor', label: { ru: 'Текст заметок', en: 'Note text' } }
]
const START = {
  dark: { bg: '#191c21', panel: '#1e2127', text: '#ffffff', accent: '#ffffff' },
  light: { bg: '#ffffff', panel: '#f3f4f6', text: '#15181d', accent: '#15181d' }
}
// the variables of Syntex the four colours stand for (for the pictures of the cards)
const VARS = { bg: '--bg-app', panel: '--bg-panel', text: '--text', accent: '--accent' }

const rgb = (c) => {
  const h = /^#?([0-9a-f]{6})$/i.exec(c)?.[1] ?? '000000'
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const hex = (c) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')
/** a with a share t of b in it */
const mix = (a, b, t) => {
  const B = rgb(b)
  return hex(rgb(a).map((v, i) => v + (B[i] - v) * t))
}
const alpha = (c, a) => `rgba(${rgb(c).join(', ')}, ${a})`

/** #rrggbb from hue (0–360), saturation and value (0–1), and back. */
const fromHsv = (h, s, v) => {
  const f = (n) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return hex([f(5) * 255, f(3) * 255, f(1) * 255])
}
const toHsv = (c) => {
  const [r, g, b] = rgb(c).map((x) => x / 255)
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max }
}

/** All the variables of Syntex from the four colours (the colours of code and of errors stay those of Syntex). */
function palette(kind, c) {
  const { bg, panel, text, accent } = c
  const dark = kind === 'dark'
  return {
    '--bg-app': bg,
    '--bg-panel': panel,
    '--bg-hover': mix(panel, text, dark ? 0.12 : 0.08),
    '--bg-field': bg,
    '--border': mix(bg, text, dark ? 0.1 : 0.12),
    '--border-2': mix(bg, text, dark ? 0.15 : 0.18),
    '--outline': mix(bg, text, 0.32),
    '--text': text,
    '--text-2': mix(text, bg, 0.14),
    '--text-3': mix(text, bg, 0.27),
    '--text-muted': mix(text, bg, 0.42),
    '--accent': accent,
    '--accent-hover': mix(accent, text, 0.18),
    '--code-bg': mix(bg, text, dark ? 0.06 : 0.05),
    '--float-bg': dark ? mix(panel, text, 0.06) : bg,
    '--drag-bg': dark ? mix(panel, text, 0.07) : bg,
    '--drag-border': mix(bg, text, 0.2),
    '--logo-hi': c.logo ?? text,
    '--mt-name': c.word ?? text,
    '--mt-divider': c.divider ?? 'transparent',
    '--mt-editor': c.editor ?? mix(text, bg, 0.14),
    '--logo-lo': mix(c.logo ?? text, bg, 0.4),
    '--toggle-off': mix(bg, text, dark ? 0.18 : 0.2),
    '--ov': dark ? '255 255 255' : '0 0 0',
    '--selection': alpha(accent, dark ? 0.26 : 0.22),
    '--selection-blur': alpha(accent, dark ? 0.13 : 0.11),
    '--backdrop': alpha(mix(bg, '#000000', 0.4), dark ? 0.72 : 0.38)
  }
}

/** The four colours of a theme of the add-on, read from its rule in styles.css (null when it is not there). */
function readTheme(kind, id) {
  for (const sheet of document.styleSheets) {
    let rules
    try {
      rules = sheet.cssRules
    } catch {
      continue
    }
    for (const r of rules) {
      if (!r.selectorText?.includes(`.mt-${kind}-${id}[`)) continue
      const out = {}
      for (const [k, v] of Object.entries(VARS)) out[k] = r.style.getPropertyValue(v).trim() || START[kind][k]
      return out
    }
  }
  return null
}

const el = (tag, cls, props = {}) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, props)

// the <style> with the palettes of one's own, taken away when the add-on is switched off
let customStyle = null

export default {
  onload(api) {
    const ru = () => api.language() === 'ru'
    const say = (t) => (typeof t === 'string' ? t : ru() ? t.ru : t.en)
    const settings = () => ({ ...DEFAULTS, ...api.data.get({}) })
    const colours = (kind) => ({ ...START[kind], ...(settings().custom?.[kind] ?? {}) })
    // Derived defaults remain linked to the base palette until explicitly changed.
    const wellColour = (kind, key) => {
      const c = cardColours(kind,settings()[kind])
      if (c[key]) return c[key]
      if (key === 'divider') return mix(c.bg, c.text, kind === 'dark' ? 0.1 : 0.12)
      return key === 'editor' ? mix(c.text, c.bg, 0.14) : c.text
    }
    // the themes the user saved under a name: { dark: [{ id, name, colours }], light: [...] }; chosen, they are
    // "p-<id>"
    const presets = (kind) => (Array.isArray(settings().presets?.[kind]) ? settings().presets[kind] : [])

    // the palettes of one's own and the saved ones: rules under their classes
    customStyle?.remove()
    const style = (customStyle = document.createElement('style'))
    style.id = 'mt-custom'
    document.head.append(style)
    // All CSS inputs are limited to colour values and predefined choices.
    const fields = [
      ['font','Шрифт заметки','Note font',['Syntex','Segoe UI','Georgia','Consolas','Arial']],
      ['headingFont','Шрифт заголовков','Heading font',['Syntex','Georgia','Segoe UI','Arial','Consolas']],
      ['weight','Насыщенность заголовков','Heading weight',['500','600','700','800']],
      ['scale','Масштаб заголовков','Heading scale',['80%','90%','100%','110%','120%']],
      ['leading','Межстрочный интервал','Line height',['1.4','1.5','1.6','1.7','1.8','2']],
      ['spacing','Отступ перед заголовком','Heading spacing',['0.25em','0.5em','0.8em','1.2em']],
      ['underline','Линия под заголовком','Heading underline',['off','solid','fade']],
      ['dividerStyle','Разделитель','Horizontal rule',['solid','fade','dashed','dotted']],
      ['rows','Чередование строк','Striped tables',['off','on']],
      ['radius','Радиус выносок','Callout radius',['0px','4px','8px','12px','16px']],
      ['tree','Высота строки в дереве','File row height',['24px','28px','32px','36px']]
    ]
    const titleOf = v => ({off:ru()?'Нет':'Off',on:ru()?'Да':'On',solid:ru()?'Сплошная':'Solid',fade:ru()?'Градиент':'Gradient',dashed:ru()?'Штрихи':'Dashed',dotted:ru()?'Точки':'Dotted'})[v]??v
    const detailRules = (root,c) => {
      let css=''
      const put=(selector,body)=>{if(body)css+=root+' '+selector+'{'+body+'}\n'}
      const valid=(k)=>fields.find(f=>f[0]===k)?.[3].includes(c[k])?c[k]:null
      const hex=k=>/^#[0-9a-f]{6}$/i.test(c[k])?c[k]:null
      if(valid('font')&&c.font!=='Syntex')put('.cm-editor .cm-scroller','font-family:"'+c.font+'",sans-serif')
      if(valid('leading'))put('.cm-editor .cm-scroller','line-height:'+c.leading)
      if(valid('headingFont')&&c.headingFont!=='Syntex')put('.cm-editor .cm-h','font-family:"'+c.headingFont+'",sans-serif')
      if(valid('weight'))put('.cm-editor .cm-h','font-weight:'+c.weight)
      if(valid('spacing'))put('.cm-editor .cm-h','padding-top:'+c.spacing)
      for (const [i,em] of [2.4,1.6,1.3,1.15,1,1].entries()){
        const sel='.cm-editor .cm-h'+(i+1)
        if(hex('h'+(i+1)))put(sel,'color:'+hex('h'+(i+1)))
        if(valid('scale'))put(sel,'font-size:'+em*parseInt(c.scale)/100+'em')
      }
      if(valid('underline')&&c.underline!=='off')put('.cm-editor .cm-h','background-image:linear-gradient(to right,currentColor,'+(c.underline==='fade'?'transparent':'currentColor')+');background-size:100% 1px;background-repeat:no-repeat;background-position:left bottom;padding-bottom:0.12em')
      if(hex('rule'))put('.cm-editor .cm-hr','border-color:'+hex('rule'))
      if(valid('dividerStyle'))put('.cm-editor .cm-hr',c.dividerStyle==='fade'?'border-image:linear-gradient(to right,transparent,'+(hex('rule')||'var(--text-3)')+',transparent) 1':'border-bottom-style:'+c.dividerStyle)
      if(hex('link'))put('.cm-editor :is(.cm-link,.cm-wikilink,.cm-h-a)','color:'+hex('link'))
      if(hex('highlight'))put('.cm-editor .cm-highlight','background:'+hex('highlight')+'66')
      if(hex('table'))put('.cm-editor .cm-table th','background-color:'+hex('table'))
      if(c.rows==='on')put('.cm-editor .cm-table tbody tr:nth-child(even) td','background-color:'+(hex('stripe')||'var(--bg-panel)'))
      if(valid('radius')){
        put('.cm-editor .cm-callout-first','border-top-left-radius:'+c.radius+';border-top-right-radius:'+c.radius)
        put('.cm-editor .cm-callout-last','border-bottom-left-radius:'+c.radius+';border-bottom-right-radius:'+c.radius)
      }
      if(valid('tree'))put('.tree-inner .tree-row','min-height:'+c.tree+';height:'+c.tree)
      return css
    }
    const rule = (kind, cls, c) => {
      if(!/^[a-z0-9-]+$/i.test(cls))return ''
      const colors=Object.fromEntries(KEYS.filter(k=>/^#[a-f0-9]{6}$/i.test(c[k.id])).map(k=>[k.id,c[k.id]]))
      const vars = palette(kind, { ...START[kind], ...colors })
      const root=':root.mt-'+kind+'-'+cls+'[data-theme="'+kind+'"]'
      return `:root.mt-${kind}-${cls}[data-theme='${kind}'] {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}` + detailRules(root,c)
    }
    const writeCustom = (live = {}) => {
      style.textContent = ['dark', 'light']
        .flatMap((kind) => [rule(kind, 'custom', { ...colours(kind), ...(live[kind] ?? {}) }), 
          ...(kind==='dark'?DARK:LIGHT).filter(t=>treatments[t.id]).map(t=>
            detailRules(':root.mt-'+kind+'-'+t.id+'[data-theme="'+kind+'"]',styled(kind,t.id))), ...presets(kind).map((p) => rule(kind, 'p-' + p.id, p.colours))])
        .join('\n')
    }
    writeCustom()

    // the classes that are on now, so that a change takes the old one off
    const on = { dark: null, light: null }
    const apply = () => {
      const s = settings()
      for (const kind of ['dark', 'light']) {
        const list = [...(kind === 'dark' ? DARK : LIGHT), ...presets(kind).map((p) => ({ id: 'p-' + p.id }))]
        const id = list.some((t) => t.id === s[kind]) ? s[kind] : 'default'
        const cls = id === 'default' ? null : `mt-${kind}-${id}`
        if (cls === on[kind]) continue
        if (on[kind]) api.ui.rootClass(on[kind], false)
        if (cls) api.ui.rootClass(cls, true)
        on[kind] = cls
      }
    }
    apply()

    // what the settings show, drawn again after every change (a theme chosen, saved, deleted, a colour picked)
    const drawers = new Set()
    const redraw = () => drawers.forEach((d) => d())
    const set = (patch) => {
      api.data.set({ ...settings(), ...patch })
      apply()
      redraw()
    }

    /** The colours now of "Your colours" of that kind, kept under a name and chosen at once. */
    const savePreset = async (kind) => {
      const name = (await api.ui.prompt(ru() ? 'Название темы' : 'Name of the theme', ''))?.trim()
      if (!name) return
      const id = Date.now().toString(36)
      const all = { dark: presets('dark'), light: presets('light') }
      all[kind] = [...all[kind], { id, name: name.slice(0, 40), colours: cardColours(kind,settings()[kind]) }]
      set({ presets: all, [kind]: 'p-' + id })
      writeCustom()
      redraw()
    }
    const deletePreset = async (kind, p) => {
      const sure = await api.ui.confirm(ru() ? 'Удалить тему?' : 'Delete the theme?', ru() ? `«${p.name}» пропадёт из списка тем.` : `"${p.name}" goes from the list of themes.`, ru() ? 'Удалить' : 'Delete')
      if (!sure) return
      const all = { dark: presets('dark'), light: presets('light') }
      all[kind] = all[kind].filter((x) => x.id !== p.id)
      // (the theme that was on goes back to the look of Syntex)
      set({ presets: all, ...(settings()[kind] === 'p-' + p.id ? { [kind]: 'default' } : {}) })
      writeCustom()
      redraw()
    }

    /* ---------- the picker of a colour: a box of the add-on, in the look of Syntex ---------- */

    /**
     * A square of saturation and brightness, a strip of hues, the code of the colour and a few colours to start from.
     * `onLive` while the mouse moves (the window shows it at once), `onPick` when it is let go or the code is typed.
     */
    const openPicker = (anchor, value, onLive, onPick) => {
      const r = anchor.getBoundingClientRect()
      api.ui.popup({
        x: r.left - 6,
        y: r.bottom + 8,
        mount: (box, close) => {
          let hsv = toHsv(value)
          let now = value
          const root = el('div', 'mt-picker')
          const sv = el('div', 'mt-sv')
          const svKnob = el('i', 'mt-sv-knob')
          sv.append(svKnob)
          const hue = el('div', 'mt-hue')
          const hueKnob = el('i', 'mt-hue-knob')
          hue.append(hueKnob)
          const row = el('div', 'mt-picker-row')
          const swatch = el('span', 'mt-picker-swatch')
          const code = el('input', 'mt-picker-code', { spellcheck: false, maxLength: 7 })
          row.append(swatch, code)
          // colours to start from: the ones of the theme that is on now
          const starts = el('div', 'mt-picker-starts')
          const cs = getComputedStyle(document.documentElement)
          const seen = new Set()
          for (const v of ['--accent', '--text', '--bg-app', '--bg-panel', '--hl-kw', '--hl-str', '--hl-num', '--hl-fn', '--hl-type', '--hl-op', '--danger-text']) {
            const c = cs.getPropertyValue(v).trim().toLowerCase()
            if (!/^#[0-9a-f]{6}$/.test(c) || seen.has(c)) continue
            seen.add(c)
            const b = el('button', 'mt-picker-start', { title: c })
            b.style.background = c
            b.onclick = () => {
              hsv = toHsv(c)
              show(c)
              onPick(c)
            }
            starts.append(b)
          }
          root.append(sv, hue, row, starts)
          box.append(root)

          const show = (c) => {
            now = c
            sv.style.setProperty('--hue', fromHsv(hsv.h, 1, 1))
            svKnob.style.left = hsv.s * 100 + '%'
            svKnob.style.top = (1 - hsv.v) * 100 + '%'
            svKnob.style.background = c
            hueKnob.style.left = (hsv.h / 360) * 100 + '%'
            swatch.style.background = c
            if (document.activeElement !== code) code.value = c
          }
          show(value)

          // dragged in the square or along the strip: the colour follows the mouse, kept when it is let go
          const dragOn = (area, at) => {
            area.addEventListener('pointerdown', (e) => {
              if (e.button !== 0) return
              e.preventDefault()
              area.setPointerCapture(e.pointerId)
              const move = (ev) => {
                const b = area.getBoundingClientRect()
                at(Math.min(1, Math.max(0, (ev.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (ev.clientY - b.top) / b.height)))
                const c = fromHsv(hsv.h, hsv.s, hsv.v)
                show(c)
                onLive(c)
              }
              const up = () => {
                area.removeEventListener('pointermove', move)
                area.removeEventListener('pointerup', up)
                onPick(now)
              }
              area.addEventListener('pointermove', move)
              area.addEventListener('pointerup', up)
              move(e)
            })
          }
          dragOn(sv, (x, y) => {
            hsv = { ...hsv, s: x, v: 1 - y }
          })
          dragOn(hue, (x) => {
            hsv = { ...hsv, h: Math.min(359.9, x * 360) }
          })
          // the code typed: taken as soon as it is a whole colour; Enter closes the box
          code.oninput = () => {
            const v = code.value.trim().replace(/^([0-9a-f]{6})$/i, '#$1').toLowerCase()
            if (!/^#[0-9a-f]{6}$/.test(v)) return
            hsv = toHsv(v)
            show(v)
            onPick(v)
          }
          code.onkeydown = (e) => {
            if (e.key === 'Enter') close()
          }
          code.onblur = () => (code.value = now)
        }
      })
    }

    /* ---------- the cards of the themes ---------- */

    /** The colours a card shows: those of the theme, of "Your colours" or of a saved theme. */
    const cardColours = (kind, id) => {
      if (id === 'default') return START[kind]
      if (id === 'custom') return colours(kind)
      if (id.startsWith('p-')) return { ...START[kind], ...(presets(kind).find((p) => 'p-' + p.id === id)?.colours ?? {}) }
      return styled(kind,id)
    }

    /** One theme as a small picture of a window: the panel on the left, lines of text, a dot of the accent. */
    const card = (kind, id, name, saved) => {
      const c = cardColours(kind, id)
      const b = el('button', 'mt-card' + (settings()[kind] === id ? ' on' : ''), { title: name })
      b.dataset.theme = id
      const pic = el('span', 'mt-card-pic')
      pic.style.background = c.bg
      pic.style.borderColor = mix(c.bg, c.text, 0.14)
      const side = el('i', 'mt-card-side')
      side.style.background = c.panel
      side.style.borderColor = c.divider ?? mix(c.panel, c.text, 0.1)
      const lines = el('span', 'mt-card-lines')
      for (const w of [70, 92, 54]) {
        const l = el('i')
        l.style.width = w + '%'
        l.style.background = w===70 ? (c.h1 || c.editor || c.text) : mix(c.editor ?? c.text,c.bg,0.45)
        lines.append(l)
      }
      const dot = el('i', 'mt-card-dot')
      dot.style.background = c.accent
      pic.append(side, lines, dot)
      const label = el('span', 'mt-card-name', { textContent: name })
      b.append(pic, label)
      b.onclick = () => set({ [kind]: id })
      if (saved) {
        const del = el('span', 'mt-card-del', { title: ru() ? 'Удалить тему' : 'Delete the theme', textContent: '×' })
        del.setAttribute('role', 'button')
        del.setAttribute('aria-label', del.title)
        del.onclick = (e) => {
          e.stopPropagation()
          void deletePreset(kind, saved)
        }
        b.append(del)
      }
      return b
    }

    const buildPanel = (kind, panel) => {
        const grid = el('div', 'mt-cards')
        grid.dataset.kind = kind
        const drawCards = () => {
          const focused = document.activeElement
          const restore = grid.contains(focused) && focused.dataset.theme
          grid.replaceChildren(
            ...(kind === 'dark' ? DARK : LIGHT).map((t) => card(kind, t.id, say(t.label))),
            ...presets(kind).map((p) => card(kind, 'p-' + p.id, p.name, p))
          )
          if(restore){
            const match=[...grid.children].find(b=>b.dataset.theme===restore)
            match?.focus({preventScroll:true})
          }
        }
        panel.append(grid)
        const groups = [
          ['Интерфейс','Interface',['bg','panel','text','accent','divider','logo','word','tree']],
          ['Текст и ссылки','Text and links',['editor','link','highlight','font','leading']],
          ['Заголовки','Headings',['h1','h2','h3','h4','h5','h6','headingFont','weight','scale','spacing','underline']],
          ['Таблицы, линии и выноски','Tables, rules and callouts',['table','stripe','rule','rows','dividerStyle','radius']]
        ]
        const containers=new Map()
        for(const [r,e,keys] of groups){
          const section=el('details','mt-section')
          const colors=el('div','mt-wells'), options=el('div','mt-options')
          section.append(el('summary','',{textContent:ru()?r:e}),colors,options)
          panel.append(section)
          for(const id of keys) containers.set(id,{colors,options})
        }
        const wells = {}
        for (const k of KEYS) {
          const label = el('span', 'mt-well')
          const well = el('button', 'mt-well-btn', { title: say(k.label) })
          well.dataset.key = k.id
          well.setAttribute('aria-label', say(k.label))
          well.style.background = wellColour(kind, k.id)
          well.onclick = () => {
            const active = settings()[kind]
            const base=cardColours(kind,active)
            openPicker(
              well,
              wellColour(kind, k.id),
              (c) => {
                well.style.background = c
                if(settings()[kind] !== 'custom')set({[kind]:'custom',custom:{...settings().custom,[kind]:base}})
                writeCustom({ [kind]: { [k.id]: c } })
              },
              (c) => {
                well.style.background = c
                const s = settings()
                set({ [kind]: 'custom', custom: { ...(s.custom ?? {}), [kind]: { ...base, [k.id]: c } } })
                writeCustom()
              }
            )
          }
          label.append(well, el('span', '', { textContent: say(k.label) }))
          containers.get(k.id).colors.append(label)
          wells[k.id] = well
        }
        const drawWells = () => {
          for (const k of KEYS) wells[k.id].style.background = wellColour(kind, k.id)
        }
        const reset = el('button', 'btn mt-reset', { textContent: ru() ? 'Вернуть Syntex' : 'Restore Syntex', title: ru() ? 'Вернуть цвета Syntex' : 'Back to the colours of Syntex' })
        reset.onclick = async () => {
          if(!await api.ui.confirm(ru()?'Вернуть оформление Syntex?':'Restore Syntex defaults?',ru()?'Свои настройки этого режима будут сброшены. Сохранённые темы останутся.':'This resets custom settings for this mode. Saved themes will remain.',ru()?'Вернуть':'Restore'))return
          const custom = { ...(settings().custom ?? {}) }
          delete custom[kind]
          set({ custom, [kind]:'default' })
          writeCustom()
          redraw()
        }
        const save = el('button', 'btn mt-save', { textContent: ru() ? 'Сохранить…' : 'Save…', title: ru() ? 'Сохранить эти цвета как тему со своим названием' : 'Keep these colours as a theme with a name' })
        save.onclick = () => void savePreset(kind)
        const input={}
        const active=()=>cardColours(kind,settings()[kind])
        const change=patch=>{
          const next={...active(),...patch}
          set({[kind]:'custom',custom:{...settings().custom,[kind]:next}})
          writeCustom()
        }
        for(const [id,r,e,options] of fields){
          const label=el('label','',{textContent:ru()?r:e})
          const pick=input[id]=el('select','',{'ariaLabel':ru()?r:e})
          pick.dataset.option=id
          for(const v of ['',...options])pick.append(el('option','',{value:v,textContent:v?titleOf(v):(ru()?'По умолчанию':'Default')}))
          pick.onchange=()=>change({[id]:pick.value})
          label.append(pick);containers.get(id).options.append(label)
        }
        const layoutReset=el('button','btn',{textContent:ru()?'Сбросить стили':'Reset styles'})
        layoutReset.title=ru()?'Сохранить цвета и сбросить остальные параметры':'Reset all options except colours'
        layoutReset.onclick=()=>change(Object.fromEntries(fields.map(([id])=>[id,''])))
        const actions=el('div','mt-actions')
        actions.append(reset,layoutReset,save)
        panel.append(actions)
        const draw=()=>{
          drawCards()
          drawWells()
          const c=active()
          for(const [id,pick] of Object.entries(input))pick.value=c[id]??''
        }
        draw()
        drawers.add(draw)
        return ()=>drawers.delete(draw)
    }

    api.settings.add([{
      id:'themes',type:'mount',title:{ru:'Оформление',en:'Appearance'},
      mount(box){
        const current=document.documentElement.dataset.theme==='light'?'light':'dark'
        const tabs=el('div','mt-modes'), hint=el('div','mt-hint')
        box.append(tabs,hint)
        const modes=new Map(), clean=[]
        const select=kind=>{
          for(const [key,{button,panel}] of modes){
            button.setAttribute('aria-pressed',String(key===kind))
            panel.hidden=key!==kind
          }
          hint.textContent=kind===current
            ?(ru()?'Выберите тему или настройте её ниже. Изменения видны сразу.':'Pick a theme or customise it below. Changes appear immediately.')
            :(ru()?'Это оформление применится при переключении режима в настройках Syntex.':'These changes take effect when you switch modes in Syntex settings.')
        }
        for(const kind of ['dark','light']){
          const button=el('button','',{textContent:kind==='dark'?(ru()?'Тёмная':'Dark'):(ru()?'Светлая':'Light')})
          const panel=el('div','mt-panel')
          button.onclick=()=>select(kind)
          tabs.append(button);box.append(panel)
          modes.set(kind,{button,panel})
          clean.push(buildPanel(kind,panel))
        }
        select(current)
        return ()=>clean.forEach(fn=>fn())
      }
    }])
  },
  onunload() {
    customStyle?.remove()
    customStyle = null
  }
}
