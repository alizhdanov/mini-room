import * as T from 'three'
import { startRoom } from '../src/room.js'
import assert from 'node:assert/strict'
import test from 'node:test'
test('room navigation, visibility and pose continuity', () => {
  const dummy = () =>
    new Proxy(
      {},
      {
        get: (_, key) =>
          String(key).endsWith('Gradient') ? () => ({ addColorStop() {} }) : () => {},
      },
    )
  const element = () => ({
    style: { setProperty() {} },
    setAttribute() {},
    toggleAttribute() {},
    removeAttribute() {},
    appendChild() {},
    animate() {},
    addEventListener() {},
    getContext: dummy,
  })
  const elements = {
    '#christmas': { checked: false },
    main: { clientWidth: 1200, clientHeight: 800 },
  }
  for (const selector of ['canvas', '#home', '#back', '#note', '#hint', '#glints', 'time'])
    elements[selector] = element()
  elements.canvas.addEventListener = (name, handler) => (elements.canvas[name] = handler)
  elements.canvas.getBoundingClientRect = () => ({
    left: 0,
    top: 88,
    width: elements.main.clientWidth,
    height: elements.main.clientHeight,
  })
  elements['#glints'].children = []
  elements['#glints'].appendChild = (e) => elements['#glints'].children.push(e)
  const document = {
    body: element(),
    querySelector: (s) => elements[s] ?? null,
    querySelectorAll: () => Array.from({ length: 5 }, element),
    createElement: element,
  }
  Object.assign(globalThis, {
    document,
    window: { addEventListener() {}, setTimeout() {} },
    devicePixelRatio: 1,
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame() {},
  })
  class OrbitControls {
    target = new T.Vector3()
    addEventListener() {}
    update() {}
  }
  const renderer = { shadowMap: {}, setPixelRatio() {}, setSize() {} }
  const V = (...v) => new T.Vector3(...v)
  const canvas = elements.canvas,
    season = elements['#christmas']
  const {
    state,
    scene,
    camera,
    controls,
    room,
    resize,
    choose,
    transition,
    idle,
    applyCutaway,
    coverage,
    outgoing,
    pool,
    body,
    head,
    bookcase,
    tv,
    shell,
    cup,
    book,
    gamepad,
    chairs,
    joint,
    find,
  } = startRoom(renderer, OrbitControls)
  for (const [width, height] of [
    [1200, 800],
    [390, 635],
  ]) {
    Object.assign(document.querySelector('main'), { clientWidth: width, clientHeight: height })
    resize()
    for (const xmas of [false, true]) {
      season.checked = xmas
      season.onchange()
      for (const i of [0, 1, 2, 3, 4, 0]) {
        choose(i)
        const start = state.motion.start
        for (const ms of [0, 240, 675, 900, 1350]) {
          transition(start + ms)
          const total =
            coverage.value + [...outgoing.values()].reduce((sum, l) => sum + l.mask.value, 0)
          assert.ok(Math.abs(total - 1) < 1e-6)
          if (ms === 675 && state.motion.change) assert.ok(Math.abs(coverage.value - 0.5) < 1e-6)
          if (ms === 1350) assert.equal(coverage.value, 1)
          idle(ms / 1000)
          scene.updateMatrixWorld()
          assert.ok(Number.isFinite(camera.position.x))
        }
        applyCutaway()
        camera.lookAt(controls.target)
        camera.updateMatrixWorld()
        if (i === 0) {
          // OrbitControls is stubbed here, so project again after the camera looks at its target.
          room.positionStars()
          const stars = document.querySelector('#glints').children
          assert.equal(stars.length, 4)
          for (const [j, star] of stars.entries()) {
            assert.equal(star.hidden, false)
            const hit = room.pick(
              parseFloat(star.style.left) / 50 - 1,
              1 - parseFloat(star.style.top) / 50,
            )
            assert.equal(
              hit?.index,
              j + 1,
              'Wrong destination for sparkle ' + j + ' at ' + width + 'px, Christmas ' + xmas,
            )
          }
          assert.equal(room.pick(-0.98, 0.97), null)
        }
        const projected = head.getWorldPosition(V()).project(camera)
        assert.ok(
          Math.max(Math.abs(projected.x), Math.abs(projected.y)) < 0.94,
          'Head outside frame at ' + i,
        )
        assert.equal(bookcase.visible, camera.position.z < 5.46)
        assert.ok(tv.material.emissiveMap)
        assert.equal(shell.getObjectsByProperty('name', 'Prague at dusk').length, 24)
        assert.equal(cup.visible, i === 0)
        const meshes = []
        scene.traverseVisible((o) => {
          if (o.isMesh) meshes.push(o)
        })
        for (const target of [
          head,
          book.visible ? book : gamepad.visible ? gamepad : joint('Torso'),
        ]) {
          const ray = new T.Raycaster(
            camera.position,
            target.getWorldPosition(V()).sub(camera.position).normalize(),
          )
          const hit = ray.intersectObjects(meshes, false)[0]
          let parent = hit?.object
          while (parent && parent !== body && parent.parent !== scene) parent = parent.parent
          assert.equal(parent === body, true, 'Blocked ' + target.name + ' at activity ' + i)
        }
        assert.equal(pool.amount.value, i ? 1 : 0)
        if (i === 4) {
          const printer = find('A1 printer')
          for (const y of [0.48, 0.64, 0.99]) {
            const ray = new T.Raycaster(
              camera.position,
              V(0.33, y, 3.545).sub(camera.position).normalize(),
            )
            let hit = ray.intersectObjects(meshes, false)[0]?.object
            while (hit && hit !== printer) hit = hit.parent
            assert.ok(hit, 'Printer blocked at ' + y)
          }
        }
        assert.equal(state.active, i)
        assert.equal(book.visible, i === 2)
        assert.equal(gamepad.visible, i === 3)
        assert.equal(joint('Knit').visible, xmas)
        assert.ok(Math.abs(new T.Box3().setFromObject(body, true).min.y) < 0.001)
        if (i === 2) {
          const chair = chairs[xmas ? 0 : 1]
          assert.ok(body.position.clone().setY(0).distanceTo(chair.getWorldPosition(V())) < 0.001)
        }
        if (i < 4)
          for (const s of [-1, 1]) {
            const elbow = joint('Shoulder ' + s).getObjectByName('Elbow')
            const hand = elbow.localToWorld(V(0, -0.319, 0))
            const prop =
              i === 0 ? cup : i === 1 ? find('Mechanical keyboard') : i === 2 ? book : gamepad
            const gap = new T.Box3().setFromObject(prop, true).distanceToPoint(hand)
            assert.ok(gap < 0.06, 'hand gap ' + gap + ' at ' + i)
          }
      }
      // Check all directed camera moves, including jumps over adjacent activities.
      for (let a = 0; a < 5; a++)
        for (let b = 0; b < 5; b++) {
          if (a === b) continue
          choose(a, true)
          transition(state.motion.start)
          choose(b)
          const start = state.motion.start
          for (let ms = 0; ms <= 1350; ms += 75) {
            transition(start + ms)
            camera.lookAt(controls.target)
            camera.updateMatrixWorld()
            const inFrame = [body, outgoing.get(a)?.copy].some((pose) => {
              if (!pose?.visible) return false
              return ['Head', 'Torso'].some((name) => {
                const v = pose.getObjectByName(name).getWorldPosition(V()).project(camera)
                return Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) <= 1
              })
            })
            assert.ok(
              inFrame,
              'Both poses outside frame ' + a + ' → ' + b + ' at ' + ms + 'ms, width ' + width,
            )
          }
        }
    }
  }
  choose(0, true)
  transition(state.motion.start)
  camera.lookAt(controls.target)
  room.positionStars()
  const printerCue = document.querySelector('#glints').children[3]
  const touch = {
    button: 0,
    pointerId: 1,
    isPrimary: true,
    pointerType: 'touch',
    clientX: parseFloat(printerCue.style.left) * 3.9 + 16,
    clientY: 88 + parseFloat(printerCue.style.top) * 6.35,
  }
  canvas.pointerdown(touch)
  canvas.pointermove({ ...touch, clientX: touch.clientX + 10 })
  canvas.pointerup(touch)
  assert.equal(state.active, 0, 'A drag ending on the printer selected Make')
  choose(0, true)
  transition(state.motion.start)
  canvas.pointerdown(touch)
  canvas.pointerdown({ ...touch, isPrimary: false, pointerId: 2 })
  canvas.pointerup(touch)
  assert.equal(state.active, 0, 'A pinch selected Make')
  choose(0, true)
  transition(state.motion.start)
  canvas.pointerdown(touch)
  canvas.pointerup(touch)
  assert.equal(state.active, 4, 'The printer needs a finger-sized tap area')
  choose(0, true)
  transition(state.motion.start)
  choose(1)
  transition(state.motion.start + 300)
  const midway = coverage.value
  assert.ok(midway > 0 && midway < 1)
  choose(3)
  transition(state.motion.start)
  assert.equal(outgoing.get(1).mask.value, midway)
  transition(state.motion.start + 675)
  assert.ok(body.visible && outgoing.size === 2)
  transition(state.motion.start + 1350)
  assert.equal(state.active, 3)
  assert.equal(outgoing.size, 0)
  assert.equal(coverage.value, 1)
})
