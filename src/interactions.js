import * as T from 'three'

// Pick the nearest solid surface so a click can't travel through a wall or a person.
function roomInteractions({
  scene,
  camera,
  desk,
  nook,
  bookcase,
  chairs,
  find,
  canvas,
  season,
  tabs,
  reduced,
  state,
  choose,
  invalidate,
  rebuild,
}) {
  const $ = (s) => document.querySelector(s)
  const V = (...v) => new T.Vector3(...v)
  const destinations = new Map([
    [desk, 1],
    [find('Rolling whiteboard'), 1],
    [nook, 2],
    [bookcase, 2],
    [find('Sectional'), 3],
    [find('TV unit'), 3],
    [find('Coffee table'), 3],
    [find('A1 printer'), 4],
  ])
  const lamps = [find('Reading lamp'), find('Paper lamp')]
  const switches = new Map(
    lamps.map((lamp) => {
      const light = lamp.children.find((o) => o.isLight)
      const color = light.color.clone()
      const shade = lamp.children.find((o) => o.material?.emissive?.getHex())
      const flare = lamp.children.find((o) => o.isSprite)
      return [
        lamp,
        () => {
          // Keep the number of lights constant so flipping a switch doesn't recompile shaders.
          flare.visible = !flare.visible
          light.color.copy(color).multiplyScalar(flare.visible ? 1 : 0)
          shade.material.emissiveIntensity = flare.visible ? 1 : 0
          invalidate()
        },
      ]
    }),
  )
  const tree = find('Fir')
  switches.set(tree, () => season.click())
  const ray = new T.Raycaster(),
    ndc = new T.Vector2()
  function pick(x, y) {
    ray.setFromCamera(ndc.set(x, y), camera)
    let hit = null
    const hits = []
    scene.traverseVisible((o) => {
      if (!o.isMesh || o.name === 'Contact shadow') return
      hits.length = 0
      ray.intersectObject(o, false, hits)
      if (hits.length && (!hit || hits[0].distance < hit.distance)) hit = hits[0]
    })
    if (!hit) return null
    for (let root = hit.object; root; root = root.parent) {
      if (switches.has(root)) return { root, action: switches.get(root) }
      if (destinations.has(root)) return { root, index: destinations.get(root) }
    }
    return { root: null }
  }
  function atPointer({ clientX, clientY, pointerType }) {
    const box = canvas.getBoundingClientRect()
    // Give the tiny printer and edge-on monitor a finger-sized tap area.
    if (pointerType === 'touch' && !state.active && !freeView) {
      const x = clientX - box.left,
        y = clientY - box.top
      let nearest = null,
        distance = 22
      for (const cue of stars) {
        const d = Math.hypot(x - cue.x * box.width, y - cue.y * box.height)
        if (d < distance) {
          nearest = cue
          distance = d
        }
      }
      if (nearest) return nearest
    }
    return pick(
      (2 * (clientX - box.left)) / box.width - 1,
      1 - (2 * (clientY - box.top)) / box.height,
    )
  }
  const titles = [
    'Home',
    'Work at the desk',
    'Read by the window',
    'Play on the sofa',
    'Make a print',
  ]
  const notes = [
    '',
    'I make things for the web. Usually with an espresso nearby.',
    '“One more chapter” is how I lose an hour.',
    'I put the controller down for a month and forget how to parry.',
    'I bought a 3D printer. Now I print things for the printer.',
  ]
  const hint = $('#hint'),
    note = $('#note')
  const stars = [
    [find('Monitor'), V(0, 0.05, 0.024)],
    [chairs[0], V(0, 0.82, -0.18)],
    [find('Sectional'), V(3.21, 0.62, 4.31)],
    [find('A1 printer'), V(0, 0.44, 0.1)],
  ].map(([root, point], i) => {
    const star = document.createElement('span')
    star.className = 'star'
    star.style.setProperty('--delay', -i * 1.1 + 's')
    $('#glints').appendChild(star)
    return { root, point, star, index: i + 1 }
  })
  let freeView = false,
    hover = null,
    press = null,
    pending = null
  function positionStars() {
    // Bypass the raycaster on every idle frame. Only the initial view needs cues.
    if (state.active || state.motion || freeView) return
    camera.updateMatrixWorld()
    for (const cue of stars) {
      const { root, point, star } = cue
      const v = root.localToWorld(point.clone()).project(camera)
      cue.x = (v.x + 1) / 2
      cue.y = (1 - v.y) / 2
      star.style.left = cue.x * 100 + '%'
      star.style.top = cue.y * 100 + '%'
      star.hidden = false
    }
  }
  function hideStars() {
    for (const { star } of stars) star.hidden = true
  }
  function label(hit) {
    if (hit.root === tree) return 'Put Christmas away'
    if (hit.action)
      return hit.root.children.find((o) => o.isSprite).visible
        ? 'Turn off the lamp'
        : 'Turn on the lamp'
    return titles[hit.index]
  }
  // Restore the exact emissive colour of each surface, including lit screens.
  const glow = new T.Color()
  let hoverStart = 0
  const lit = new Map()
  function preview(hit) {
    if (hover === hit?.root) return
    hover = hit?.root
    hoverStart = performance.now()
    lit.clear()
    tabs.forEach((b, i) => b.toggleAttribute('data-lit', i === hit?.index))
    if (hover)
      hover.traverseVisible((o) => {
        if (!o.material?.emissive) return
        lit.set(o.material, o.material.emissive.clone())
      })
    invalidate()
  }
  function clear() {
    pending = null
    hint.removeAttribute('data-show')
    canvas.removeAttribute('data-target')
    preview(null)
  }
  function update() {
    if (pending && !state.motion) {
      const event = pending
      pending = null
      const hit = atPointer(event)
      if (!hit?.root || hit.index === state.active) clear()
      else {
        preview(hit)
        canvas.setAttribute('data-target', '')
        hint.textContent = label(hit)
        hint.style.left = Math.max(97, Math.min(window.innerWidth - 97, event.clientX)) + 'px'
        hint.style.top = (event.clientY < 65 ? event.clientY + 60 : event.clientY - 16) + 'px'
        hint.setAttribute('data-show', '')
      }
    }
    // Apply the highlight only for this render, never to cloned transition poses.
    if (!lit.size) return
    const strength = reduced ? 1 : T.MathUtils.smoothstep(performance.now() - hoverStart, 0, 180)
    glow.setHex(0xffaf54).multiplyScalar(0.19 * strength)
    for (const [m, c] of lit) m.emissive.copy(c).add(glow)
  }
  function afterRender() {
    for (const [m, c] of lit) m.emissive.copy(c)
  }
  function select(index) {
    if (index !== state.active || freeView || state.motion) choose(index)
  }
  function navigate(index) {
    clear()
    hideStars()
    freeView = false
    document.body.toggleAttribute('data-detail', index !== 0)
    note.textContent = notes[index]
    if (index !== state.active && !reduced)
      note.animate(
        [
          { opacity: 0, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420, delay: 260, fill: 'backwards' },
      )
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === index))
  }
  function manual() {
    freeView = true
    hideStars()
    clear()
    if (state.motion) state.motion.manual = true
  }
  function moved(e) {
    return Math.hypot(e.clientX - press.x, e.clientY - press.y) > 7
  }
  canvas.addEventListener('pointerdown', (e) => {
    clear()
    press = e.isPrimary && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null
    if (!press) manual()
  })
  canvas.addEventListener('pointermove', (e) => {
    if (press) {
      if (press.id !== e.pointerId || moved(e)) {
        press = null
        manual()
      }
    } else if (!e.buttons && e.pointerType !== 'touch' && !state.motion) {
      pending = e
      invalidate()
    }
  })
  canvas.addEventListener('pointercancel', () => {
    press = null
    clear()
  })
  canvas.addEventListener('pointerleave', clear)
  canvas.addEventListener('wheel', manual, { passive: true })
  canvas.addEventListener('pointerup', (e) => {
    const tap = press && press.id === e.pointerId && !moved(e)
    press = null
    if (!tap || state.motion) return
    const hit = atPointer(e)
    if (hit?.action) hit.action()
    else if (hit?.index) select(hit.index)
    else if (!hit || !hit.root) select(0)
  })
  const roots = [null, desk, nook, find('Sectional'), find('A1 printer')]
  tabs.forEach((b, i) => {
    b.onclick = () => select(i)
    b.onpointerenter = (e) => {
      if (e.pointerType === 'mouse' && i !== state.active && i && !state.motion)
        preview({ root: roots[i], index: i })
    }
    b.onpointerleave = clear
  })
  $('#home').onclick = $('#back').onclick = () => select(0)
  season.onchange = () => {
    rebuild()
    choose(state.active, true)
  }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (e.key !== 'Escape' && !step) return
    e.preventDefault()
    const next = step ? (state.active + step + tabs.length) % tabs.length : 0
    if (tabs.includes(e.target)) tabs[next].focus()
    select(next)
  })
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Prague',
    hour: '2-digit',
    minute: '2-digit',
  })
  function showTime() {
    $('time').textContent = clock.format(new Date())
    window.setTimeout(showTime, 60000 - (Date.now() % 60000))
  }
  showTime()
  return { navigate, update, afterRender, positionStars, pick }
}

export { roomInteractions }
