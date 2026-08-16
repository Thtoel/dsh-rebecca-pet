// 丽贝卡桌宠 — DSH 动态 Cordis 插件 Client 端代码(参考实现)
// 用法:将此文件内容作为 cordis_define 的 code.client 传入(kind: new, idPrefix 自定),
// 然后 cordis_run 激活。本文件由 rb-pet-gencode.js 从 sprite/rbt96-sprite.json 自动生成。
// 角色版权:丽贝卡 © CD PROJEKT RED / TRIGGER,同人致敬,非商用。

const SPRITE = [
  '................................................................................................',
  '................................................................................................',
  '................................................................................................',
  '..........................AAAAAA................................AAAAAA..........................',
  '.........................AAUUUUAA.........AAAA....AAAA.........AAVUUUAA.........................',
  '........................AAUPLLRUAA......AAASSAAAAAASSAAAA.....AAURLLPSAA........................',
  '.......................AASNLJDEKJAA...AAAUUSSSPJRUUUUUUVAA...AAJKEDJLNRAA.......................',
  '.......................AIIIJDHEHEIA.AAAUUSPNLLJSUPNSUVWWVAAA.AFEHEHDJIIIAA......................',
  '.....................AAAUUNDHEMMEEAAAUUUUUUUSLLUNNNRRRVVUUUAAAEHMMEHDNUUVAAA....................',
  '....................AAUUSPFHEMMHEAISUUUSLJJJLLLNLJRRRRJLSUUURDAEMMMHHFPSUVVAA...................',
  '...................AAUUSLJDHEMMEAIPSSPLLUUUURJJJLUUUUUUULLSSRNFEEMMEHDJLRUUUA...................',
  '..................AAVURLNIAEHEEAIRSNLSUUUUUUSSILUUUUUUUUUULPSSNDEEHHEAINLPVWAA..................',
  '..................AWWRLSPEEEEEAFNNJUUUUUUUUUSNJSSUUUUUUUUUVRRPNLBEEEEEERSLRWWAA.................',
  '.................AAWVNUUFEOOEAFLNJWWUUUUUUUUUPLSUUUUUUUUUVWWQRSNJBAOOEHFUULUVSA.................',
  '.................AUUNVVREEOOEBJNJVWWUUUUUURKUUJUURKRUUUUVUWWVKRSNIAEOOEESVVNUUA.................',
  '................AAURRWWKEEOEEINJSWWVVVUUUIIIKULURIIIKUUVWVVWUSJSPLDEOOEEKWWRRUA.................',
  '................ARUNUWWKEHEEDLJKUVVVWWVUIJJIIRLRIJIJIKUWXWUUUURLSNJBEEHERWWVNUAA................',
  '................AURPUVUIAEEAILIUUUUVWVUIIIIIFILIIFIFIIIUWVUUUUUIPPLFEEABIUVUPSUA................',
  '................AUPSUURDEOEBJISUUUUUUUJFJKTWWKIKTWWTKKILUUUUUUURJNNJAEOEDRUUSPUA................',
  '................AUNUUULBDEAFJRUUUUUUUPITTWWWXWWWWWWWWTTIRUUUUUUUKLNLBEEEDPUUUPSAA...............',
  '................ASPUURJFEEBIIUUSUUUUUITWWWWWWWWWWWWWWWWTISUUUUSUSINLFAEEIJSUURRRA...............',
  '...............AAPUUUNJFEHEFRUPUUUSUJKWWWWWWWWWWWWWWWWWWKJUUUUSSUKJLFEHEIJPUUSPRA...............',
  '...............AUPUUSJLFEEAIUSSUUSSRITWWWWWWWWWWWWWWWWWWTISUUUUPUUILJAEEINLUUSNRA...............',
  '...............AUPUURLLFBEBKUPSUUSUJKWWWWWWWWWWWWWWWWWWWWKLUSUUSPUKJLAEAIPLRUUPRA...............',
  '...............ASSUULPLJBEDUSPUUUSRFWWWWWWWWWWWWWWWWWWWWWWISSSUUPRUIJBEBJPLPUUPPA...............',
  '...............ARSUSLPJJIAKUNUVUPULKWWURRVWWWWWWWWWWUSRVWWKPUSUVUJSRIFAIJNRLUUPPA...............',
  '..............AAPSURPPJJJFRRPUWUPSJTWWWVSPSWWWWWWWWPRUWWWWTJUPUWVRJSIIDJJJSNUUUPA...............',
  '..............ARPUUNSPLJIIUNUUURSPKWTWWWWWWWWWWWWWWWWWWWWTWIPRUWVUJIPIDJJJPPPUUPA...............',
  '..............ARPUUNUNLJFRSNUUUPSJTWHHHEKTWWWWWWWWWWTKEEHHWTJSPUUURFFIFFJLNUNUUSAA..............',
  '..............ARSUPRULLJFUNLUUUNSITQAAAEAAQWWWWWWWWTEAEEAAKWIRPUUSUIJFBIJLLUPRUSPA..............',
  '..............APUUNUSLJJFULLUUUNPKQAAGKHHHETWWWWWWTEGKHHHGAKKNNUUSSIJIBIJLLSRPUSPA..............',
  '..............APUSPUNLJJFSJPUUSNJKAHGQMGGHMWWWWWWWWGQQGGGHHAKJNUUSPSFFBIJJLSUNUURA..............',
  '..............APURPULNJJFPIPSUSNFEEMGWMGGGHQWWWWWWTGTMGGGKGKEFNUUSLSAAAIJJLPUSPUSA..............',
  '..............ASUPURLLJJFPFNSUSNFQKMGKGGGGHQWWWWWWQGKGGGGOGQKFNSUSJRA.AIJJLLUUNSUA..............',
  '..............AUSPURLLJJFPDLSSSLFWQMGOGGGGOQWWWWWWQGOGGGGOGWWFLSUPILA.AIJJLLSUPRUAA.............',
  '.............AAUPSULNJLJFJBJPSSLFWXMGOGGGGGQWWWWWWQGOGGGGOGXWFLSSPIAA.AILJLLPUULUSA.............',
  '.............AUULUULNJLJIFBFNPSLJKWXGOOMMOGWWWXWWWWGGOMMOGQWTFLPSNIA..AILJLNPUUJSUA.............',
  '............AAUPRUULNJLJIAAAANRLJHWWQGOOOGQWWWXWWWWWGGOOGMWWKILPPNAA..AILLLNLUUSJUA.............',
  '............ARUJSUPNNLNJJA..ANPNJFWTWWMMMWWWWWWWWWWWWQMMWWTWIJLPNAA...AIJLLPLSUUJRA.............',
  '............AUJLUUNPNLLJJA..AAPNJIQWTTTWWWWWWWMQWWWWWWWTTTWQFINPNA....AJJLLSNPUURJAA............',
  '...........AARIRUSNSLNLJJA...ANNIJDQXTTWWWWWWWMMWWWWWWWWTWQDJINNAA....AJJNLSRNUUUIRAA...........',
  '..........AAUIJUUSPSLNNJJA...AANJFFAAATWWWWWWWWWWWWWWWWTAAAFFIPAA.....AJJNNSUNSUULFUAA..........',
  '.........AAUIIPUUNURNPNJJA....AANAAA.AAAWWWWWWWWWWWWWWAAA.AAALAA......AJJNNSURRUUPIKUA..........',
  '.........AUKFJUUUNURNPNJLA.....AAA.A...AEHHQQQQQQQQHEEA...A.ANA.......ALJNNSUUPUUUJFKAA.........',
  '........AAKBILUUSRUPPPNJLA......AAA....ABBBABKKKKDABBBAA....AAA.......ALJNNPUUPSUULFDJAA........',
  '.......AARDFISUUPUUPSPNJLA.......AA...AABBAHDHMQMBHBBBBA...AA.........ALJNPNUUURUUPIFDKAA.......',
  '......AARDFDLUUUPUUNURNJLAA.......AA..AEEBEMMEMMHOMHAEEAA.AA.........AALJNPNUUURUUULDFDKAA......',
  '.....AARDFFFSUUSSUUPURNJJLA..........AAEEHEEHHMMHEEAHEEAA............ALLLNRPRUUSSUUPFFFDRAA.....',
  '....AAKDFFDPVUUPUUPUURNJJLA..........ABEEEEEQTMMTQEEEHEBA............ALLLNRSPUUSSUVVJDFFDRAA....',
  '....ARDFFFFVWVUSUUPUUPNJJNAA........AACAOEEEWTTTTWEEEOACAA..........AALJJNRUPUUURVWWRFFDFDSA....',
  '...AAFIFFDPVWWSUUURUUNNJILJA.......AACCEEHEEXXWWXXEEHEHBCAA.........ALLFJNPURSUUSUWVULBFFFIAA...',
  '..AAKKIFFIUUUVPVUSSUSPNJDLJA.......AKDBHHEEAKXXXXKBEEHHBCKA.........ALLDJNPUUPUUURUUURIFFFDRA...',
  '..ARIIFFDPUUUSSWVRUUPPLJBJJA......AAKOEHEEBBCKWWKCBBEEHEOKAA........ALLDJNNSURUUVSUUUULDFFIIA...',
  '..APDFFBJSUUUPVWWSUUNNLIBIJA......ABBBEEEEBBCCQKCCBBEEAEBBBA........ANIDJNLSURUVWURUUUPIFFFFAA..',
  '..ALBDDDNUUUSRUVVSUSNLLFFFJA.....AACCBAEEBCBCCBBCCBCBEEABCCAA.......ANFBJNLPUUSWVURUUUSLDFFDPA..',
  '..ALBBBJPUUUPSUUSUURNLLDFFJA.....AJCCCBBACCBCBHDCCBCCABBCCCKA.......ANFFJNLNSURUUUSSUUUNIFFILA..',
  '..ALDDBLPUUSPUUUPUUPNLJBBLAA....AACCCCBCCCCBDQHKQDBCCCCBCCCIAA......ANFFINLLPUSRUUUPUUUPJDFILA..',
  '..ANFFFNPUUPSUUSRUSNLLFFFNA....AACCCCCBCCCDETXWXXQACCCCBCCCCCAA.....ANFFDNLLNUUPUUUPUUUPNDFDNA..',
  '..ANLDJNPUUNRUUSRURNJJDFIAA...AABBCCCBBCCCBCHTWXQBBDCCCBBCCCCBAA....ANIFDJNJNSUPSUUPRUUPNJBFAA..',
  '..AANFJNNUSNRUUPRUPNJIFFAA...AACCCCCCBCCCCBCCDTQDCBACCCCBCCCCCCAA...AALBFFNJLPUPPUUPPUSPNLDLA...',
  '...ANNJLNSRNPUUNRUPLJDDLA....ACIICCCCBCCCCBBBCDDCBAACCCCBCCCCIICAA...ANFFDLLLNSPNUUPNUPPNLIPA...',
  '...AANNIJLPNPUULRSNLJFAAA....ACCCCCCCBCCCCBCBBCBBAHECCCCBBCCCCCCAA...AALFFFLJNPPNRUPNUPNLINAA...',
  '....AANNJLPNPUSLPSNJAAA......ACCCCCCBCCCCCBCCBBBCBFECCCCCBCCCCCCA.....AALFDIJNNPNPURNSNJJNAA....',
  '.....AAILNPNPSSLNRNJA........AABBCCCBCCCCBBCCBCCCCBBBCCCCBCCCBBBA......AAAJFJNNPNNUPNSNJJJA.....',
  '......ANNNNNNSSLNPNLA........AODBBBBBCMCCBCCCBCCDCBBBCCMCBBBBBDKA........AAAANNNLNSPNRNNLJA.....',
  '......ANNLNNNPSLNPNLA........AHOOFDACMHCCBBCCBCCBCCBBCCHMCADFOOKA...........ANNNLNUPNNNNNAA.....',
  '......AANINNLPUNLNNLA.......AADBDIFBCMCCCEDFDDFFDFIEECCCMCBDKFBBAA..........ANNNLNSNNNLLNA......',
  '.......ANIJNLNRPJNNLA.......ATTIHBABCCFCCEEKHHKKEKKEACCCCHCAAHITTA..........ANNLLNPNNNJNNA......',
  '.......ANIFNLNNSJLNNAA......AATHAAADCCCCBKKHHEAAEHHQKBCCCCDAAAKTAA..........ANNJNPNNNLINAA......',
  '.......AAIBJNLNPLLNNLA.......AAAA.AAOFFCBTTTTAAAATTTTECDFOKA.AAAA..........AANJLNNNNNFINA.......',
  '........AJAAALLNNJLNNAA............AAAKFEWWWWA..AWWWWHFKAAAA..............AANLJNNNNNJBLAA.......',
  '........AAA.AAJNNNJLLLAA.............AABQWWWAA..AAWWWQEAA................AALLJNNNNNAAAAA........',
  '.........AAA.AALNNLJJJLAAAA...........ATWWWWA....AWWWQHA...............AAALLJLNLNNAA.AA.........',
  '..........AA..AALLNNJFFAAA............AWWWWWA....AWWWHMA............AAAALLJILNLNLAA.AA..........',
  '...............AAALLNLFA..............AWWWWWA....AWWTHHA.............AAAJIILNLLAAA.AA...........',
  '.................AAJLLLAAA............AWWWWAA....AAWQKMA...............AAILLAAAA...A............',
  '..................AAAAAAA............AAWWWWA......AWWQTAA...............AAAAA...................',
  '.....................................AWWWWWA......AWWWWWA.......................................',
  '.....................................AWWXXWA......AWWWWWA.......................................',
  '.....................................AKHHHKA......AQHHHKA.......................................',
  '....................................AAFIIIFA......ADIIIFAA......................................',
  '...................................AABOOOOOA......AOOOOOEAA.....................................',
  '...................................ACCBBBDBAA....AAABBBBBAA.....................................',
  '...................................AABBCCCCA.....AACCCCCAA......................................',
  '....................................ABCDDDBA......ABDDDCCA......................................',
  '...................................AABBCCCCA......ACCCCBBAA.....................................',
  '...................................AMBBBCCBAA....AABCCBBBMA.....................................',
  '...................................AHHBKCCCHA....AHCCCKDEMA.....................................',
  '...................................AEECDKKKDA....ADKKKFCEHA.....................................',
  '...................................ABEKCCCCDAA..AADCCCCHHAA.....................................',
  '...................................AEHTQOOOOHA..AHOOOOOTHEA.....................................',
  '...................................AATKHHHHHAA..AAHHHHHKQAA.....................................',
  '....................................AAAAAAAAA....AAAAAAAAA......................................',
  '................................................................................................',
  '................................................................................................',
  '................................................................................................',
]

