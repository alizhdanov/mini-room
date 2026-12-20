import * as T from 'three'
import { group, mesh, pad, rod, oak, iron, brass } from './parts.js'
import { picture, contact, sketch, bloom } from './finishes.js'

function bayDetails(scene, nook, shell) {
  const white = 0xfff6ff
  const lamp = group(scene, 'Paper lamp')
  pad(lamp, 0x948da8, 0, 0.015, 0, 0.29, 0.03, 0.29, 0.014)
  rod(lamp, iron, [0, 0.03, 0], [0, 0.21, 0], 0.017)
  const shade = pad(lamp, 0xffe6bc, 0, 0.85, 0, 0.235, 1.36, 0.235, 0.018)
  shade.material.emissive.set(0xffbf6a).multiplyScalar(0.62)
  for (let i = 0; i < 27; i++) pad(lamp, 0xffe2b9, 0, 0.2 + i * 0.05, 0, 0.24, 0.005, 0.24, 0.002)
  const light = new T.PointLight(0xffa957, 0.62, 1.7)
  light.position.set(0, 0.84, 0.32)
  bloom(lamp, 0, 0.95, 0.18, 0.72, 0xffac37, 0.29)
  lamp.add(light)
  const board = group(scene, 'Rolling whiteboard', 2.56, 0, 0.235)
  board.rotation.y = -0.16
  for (const x of [-0.24, 0.24])
    for (const z of [-0.175, 0.175]) {
      rod(board, white, [0, 0.37, 0], [x, 0.074, z], 0.013)
      rod(board, iron, [x, 0.032, z], [x, 0.079, z], 0.009)
      rod(board, iron, [x - 0.014, 0.031, z], [x + 0.014, 0.031, z], 0.031)
    }
  rod(board, white, [0, 0.31, 0], [0, 0.63, 0], 0.021)
  pad(board, 0xbdb7d2, 0, 1.14, 0, 0.624, 1.3, 0.036, 0.016)
  const drawing = picture(board, 'Plans', sketch(), 0.596, 1.265, 0, 1.14, 0.023)
  drawing.material.map = drawing.material.emissiveMap
  drawing.material.emissiveIntensity = 0.08
  drawing.material.color.set(0xbdb7bf)
  pad(board, white, 0, 0.502, 0.05, 0.47, 0.022, 0.078, 0.009)
  for (const [i, c] of [0xe85865, 0x574ea9, 0x259c90].entries()) {
    rod(board, c, [-0.14 + i * 0.14, 0.525, 0.05], [-0.015 + i * 0.14, 0.525, 0.05], 0.011)
    rod(
      board,
      c,
      [0.095 + 0.05 * i, 0.605 + 0.025 * i, 0.024],
      [0.095 + 0.05 * i, 0.605 + 0.025 * i, 0.035],
      0.015,
    )
  }
  for (const [i, c] of [0xffba57, 0x62dacc].entries())
    pad(board, c, -0.21 + 0.116 * i, 1.67, 0.026, 0.097, 0.097, 0.004, 0.002).rotation.z = i
      ? 0.09
      : -0.11

  const holiday = group(scene, 'Christmas')
  const tree = group(holiday, 'Fir', 1.18, 0, 1.06)
  rod(tree, oak, [0, 0, 0], [0, 2.02, 0], 0.055, 0.009)
  rod(tree, 0xb66b46, [0, 0, 0], [0, 0.26, 0], 0.16, 0.205)
  contact(tree, 0, 0.006, 0, 1.94, 1.94, 0.76)
  // Layered, scalloped boughs, offset between tiers.
  for (let k = 0; k < 8; k++) {
    const radius = 0.68 - 0.077 * k,
      y = 0.28 + k * 0.206
    const geo = new T.ConeGeometry(radius, 0.54 - k * 0.019, 40, 4)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getX(i), p.getZ(i))
      const wave = Math.cos(10 * a + k * 2.6)
      const f = 1 + 0.09 * wave + 0.045 * Math.sin(3 * a + k)
      p.setXYZ(
        i,
        p.getX(i) * f,
        p.getY(i) - (0.045 * wave * Math.hypot(p.getX(i), p.getZ(i))) / radius,
        p.getZ(i) * f,
      )
    }
    geo.computeVertexNormals()
    // Overlapping sprays give each tier a softer silhouette.
    const sprays = new T.InstancedMesh(
      new T.ConeGeometry(1, 1, 7),
      new T.MeshStandardMaterial({ color: 0xffffff }),
      48,
    )
    const branch = new T.Object3D()
    for (let n = 0; n < 48; n++) {
      const a = (n * Math.PI) / 24 + k * 0.74
      const r = radius * (0.75 + 0.043 * Math.cos(a * 10 + k * 2.6))
      const length = 0.12 + radius * 0.3
      branch.position.set(r * Math.cos(a), y + 0.096 + 0.046 * Math.sin(n * 3.71), r * Math.sin(a))
      branch.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(Math.cos(a), -0.77, Math.sin(a)).normalize(),
      )
      branch.scale.set(length * 0.26, length, length * 0.26)
      branch.updateMatrix()
      sprays.setMatrixAt(n, branch.matrix)
      sprays.setColorAt(n, new T.Color([0x155338, 0x22774a, 0x268259, 0x165545, 0x34945b][n % 5]))
    }
    tree.add(sprays)
    mesh(tree, geo, [0x126455, 0x15766a, 0x228575][k % 3], 0, y + (0.54 - k * 0.019) / 2, 0)
  }
  function bulb(parent, x, y, z, color, r) {
    const b = mesh(parent, new T.SphereGeometry(r, 10, 8), color, x, y, z)
    b.material.emissive.set(color).multiplyScalar(1.7)
    b.castShadow = false
    bloom(parent, x, y, z, r * 12, color, 0.69)
  }
  for (let k = 0; k < 8; k++) {
    const r = 0.68 - 0.077 * k,
      y = 0.28 + k * 0.206
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI * 2 - k * 2.6) / 10
      const radius = r * (1.09 + 0.045 * Math.sin(3 * a + k))
      const x = radius * Math.sin(a),
        z = radius * Math.cos(a)
      bulb(tree, x, y - 0.045, z, 0xffb653, 0.017)
      if ((j + k) % 2 === 0) {
        rod(tree, brass, [x, y - 0.05, z], [x, y - 0.105, z], 0.005)
        mesh(
          tree,
          new T.SphereGeometry(0.041, 16, 12),
          [brass, 0xdc274a, 0xffeee0][(j + k * 2) % 3],
          x,
          y - 0.129,
          z,
        )
      }
    }
  }
  for (const k of [0, 1, 2]) {
    const gift = group(tree, 'Gift', -0.15 + k * 0.29, 0, 0.61 - k * 0.09)
    gift.rotation.y = 0.5 + k * 0.35
    const h = 0.14 + 0.032 * k
    for (const s of [-1, 1]) {
      const bow = mesh(
        gift,
        new T.TorusGeometry(0.026, 0.006, 6, 16),
        brass,
        s * 0.026,
        h + 0.021,
        0,
      )
      bow.scale.y = 0.57
      bow.rotation.z = s * 0.46
    }
    pad(gift, [0xf05a66, 0xf6c482, 0x6555a7][k], 0, h / 2, 0, 0.22, h, 0.19, 0.012)
    pad(gift, white, 0, h / 2, 0, 0.031, h + 0.005, 0.195, 0.003)
    pad(gift, brass, 0, h / 2, 0, 0.225, h + 0.005, 0.028, 0.003)
  }
  const star = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.052 : 0.114,
      a = (i * Math.PI) / 5
    star[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a))
  }
  const topper = mesh(
    tree,
    new T.ExtrudeGeometry(star, { depth: 0.025, bevelSize: 0.004, bevelThickness: 0.004 }),
    brass,
    0,
    2.135,
    0,
  )
  topper.rotation.y = 0.39
  bloom(tree, 0, 2.13, 0.072, 0.46, 0xffb437, 0.82)
  topper.material.emissive.set(0xff8d1d)
  const glow = new T.PointLight(0xff934a, 1.5, 2.6)
  glow.position.set(0.5, 1.32, 0.56)
  tree.add(glow)
  const chairs = nook.children.filter((o) => o.name === 'Armchair')
  const table = nook.getObjectByName('Side table')
  const gong = table.getObjectByName('Gong')
  return function arrange(pts, d, on) {
    lamp.position.set(2.045, 0, 0.36 - 0.52 * d)
    holiday.visible = on
    table.visible = !on
    if (on) {
      holiday.add(gong)
      gong.position.set(0.82, 0, 4.984)
      gong.rotation.y = Math.PI
    } else {
      table.add(gong)
      gong.position.set(0, 0.58, 0)
      gong.rotation.y = 0
    }
    const garland = group(shell, 'Window lights')
    garland.visible = on
    const wire = []
    for (let i = 0; i <= 60; i++) {
      const f = 8 + i / 3,
        j = Math.floor(f)
      const p = pts[j].clone().lerp(pts[j + 1], f - j)
      const v = new T.Vector3(
        p.x + 0.04,
        2.43 - 0.29 * Math.abs(Math.sin((i * Math.PI) / 20)),
        p.y + 0.04,
      )
      wire.push(v)
      if (i % 2 === 0)
        bulb(garland, ...v.toArray(), [0xff4376, 0x41ebac, 0x537aff, 0xffbb33][(i / 2) % 4], 0.02)
    }
    mesh(
      garland,
      new T.TubeGeometry(new T.CatmullRomCurve3(wire), 90, 0.003, 5, false),
      iron,
      0,
      0,
      0,
    )
    return chairs.map((chair, i) => {
      const side = i * 2 - 1
      const p = on
        ? new T.Vector3(0.455, 0, 2.84 - i * 0.73)
        : new T.Vector3(0.695 * side, 0, 0.15).applyQuaternion(nook.quaternion).add(nook.position)
      // Pull the desk-side chair forward in shallow bays to clear the lamp.
      if (!on && side === 1) p.z += T.MathUtils.clamp(0.8 - 2.4 * d, 0, 0.42)
      const yaw = on ? 1.49 : nook.rotation.y - side * 0.36
      chair.position.copy(p).sub(nook.position).applyQuaternion(nook.quaternion.clone().invert())
      chair.rotation.y = yaw - nook.rotation.y
      return { p, yaw }
    })
  }
}

export { bayDetails }
