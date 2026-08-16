// rb-pet-gencode.js — read <prefix>-sprite.json and emit the complete client
// function body for the Rebecca desk-pet Cordis Package.
//
// usage: node rb-pet-gencode.js <prefix=rb>
// outputs: rb-pet-client-body.txt (paste into cordis_define code.client)
//          rb-pet-client-check.js (node --check for syntax validation)
'use strict'
const fs = require('fs')
const path = require('path')

const dir = process.env.RB_OUT_DIR || process.cwd()
const prefix = process.argv[2] || 'rb'
const sprite = JSON.parse(fs.readFileSync(path.join(dir, prefix + '-sprite.json'), 'utf8'))
const { size, rows, palette, eyes } = sprite

if (rows.length !== size || rows.some(r => r.length !== size)) {
  throw new Error('sprite json row/size mismatch')
}

const SPRITE_JS = rows.map(r => "  '" + r + "',").join('\n')
const PALETTE_JS = Object.entries(palette).map(([k, v]) => "  " + k + ": '" + v + "',").join('\n')
const EYES_JS = (eyes || [])
  .filter(e => e.fill)
  .map(e => "  { x: " + e.x + ", y: " + e.y + ", w: " + e.w + ", h: " + e.h + ", fill: '" + e.fill + "' },")
  .join('\n')

const CSS = '.rb-pet-root{position:absolute;right:18px;bottom:18px;z-index:99999;pointer-events:auto;user-select:none;-webkit-user-select:none;touch-action:none;cursor:grab}.rb-pet-root:active{cursor:grabbing}.rb-pet-bob{animation:rb-bob 2.8s ease-in-out infinite alternate}.rb-pet-bob svg{filter:drop-shadow(0 0 7px rgba(37,227,255,.55))}@keyframes rb-bob{0%{transform:translateY(0)}100%{transform:translateY(-5px)}}.rb-pet-jump{animation:rb-jump .45s ease-out}@keyframes rb-jump{0%{transform:translateY(0) scale(1)}25%{transform:translateY(-16px) scale(1.06,.93)}55%{transform:translateY(2px) scale(.94,1.07)}75%{transform:translateY(0) scale(1.02,.98)}100%{transform:translateY(0) scale(1)}}.rb-eyelid{opacity:0;animation:rb-blink 4.2s infinite}@keyframes rb-blink{0%,90.5%{opacity:0}92.5%,94.5%{opacity:1}96.5%,100%{opacity:0}}.rb-pet-bubble{position:absolute;bottom:calc(100% + 16px);right:-24px;background:rgba(7,11,23,.94);color:#bff5ff;border:1px solid #25e3ff;box-shadow:0 0 12px rgba(37,227,255,.35),inset 0 0 10px rgba(37,227,255,.1);border-radius:10px;padding:7px 12px;font-size:12px;line-height:1.5;white-space:nowrap;animation:rb-pop .16s ease-out;pointer-events:none}.rb-pet-bubble::after{content:"";position:absolute;top:100%;right:30px;border:6px solid transparent;border-top-color:#25e3ff;border-bottom:none}@keyframes rb-pop{0%{transform:translateY(4px) scale(.9);opacity:0}100%{transform:translateY(0) scale(1);opacity:1}}.rb-pet-min{position:absolute;top:-8px;right:-8px;width:22px;height:22px;border-radius:50%;border:1px solid #25e3ff;background:rgba(7,11,23,.92);color:#25e3ff;font-size:14px;line-height:1;cursor:pointer;opacity:0;transition:opacity .15s;display:flex;align-items:center;justify-content:center;padding:0;z-index:2}.rb-pet-root:hover .rb-pet-min{opacity:1}.rb-pet-chip{width:46px;height:46px;border-radius:50%;background:rgba(7,11,23,.88);border:1px solid #25e3ff;box-shadow:0 0 12px rgba(37,227,255,.55);display:flex;align-items:center;justify-content:center;cursor:pointer;animation:rb-bob 3s ease-in-out infinite alternate}.rb-pet-chip:hover{box-shadow:0 0 18px rgba(37,227,255,.85)}'

const cssChunks = CSS.match(/.{1,140}/g) || []
const CSS_JS = "const CSS = '" + cssChunks[0] + "'\n  + '" + cssChunks.slice(1).join("'\n  + '") + "'"
const mainSize = size === 96 ? 144 : 128
const chipSize = size === 96 ? 40 : 32