const PALETTE = {
  A: '#080d1d',
  B: '#021e50',
  C: '#0a2f90',
  D: '#043e5e',
  E: '#29343e',
  F: '#076075',
  G: '#e8131a',
  H: '#57546a',
  I: '#0a7f92',
  J: '#03a1b0',
  K: '#569793',
  L: '#04bec0',
  M: '#d75e9f',
  N: '#07d5c5',
  O: '#7dc221',
  P: '#30e3c1',
  Q: '#afb0bc',
  R: '#50e3ba',
  S: '#63f2c0',
  T: '#b2d0ea',
  U: '#7cf9c0',
  V: '#a4fad2',
  W: '#e2f6f9',
  X: '#edf8fb',
}

const EYES = [
  { x: 38, y: 31, w: 5, h: 6, fill: '#e2f6f9' },
  { x: 53, y: 31, w: 4, h: 6, fill: '#e2f6f9' },
]

const N = SPRITE.length

const CSS = '.rb-pet-root{position:absolute;right:18px;bottom:18px;z-index:99999;pointer-events:auto;user-select:none;-webkit-user-select:none;touch-acti'
  + 'on:none;cursor:grab}.rb-pet-root:active{cursor:grabbing}.rb-pet-bob{animation:rb-bob 2.8s ease-in-out infinite alternate}.rb-pet-bob svg{fil'
  + 'ter:drop-shadow(0 0 7px rgba(37,227,255,.55))}@keyframes rb-bob{0%{transform:translateY(0)}100%{transform:translateY(-5px)}}.rb-pet-jump{ani'
  + 'mation:rb-jump .45s ease-out}@keyframes rb-jump{0%{transform:translateY(0) scale(1)}25%{transform:translateY(-16px) scale(1.06,.93)}55%{tran'
  + 'sform:translateY(2px) scale(.94,1.07)}75%{transform:translateY(0) scale(1.02,.98)}100%{transform:translateY(0) scale(1)}}.rb-eyelid{opacity:'
  + '0;animation:rb-blink 4.2s infinite}@keyframes rb-blink{0%,90.5%{opacity:0}92.5%,94.5%{opacity:1}96.5%,100%{opacity:0}}.rb-pet-bubble{positio'
  + 'n:absolute;bottom:calc(100% + 16px);right:-24px;background:rgba(7,11,23,.94);color:#bff5ff;border:1px solid #25e3ff;box-shadow:0 0 12px rgba'
  + '(37,227,255,.35),inset 0 0 10px rgba(37,227,255,.1);border-radius:10px;padding:7px 12px;font-size:12px;line-height:1.5;white-space:nowrap;an'
  + 'imation:rb-pop .16s ease-out;pointer-events:none}.rb-pet-bubble::after{content:"";position:absolute;top:100%;right:30px;border:6px solid tra'
  + 'nsparent;border-top-color:#25e3ff;border-bottom:none}@keyframes rb-pop{0%{transform:translateY(4px) scale(.9);opacity:0}100%{transform:trans'
  + 'lateY(0) scale(1);opacity:1}}.rb-pet-min{position:absolute;top:-8px;right:-8px;width:22px;height:22px;border-radius:50%;border:1px solid #25'
  + 'e3ff;background:rgba(7,11,23,.92);color:#25e3ff;font-size:14px;line-height:1;cursor:pointer;opacity:0;transition:opacity .15s;display:flex;a'
  + 'lign-items:center;justify-content:center;padding:0;z-index:2}.rb-pet-root:hover .rb-pet-min{opacity:1}.rb-pet-chip{width:46px;height:46px;bo'
  + 'rder-radius:50%;background:rgba(7,11,23,.88);border:1px solid #25e3ff;box-shadow:0 0 12px rgba(37,227,255,.55);display:flex;align-items:cent'
  + 'er;justify-content:center;cursor:pointer;animation:rb-bob 3s ease-in-out infinite alternate}.rb-pet-chip:hover{box-shadow:0 0 18px rgba(37,2'
  + '27,255,.85)}'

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
      React.createElement(SpriteView, { size: 40 }),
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
    }, '\u2212'),
    React.createElement('div', { className: 'rb-pet-bob' },
      React.createElement('div', { className: jumping ? 'rb-pet-jump' : undefined },
        React.createElement(SpriteView, { size: 144 }),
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
