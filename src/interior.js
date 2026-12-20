import { readingCorner } from './models/nook.js'
import { workspace } from './models/workspace.js'
import { makePrinter } from './models/printer.js'
import { lounge } from './models/lounge.js'
import { bayDetails } from './models/seasons.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mesh, rod } from './models/parts.js'
import { prague, picture, decorateWall, dressRoom, sketch, bloom } from './models/finishes.js'

export function createInterior(canvas, renderer, Controls) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.01, 60)
  const controls = new Controls(camera, canvas)
  controls.enablePan = false
  scene.add(new T.HemisphereLight(0xffdeee, 0x927cbd, 0.93))
  const sun = new T.DirectionalLight(0xffdcaf, 1.3)
  sun.position.set(4, 7, 5)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -5, right: 5, bottom: -5, top: 5, near: 0.1, far: 16 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.007
  sun.shadow.bias = -0.00015
  sun.shadow.radius = 3.5
  sun.target.position.set(1.7, 1, 2.5)
  scene.add(sun, sun.target)
  function glow(color, power, x, y, z) {
    const light = new T.PointLight(color, power, 5)
    light.position.set(x, y, z)
    scene.add(light)
  }
  glow(0xff9448, 3.55, 2.72, 1.81, 0.9)
  glow(0x536dff, 3.67, 0.56, 1.88, 0.34)
  glow(0xff7198, 0.82, 1.6, 1.75, 3.85)
  const shell = new T.Group()
  scene.add(shell)
  const nook = readingCorner()
  scene.add(nook)
  const arrange = bayDetails(scene, nook, shell)
  const desk = workspace()
  desk.rotation.y = -Math.PI / 2
  desk.position.set(3.32, 0, 0.88)
  scene.add(desk)
  scene.add(lounge())
  const printer = makePrinter()
  printer.position.set(0.326, 0, 3.545)
  printer.rotation.y = Math.PI / 2
  scene.add(printer)
  glow(0xffad48, 0.62, 3.44, 1.3, 0.8)
  const plaster = 0xd3b1bc,
    trim = 0xffe6c6,
    wood = 0xb75c2f

  // A four-to-one parquet bond. The two orientations interlock on an eight-unit repeat.
  function parquet(outline) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 1536
    const c = tile.getContext('2d')
    c.fillStyle = '#844027'
    c.fillRect(0, 0, 1536, 1536)
    c.save()
    c.translate(768, 768)
    c.rotate(Math.PI / 4)
    c.scale(24, 24)
    let seed = 73
    function board(x, y, w, h) {
      seed = (seed * 16807) % 2147483647
      c.fillStyle = ['#d79257', '#ce834b', '#db925c', '#cb7844', '#e49f63'][seed % 5]
      c.fillRect(x + 0.023, y + 0.023, w - 0.046, h - 0.046)
      c.fillStyle = '#ffdfa357'
      c.fillRect(x + 0.023, y + 0.023, w - 0.046, 0.043)
      for (let i = 0; i < 11; i++) {
        seed = (seed * 16807) % 2147483647
        c.fillStyle = i % 2 ? '#6325241c' : '#fff0c52b'
        const a = (seed % 411) / 420,
          b = (seed % 121) / 160
        if (w > h) c.fillRect(x + b * 4, y + a, 1, 0.028)
        else c.fillRect(x + a, y + b * 4, 0.028, 1)
      }
    }
    for (let y = -55; y <= 55; y++)
      for (let x = (y % 8) - 56; x < 56; x += 8) {
        board(x, y, 4, 1)
        board(x + 4, y - 3, 1, 4)
      }
    c.restore()
    c.scale(192, 192)
    c.translate(1, 1)
    c.beginPath()
    for (const a of outline) c.lineTo(a.x, a.y)
    c.closePath()
    c.clip()
    c.shadowColor = '#492057a8'
    c.shadowBlur = 42
    c.strokeStyle = '#5b326c55'
    c.lineWidth = 0.045
    c.stroke()
    const map = new T.CanvasTexture(tile)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    map.repeat.set(0.125, 0.125)
    map.offset.set(0.125, 0.125)
    map.flipY = false
    return map
  }
  const walls = []
  // x runs right and z runs down the sketch. All geometry is in metres.
  function build(festive) {
    const maps = new Set()
    shell.traverse((o) => {
      if (o.material?.map) maps.add(o.material.map)
      if (o.material?.emissiveMap) maps.add(o.material.emissiveMap)
    })
    for (const texture of maps)
      if (texture !== bloom.map && texture !== dressRoom.wood) texture.dispose()
    shell.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    shell.clear()
    walls.length = 0
    const d = 0.35
    const bay = new T.CurvePath()
    const v = (x, z) => new T.Vector2(x, z)
    bay.add(new T.QuadraticBezierCurve(v(0, 2.56), v(-d, 2.3), v(-d, 1.87)))
    bay.add(new T.CubicBezierCurve(v(-d, 1.87), v(-d, 0.65 - d), v(0.65 - d, -d), v(1.94, -d)))
    bay.add(new T.QuadraticBezierCurve(v(1.94, -d), v(2.36, -d), v(2.63, 0)))
    const pts = Array.from({ length: 37 }, (_, i) => bay.getPoint(i / 36))
    const mid = pts[18]
    const tangent = pts[19].clone().sub(pts[17]).normalize()
    nook.rotation.y = -Math.atan2(tangent.y, tangent.x)
    nook.position.set(mid.x - 0.81 * tangent.y, 0, mid.y + 0.81 * tangent.x)

    arrange(pts, d, festive)
    const outline = [...pts, v(3.78, 0), v(3.78, 5.46), v(0, 5.46)]
    const sky = prague(festive)
    const floor = new T.Mesh(
      new T.ExtrudeGeometry(new T.Shape(outline), {
        depth: 0.155,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.065,
        bevelSegments: 5,
      }),
      new T.MeshStandardMaterial({ color: wood }),
    )
    floor.rotation.x = Math.PI / 2
    floor.position.y = -0.048
    const surface = new T.Mesh(
      new T.ShapeGeometry(new T.Shape(outline)),
      new T.MeshStandardMaterial({ map: parquet(outline), side: T.DoubleSide }),
    )
    surface.rotation.x = Math.PI / 2
    surface.receiveShadow = true
    shell.add(floor, surface)
    const band = new T.Mesh(
      new T.ExtrudeGeometry(new T.Shape(outline), {
        depth: 0.018,
        bevelThickness: 0.003,
        bevelSize: 0.068,
        bevelSegments: 2,
      }),
      new T.MeshStandardMaterial({ color: 0xf9ad5e }),
    )
    band.rotation.x = Math.PI / 2
    band.position.y = -0.071
    shell.add(band)
    function wall(a, b, kind, i) {
      const g = new T.Group(),
        delta = b.clone().sub(a),
        L = delta.length()
      g.position.set(a.x, 0, a.y)
      g.rotation.y = -Math.atan2(delta.y, delta.x)
      shell.add(g)
      walls.push({ g, n: new T.Vector3(-delta.y, 0, delta.x).normalize() })
      function box(x, w, y, h, color, depth = 0.14, z = -depth / 2) {
        const mesh = new T.Mesh(
          new RoundedBoxGeometry(w, h, depth, 2, Math.min(0.014, w * 0.12)),
          new T.MeshStandardMaterial({ color, roughness: 0.72 }),
        )
        mesh.position.set(x + w / 2, y + h / 2, z)
        mesh.receiveShadow = true
        g.add(mesh)
        return mesh
      }
      if (kind === 'radiator') {
        // Each straight panel follows the chord of one outer sash.
        g.name = 'radiator'
        const pitch = L / 18
        box(0, L, 0.14, 0.56, 0xd3c2e6, 0.09, 0.08)
        for (let j = 0; j < 18; j++)
          box((j + 0.12) * pitch, 0.76 * pitch, 0.16, 0.52, trim, 0.04, 0.13)
        for (const y of [0.14, 0.67]) box(0, L, y, 0.03, trim, 0.12, 0.095)
        return
      }
      if (kind === 'window') {
        box(-0.01, L + 0.02, 0, 0.84, plaster)
        box(-0.01, L + 0.02, 2.48, 0.52, plaster)
        const pane = picture(g, 'Prague at dusk', sky, L + 0.003, 1.64, L / 2, 1.66, -0.083, 1.14)
        const uv = pane.geometry.attributes.uv
        for (let j = 0; j < uv.count; j++) uv.setX(j, (i - 6 + uv.getX(j)) / 24)
        for (const y of [0.84, 2.41]) box(-0.004, L + 0.008, y, 0.07, trim, 0.12)
        for (const y of [1.32, 1.93]) box(-0.002, L + 0.004, y, 0.024, 0xffddb5, 0.042, -0.052)
        if (i % 4 === 2) box(-0.022, 0.044, 0.84, 1.64, trim, 0.1)
        if (i % 8 === 6) box(-0.036, 0.072, 0.84, 1.64, trim, 0.14)
        if (i === 29) box(L - 0.06, 0.06, 0.84, 1.64, trim, 0.12)
        box(-0.006, L + 0.012, 0.79, 0.06, 0xc17b48, 0.255, -0.026)
      } else if (kind === 'door') {
        box(0, L, 2.13, 0.87, plaster)
        for (const x of [0, 0.93]) box(x, 0.13, 0, 2.13, trim, 0.19, -0.065)
        box(0.13, 0.8, 2, 0.13, trim, 0.19, -0.065)
        box(0.13, 0.8, 0, 2, 0xb87a59, 0.065, -0.033)
        for (const y of [0.14, 1.02]) box(0.205, 0.65, y, 0.8, 0xd3936b, 0.024, 0.012)
        box(0.684, 0.17, 0.94, 0.045, 0xffb335, 0.045, 0.089)
        box(0.828, 0.045, 0.94, 0.045, 0xffb335, 0.094, 0.047)
      } else box(-0.01, L + 0.02, 0, 3, plaster)
      if (i >= 4 && i < 32) {
        box(-0.012, L + 0.024, 2.68, 0.125, 0x99512c, 0.22, 0.077)
        box(-0.01, L + 0.02, 2.675, 0.023, 0xffb763, 0.22, 0.082)
        if (i < 8 || i >= 28)
          for (let j = 0; j < 2; j++) {
            const pleat = rod(
              g,
              j ? 0xf9d2b9 : 0xe9bba5,
              [((j + 0.5) * L) / 2, 0.085, 0.11],
              [((j + 0.5) * L) / 2, 2.685, 0.1],
              L * 0.42,
              L * 0.31,
            )
            pleat.scale.z = 1.35
            pleat.castShadow = false
          }
      }
      if (kind !== 'window' && i === undefined) {
        box(-0.004, L + 0.008, 2.94, 0.075, 0xb06940, 0.19, -0.05)
        box(0, L, 2.872, 0.052, 0xcd8350, 0.055, 0.018)
        decorateWall(g, a.x, a.y, L)
      }
      if (i !== undefined && kind !== 'radiator')
        box(-0.006, L + 0.012, 2.94, 0.075, 0xb06940, 0.19, -0.05)
      if (kind !== 'door') box(0, L, 0, 0.085, trim, 0.02, 0.01)
    }
    for (let i = 0; i < 36; i++) wall(pts[i], pts[i + 1], i >= 6 && i < 30 ? 'window' : 'solid', i)
    wall(pts[6], pts[14], 'radiator')
    wall(pts[22], pts[30], 'radiator')
    wall(pts[36], v(3.78, 0))
    wall(v(3.78, 0), v(3.78, 2.15))
    wall(v(3.78, 2.15), v(3.78, 3.21), 'door')
    wall(v(3.78, 3.21), v(3.78, 5.46))
    wall(v(3.78, 5.46), v(0, 5.46))
    wall(v(0, 5.46), pts[0])
  }
  return { scene, camera, controls, sun, shell, nook, desk, walls, build }
}