const body = `const SPRITE = [
${SPRITE_JS}
]

const PALETTE = {
${PALETTE_JS}
}

const EYES = [
${EYES_JS}
]

const N = SPRITE.length

${CSS_JS}

const QUOTES = [
  '哟,老大~',
  '有活儿干?',
  '夜之城不睡觉!',
  '这波,帅!',
  '继续冲,别停!',
  '我在给你望风~',
  '哈?就这?',
  '干得漂亮,搭档!',
  '去来生喝一杯?',
  '可别小看我!',
]

function SpriteView(props) {
  const rects = []
  for (let y = 0; y < N; y++) {
    const row = SPRITE[y]
    for (let x = 0; x < N; x++) {
      const ch = row[x]
      if (ch === '.') continue
      rects.push(React.createElement('rect', {
        key: x + '-' + y,
        x: x,
        y: y,
        width: 1,
        height: 1,
        fill: PALETTE[ch],
      }))
    }
  }
  for (let i = 0; i < EYES.length; i++) {
    const e = EYES[i]
    rects.push(React.createElement('rect', {
      key: 'el-' + i,
      className: 'rb-eyelid',
      x: e.x,
      y: e.y,
      width: e.w,
      height: e.h,
      fill: e.fill,
    }))
  }
  return React.createElement('svg', {
    width: props.size,
    height: props.size,
    viewBox: '0 0 ' + N + ' ' + N,
    shapeRendering: 'crispEdges',
    style: { imageRendering: 'pixelated', display: 'block' },
    'aria-hidden': true,
  }, rects)
}

function RebeccaPet(props) {
  const timer = props.timer
  const [bubble, setBubble] = React.useState(null)
  const [jumping, setJumping] = React.useState(false)
  const [minimized, setMinimized] = React.useState(false)
  const [offset, setOffset] = React.useState({ x: 0, y: 0 })
  const dragRef = React.useRef(null)
  const movedRef = React.useRef(0)
  const quoteIdx = React.useRef(0)

  React.useEffect(() => {
    if (!jumping || timer === undefined) return undefined
    return timer.timeout(() => setJumping(false), 480)
  }, [jumping, timer])

  React.useEffect(() => {
    if (bubble === null || timer === undefined) return undefined
    return timer.timeout(() => setBubble(null), 2600)
  }, [bubble, timer])

  const sayHi = () => {
    setBubble(QUOTES[quoteIdx.current % QUOTES.length])
    quoteIdx.current += 1
    setJumping(true)
  }

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch (err) {}
    dragRef.current = { px: e.clientX, py: e.clientY, ox: offset.x, oy: offset.y }
    movedRef.current = 0
  }
  const onPointerMove = (e) => {
    const d = dragRef.current
    if (d === null) return
    const dx = e.clientX - d.px
    const dy = e.clientY - d.py
    const ax = dx < 0 ? -dx : dx
    const ay = dy < 0 ? -dy : dy
    movedRef.current = ax > ay ? ax : ay
    setOffset({ x: d.ox + dx, y: d.oy + dy })
  }
  const onPointerUp = () => { dragRef.current = null }
  const onClickPet = () => {
    if (movedRef.current > 6) return
    sayHi()
  }
  const onDoubleClick = () => { setOffset({ x: 0, y: 0 }) }

  if (minimized) {
    return React.createElement('div', {
      className: 'rb-pet-root',
      style: { transform: 'translate(' + offset.x + 'px,' + offset.y + 'px)' },
      title: '丽贝卡桌宠 · 点击恢复',
      onClick: () => setMinimized(false),
    }, React.createElement('div', { className: 'rb-pet-chip' },
      React.createElement(SpriteView, { size: ${chipSize} }),
    ))
  }

  return React.createElement('div', {
    className: 'rb-pet-root',
    style: { transform: 'translate(' + offset.x + 'px,' + offset.y + 'px)' },
    title: '丽贝卡 · 拖动移动 / 点击互动 / 双击复位',
    onPointerDown: onPointerDown,
    onPointerMove: onPointerMove,
    onPointerUp: onPointerUp,
    onClick: onClickPet,
    onDoubleClick: onDoubleClick,
  },
    bubble === null ? null : React.createElement('div', { className: 'rb-pet-bubble' }, bubble),
    React.createElement('button', {
      className: 'rb-pet-min',
      title: '收起桌宠',
      onClick: (e) => { e.stopPropagation(); setMinimized(true) },
    }, '\\u2212'),
    React.createElement('div', { className: 'rb-pet-bob' },
      React.createElement('div', { className: jumping ? 'rb-pet-jump' : undefined },
        React.createElement(SpriteView, { size: ${mainSize} }),
      ),
    ),
  )
}

return {
  apply(ctx) {
    styles.insert(CSS)
    const slots = ctx.get('slots')
    if (slots === undefined) return
    const timer = ctx.get('timer')
    slots.inject('shell.overlay', () => slots.register(
      { name: 'shell.overlay', id: 'rebecca-pet' },
      () => React.createElement(RebeccaPet, { timer: timer }),
    ))
  },
}
`

fs.writeFileSync(path.join(dir, prefix + '-pet-client-body.txt'), body)
fs.writeFileSync(path.join(dir, prefix + '-pet-client-check.js'), 'function __body() {\n' + body + '\n}\nmodule.exports = __body\n')
console.log('wrote', prefix + '-pet-client-body.txt (' + body.length + ' chars)')
console.log('wrote', prefix + '-pet-client-check.js — run: node --check ' + prefix + '-pet-client-check.js')
