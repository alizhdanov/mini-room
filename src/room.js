import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { makeAli } from './models/ali.js'
import { attachProps } from './models/props.js'
import { createInterior } from './interior.js'
import { roomInteractions } from './interactions.js'
import * as T from 'three'
import { group } from './models/parts.js'
import { contact, dressRoom, bloom } from './models/finishes.js'

export function startRoom(renderer, Controls = OrbitControls) {
  const $ = (s) => document.querySelector(s)
  const canvas = $('canvas'),
    season = $('#christmas')
  const { scene, camera, controls, sun, shell, nook, desk, walls, build } = createInterior(
    canvas,
    renderer,
    Controls,
  )
  build(season.checked)
  const V = (...v) => new T.Vector3(...v)
  const find = (name) => scene.getObjectByName(name)
  const ali = makeAli(),
    body = ali.root
  scene.add(body)
  const joint = (name) => body.getObjectByName(name)
  const head = joint('Head'),
    office = find('Task chair')
  const chairs = nook.children.filter((o) => o.name === 'Armchair')
  const { book, cup, gamepad } = attachProps(body)
  dressRoom(scene)
  const bookcase = find('Bookcase')
  const tv = find('TV screen')
  const shoeShadows = [-1, 1].map((s) => ({
    shoe: joint('Hip ' + s).getObjectByName('Slipper'),
    shadow: contact(scene, 0, 0.005, 0, 0.39, 0.56, 0.9),
  }))
  const tvLight = new T.PointLight(0xac58ff, 0.82, 3.8, 1)
  tvLight.position.set(0.66, 1.05, 4.52)
  scene.add(tvLight)
  const steamPlumes = []
  for (const mug of [
    desk.getObjectByName('Espresso'),
    find('Coffee table').getObjectByName('Espresso'),
  ]) {
    for (let i = 0; i < 3; i++) steamPlumes.push(bloom(mug, 0, 0.13, 0, 0.1, 0xffedda, 0))
  }
  const fairyLights = []
  find('Fir').traverse((o) => {
    if (o.isSprite) fairyLights.push(o)
  })
  const printHead = find('Print head'),
    guide = find('Filament guide')
  const baseLights = []
  scene.traverse((o) => {
    if (o.isLight) baseLights.push([o, o.intensity])
  })
  const focus = new T.PointLight(0xffcd92, 0, 2.95, 1)
  scene.add(focus)
  // Attenuate even self-lit surfaces outside the activity, in linear colour space.
  const pool = { center: { value: V() }, amount: { value: 0 }, width: { value: 1 } }
  function dimRoom(shader) {
    Object.assign(shader.uniforms, {
      poolCenter: pool.center,
      poolAmount: pool.amount,
      poolWidth: pool.width,
    })
    shader.fragmentShader =
      'uniform vec3 poolCenter; uniform float poolAmount, poolWidth;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   vec3 roomPos = cameraPosition + (vec4(-vViewPosition,0.0)*viewMatrix).xyz;
   vec3 delta = (roomPos - poolCenter) / vec3(poolWidth,1.3,1.0);
   float falloff = smoothstep(0.72,2.2,length(delta));
   vec3 night = vec3(.006,.0028,.012) + outgoingLight * vec3(.30,.23,.47);
   // Ground bounce falls off at floor level and along the wall junctions.
   float baseShade = 0.63 + 0.37 * smoothstep(0.0,0.44,roomPos.y);
   float corner = min(min(roomPos.x,3.78-roomPos.x),min(roomPos.z,5.46-roomPos.z));
   float floorShade = 0.7 + 0.3 * smoothstep(0.0,0.44,corner);
   outgoingLight *= mix(baseShade, floorShade, 1.0-smoothstep(0.0,0.03,abs(roomPos.y)));
   float rim = pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);
   outgoingLight += rim * vec3(.072,.041,.084) * smoothstep(.1,1.0,roomPos.y);
   outgoingLight = mix(outgoingLight, night, poolAmount*falloff);
   #include <opaque_fragment>`,
      )
  }
  function shadeRoom(root) {
    root.traverse((o) => {
      if (o.material?.isMeshStandardMaterial) o.material.onBeforeCompile = dimRoom
    })
  }
  shadeRoom(scene)
  // Feathered light around the physical source, occluded by foreground objects.
  const pixels = new Uint8Array(128 * 128 * 4)
  for (let i = 0; i < 128 * 128; i++) {
    const r = Math.hypot((i % 128) - 63.5, Math.floor(i / 128) - 63.5) / 64
    pixels.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r * r) ** 4)], i * 4)
  }
  const haze = new T.DataTexture(pixels, 128, 128)
  haze.magFilter = T.LinearFilter
  haze.needsUpdate = true
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: haze,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  halo.scale.setScalar(1.48)
  scene.add(halo)
  // Use one coverage mask across all body parts, including the props.
  // Keeping depth writes prevents the back of the head showing through the face.
  const coverage = { value: 1 }
  function dissolve(shader, mask = coverage) {
    dimRoom(shader)
    shader.uniforms.coverage = mask
    // Give the fading character some fill when the moving lamp is between activities.
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
   float fill = 4.0 * coverage * (1.0 - coverage) * poolAmount;
   outgoingLight += diffuseColor.rgb * fill * 0.52;
   #include <opaque_fragment>`,
    )
    shader.fragmentShader =
      'uniform float coverage;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
  #include <clipping_planes_fragment>
  if (coverage < 1.0) {
   float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
   if (grain >= coverage) discard;
  }`,
      )
  }
  body.traverse((o) => {
    if (o.material) o.material.onBeforeCompile = (shader) => dissolve(shader, coverage)
  })
  function fade(alpha) {
    coverage.value = alpha
    body.visible = alpha > 0
  }
  const spine = group(body, 'Spine', 0, 0.82, 0)
  for (const part of [...body.children]) {
    if (
      part === head ||
      part.name === 'Torso' ||
      part.name.startsWith('Shoulder ') ||
      (part.isMesh && part.position.y > 1.3)
    ) {
      spine.add(part)
      part.position.y -= 0.82
    }
  }
  const tabs = [...document.querySelectorAll('nav button')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const down = V(0, -1, 0)
  let active = 0,
    motion,
    dirty = true
  // Solve a two-link arm in character space, bending the elbow down and out.
  function reach(s, target) {
    const arm = joint('Shoulder ' + s),
      elbow = arm.children.find((c) => c.name === 'Elbow')
    target.y -= spine.position.y
    const axis = target.clone().sub(arm.position)
    const length = Math.min(0.583, axis.length())
    axis.normalize()
    const along = (length * length + 0.265 ** 2 - 0.319 ** 2) / (2 * length)
    const bend = V(0.54 * s, -1, 0)
    bend.addScaledVector(axis, -bend.dot(axis)).normalize()
    const upper = axis
      .multiplyScalar(along)
      .addScaledVector(bend, Math.sqrt(Math.max(0, 0.265 ** 2 - along ** 2)))
    const lower = target.clone().sub(arm.position).sub(upper)
    arm.quaternion.setFromUnitVectors(down, upper.normalize())
    elbow.quaternion.setFromUnitVectors(
      down,
      lower.normalize().applyQuaternion(arm.quaternion.clone().invert()),
    )
  }
  function pose(i) {
    active = i
    spine.rotation.x = i === 4 ? 0.155 : 0
    const chair = chairs[season.checked ? 0 : 1]
    office.rotation.y = i === 1 ? 0 : 0.27
    office.position.z = i === 1 ? 0.71 : 0.77
    body.position.set(1.65, 0, 2.38)
    body.rotation.y = 0.12
    if (i === 1) {
      body.position.copy(office.getWorldPosition(V()))
      body.rotation.y = Math.PI / 2
    }
    if (i === 2) {
      body.position.copy(chair.getWorldPosition(V()))
      body.quaternion.copy(chair.getWorldQuaternion(new T.Quaternion()))
    }
    if (i === 3) {
      body.position.set(3.19, 0, 4.23)
      body.rotation.y = -1.65
    }
    if (i === 4) {
      body.position.set(1.06, 0, 3.57)
      body.rotation.y = -Math.PI / 2
    }
    const hip = [0.795, 0.612, 0.566, 0.55, 0.795][i]
    body.position.y = hip - 0.795
    cup.visible = i === 0
    book.visible = i === 2
    gamepad.visible = i === 3
    for (const s of [-1, 1]) {
      const leg = joint('Hip ' + s)
      leg.rotation.x = -Math.acos(T.MathUtils.clamp((hip - 0.411) / 0.384, 0, 1))
      leg.getObjectByName('Knee').rotation.x = -leg.rotation.x
      const arm = joint('Shoulder ' + s)
      arm.rotation.set(i === 4 ? 0.12 : 0, 0, s * 0.132)
      arm.getObjectByName('Elbow').rotation.set(-0.24, 0, 0)
      if (i === 0) reach(s, V(s * 0.105 - 0.009, 1.075, 0.335))
      if (i === 2) reach(s, V(s * 0.149, 1.084, 0.378))
      if (i === 3) reach(s, V(s * 0.095, 0.988, 0.346))
    }
    ali.dress(season.checked)
    idle(0)
  }
  function idle(t) {
    const phase = reduced ? 0 : t
    const breath = Math.sin(phase * 1.6)
    spine.position.y = 0.82 + 0.0035 * breath
    head.position.y = 0.715 + 0.002 * breath
    for (const [i, plume] of steamPlumes.entries()) {
      const rise = (phase * 0.43 + i / 3) % 1
      plume.position.set(0.033 * Math.sin(rise * 5 + i) * rise, 0.11 + 0.217 * rise, 0)
      plume.scale.set(0.045 + rise * 0.04, 0.12 + rise * 0.054, 1)
      plume.material.opacity = reduced ? 0 : 0.18 * Math.sin(Math.PI * rise)
    }
    if (season.checked)
      for (const [i, bulb] of fairyLights.entries())
        bulb.material.opacity = 0.68 + 0.28 * Math.sin(phase * 2.7 + i * 19)
    head.rotation.set(
      [-0.22, 0.048, 0.184, 0.04, 0.16][active] + 0.016 * breath,
      0.036 * Math.sin(phase),
      0.016 * Math.cos(phase * 0.94),
    )
    if (active === 1)
      for (const s of [-1, 1])
        reach(s, V(s * 0.093, 0.995 + 0.009 * Math.sin(phase * 12 + s), 0.44))
    gamepad.rotation.z = 0.057 * Math.sin(phase * 2)
    book.rotation.x = 0.65 + 0.024 * Math.sin(phase)
    printHead.position.x = active === 4 ? 0.039 * Math.sin(phase * 2) : 0
    guide.morphTargetInfluences[0] = printHead.position.x / 0.05
  }
  function framing(i) {
    const c = chairs[season.checked ? 0 : 1].getWorldPosition(V())
    const target = [
      V(1.78, 1.16, 2.61),
      V(2.95, 1.04, 0.84),
      c.add(season.checked ? V(0.05, 1.105, -0.54) : V(-0.16, 1.025, 0.04)),
      V(1.925, 0.84, 4.28),
      V(0.77, 0.91, 3.55),
    ][i]
    const offset = [
      V(0.037, 0.646, 1),
      V(-0.48, 0.5, 1),
      season.checked ? V(1, 0.43, 0.48) : V(0.93, 0.36, 1),
      V(0.48, 0.54, -1),
      V(0.14, 0.55, -1),
    ][i]
    // On portrait screens fit the width of each activity, including the TV opposite the sofa.
    const span = [0.75, 0.93, season.checked ? 1.21 : 0.9, 1.22, 0.83][i]
    const radius =
      [18.4, 6.93, season.checked ? 7.76 : 7.42, 9.43, 6.7][i] * Math.max(1, span / camera.aspect)
    return {
      target,
      sph: new T.Spherical().setFromVector3(offset.normalize().multiplyScalar(radius)),
    }
  }
  function lighting(i) {
    const p = [
      V(1.14, 2.32, 3.37),
      V(3.07, 1.67, 0.88),
      chairs[season.checked ? 0 : 1].getWorldPosition(V()).add(V(0.52, 1.85, 0.45)),
      V(2.28, 1.39, 4.32),
      V(0.63, 1.39, 3.03),
    ][i]
    const source = [
      V(1.65, 1.15, 2.7),
      V(3.47, 1.13, 0.79),
      p.clone().add(V(-0.36, -0.94, -0.13)),
      V(0.31, 0.9, 4.48),
      V(0.42, 0.64, 3.54),
    ][i]
    const center = [
      p,
      V(3.08, 0.94, 0.85),
      p.clone().add(V(-0.45, -1, -0.28)),
      V(1.92, 0.88, 4.23),
      V(0.76, 0.91, 3.55),
    ][i]
    return {
      p,
      source,
      center,
      color: new T.Color([0xffce96, 0xffbf7c, 0xffb963, 0xb488ff, 0x78edff][i]),
      power: [1.46, 2.35, 2.9, 3.75, 1.85][i],
    }
  }
  // Keep the previous pose in place until the new one has faded in.
  // Interrupted fades retain their current weights, even when reversing direction.
  const outgoing = new Map()
  function keepPose() {
    const copy = body.clone()
    const mask = { value: coverage.value }
    copy.traverse((o) => {
      if (!o.material) return
      o.material = o.material.clone()
      o.material.onBeforeCompile = (shader) => dissolve(shader, mask)
      o.castShadow = false
    })
    scene.add(copy)
    outgoing.set(active, { copy, mask })
  }
  function release(i) {
    const layer = outgoing.get(i)
    if (!layer) return
    scene.remove(layer.copy)
    layer.copy.traverse((o) => o.material?.dispose())
    outgoing.delete(i)
  }
  function choose(i, instant = false) {
    room.navigate(i)
    const from = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
    const dest = framing(i)
    dest.sph.theta =
      from.theta +
      Math.atan2(Math.sin(dest.sph.theta - from.theta), Math.cos(dest.sph.theta - from.theta))
    // Swing past the open side of the room on the way between the sofa and the window.
    if (
      !motion &&
      ((active === 2 && i === 3) || (active === 3 && i === 2)) &&
      Math.abs(dest.sph.theta - from.theta) > 2.35
    )
      dest.sph.theta -= Math.sign(dest.sph.theta - from.theta) * Math.PI * 2
    const change = i !== active
    const duration = instant || reduced ? 0 : 1350
    if (!duration) {
      for (const key of outgoing.keys()) release(key)
      pose(i)
      fade(1)
    } else if (change) {
      if (coverage.value > 0) keepPose()
      const inherited = outgoing.get(i)?.mask.value ?? 0
      release(i)
      pose(i)
      fade(inherited)
    }
    for (const layer of outgoing.values()) layer.start = layer.mask.value
    // Pull back on longer moves so furniture cannot hide both poses.
    const distance = controls.target.distanceTo(dest.target)
    const travel =
      change && i !== 0 && pool.amount.value > 0 ? T.MathUtils.smoothstep(distance, 1.35, 3.3) : 0
    motion = {
      i,
      travel,
      opacity: coverage.value,
      change,
      from,
      dest,
      start: performance.now(),
      duration,
      origin: controls.target.clone(),
      light: lighting(i),
      oldPos: focus.position.clone(),
      oldColor: focus.color.clone(),
      oldCenter: pool.center.value.clone(),
      oldWidth: pool.width.value,
      oldAmount: pool.amount.value,
      oldSource: halo.position.clone(),
      oldPower: focus.intensity,
      intensities: baseLights.map(([o]) => o.intensity),
      screen: tv.material.emissiveIntensity,
    }
    dirty = true
  }
  function transition(now) {
    const m = motion
    const t =
      m.duration && now < m.start + m.duration
        ? T.MathUtils.clamp((now - m.start) / m.duration, 0, 1)
        : 1
    const f = t * t * (3 - 2 * t),
      mix = (a, b) => a + (b - a) * f
    const arc = 4 * f * (1 - f) * m.travel
    if (!m.manual) {
      controls.target.lerpVectors(m.origin, m.dest.target, f)
      const a = m.from,
        b = m.dest.sph
      camera.position
        .setFromSphericalCoords(
          mix(a.radius, b.radius) + (4.5 * arc) / Math.min(1, camera.aspect),
          mix(a.phi, b.phi) - 0.28 * arc,
          mix(a.theta, b.theta),
        )
        .add(controls.target)
      controls.update()
    }
    const blend = T.MathUtils.smootherstep(t, 0.06, 0.94)
    fade(m.opacity + (1 - m.opacity) * blend)
    for (const [key, layer] of outgoing) {
      layer.mask.value = layer.start * (1 - blend)
      if (blend === 1) release(key)
    }
    const seated = (m.i === 1 ? coverage.value : 0) + (outgoing.get(1)?.mask.value ?? 0)
    office.rotation.y = 0.27 * (1 - seated)
    office.position.z = 0.77 - 0.06 * seated
    focus.position.lerpVectors(m.oldPos, m.light.p, f)
    focus.color.lerpColors(m.oldColor, m.light.color, f)
    focus.intensity = mix(m.oldPower, m.light.power)
    pool.amount.value = mix(m.oldAmount, m.i ? 1 : 0) * (1 - 0.42 * arc)
    pool.center.value.lerpVectors(m.oldCenter, m.light.center, f)
    pool.width.value = mix(m.oldWidth, m.i === 3 ? 1.95 : 1)
    halo.position.lerpVectors(m.oldSource, m.light.source, f)
    halo.material.color.copy(focus.color)
    halo.material.opacity = 0.29 * pool.amount.value
    baseLights.forEach(([o, power], j) => {
      const scale = !m.i
        ? 1
        : o === tvLight && m.i === 3
          ? 4.2
          : o.isHemisphereLight
            ? 0.61
            : o === sun
              ? 0.54
              : 0.45
      o.intensity = mix(m.intensities[j], power * scale)
    })
    tv.material.emissiveIntensity = mix(m.screen, m.i === 3 ? 1.46 : m.i === 0 ? 0.85 : 0.19)
    for (const { shoe, shadow } of shoeShadows) {
      shoe.getWorldPosition(shadow.position)
      shadow.position.y = 0.005
      shadow.rotation.z = body.rotation.y
      shadow.material.opacity = 0.95 * coverage.value
    }
    if (t === 1) {
      motion = null
      room.positionStars()
    }
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = $('main')
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = 21
    camera.updateProjectionMatrix()
    choose(active, true)
  }
  controls.minDistance = 2
  controls.maxDistance = 80
  controls.maxPolarAngle = 1.54
  controls.addEventListener('change', () => (dirty = true))
  const state = {
    get active() {
      return active
    },
    get motion() {
      return motion
    },
  }
  const room = roomInteractions({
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
    invalidate() {
      dirty = true
    },
    rebuild() {
      build(season.checked)
      dressRoom(shell)
      shadeRoom(shell)
    },
  })
  window.onresize = resize
  camera.position.set(10, 9, 10)
  resize()
  let last = -Infinity
  function applyCutaway() {
    for (const { g, n } of walls) g.visible = n.dot(camera.position.clone().sub(g.position)) > 0
    // The bookshelf sits against the cutaway wall. Hide its back with the wall.
    bookcase.visible = camera.position.z < 5.46
  }
  function tick(now) {
    requestAnimationFrame(tick)
    if (!dirty && !motion && (reduced || now - last < 1000 / 24)) return
    last = now
    if (motion) transition(now)
    idle(now / 1000)
    applyCutaway()
    room.update()
    renderer.render(scene, camera)
    room.afterRender()
    dirty = false
  }
  requestAnimationFrame(tick)
  return {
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
  }
}
