import * as T from 'three'
import { group, mesh, pad, rod, oak, iron, brass } from './parts.js'
import { contact, upholstery, paperback } from './finishes.js'

// Local +Z faces the room. Dimensions in metres, estimated from the bay photo.
function readingCorner() {
  const root = new T.Group()
  root.name = 'Reading corner'
  function chair(side) {
    const g = group(root, 'Armchair', side * 0.695, 0, 0.15)
    g.rotation.y = -side * 0.36
    pad(g, 0x972d46, 0, 0.312, 0, 0.54, 0.105, 0.52, 0.048)
    upholstery(g, 0xe93831, 0, 0.395, 0.035, 0.56, 0.145, 0.55, 0.067).rotation.x = -0.055
    contact(g, 0, 0.003, 0, 1.15, 1.04, 0.79)
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        contact(g, 0.297 * s, 0.004, t === 1 ? 0.272 : -0.315, 0.166, 0.146, 0.86)
    const back = group(g, 'Back', 0, 0.405, -0.208)
    back.rotation.x = -0.24
    pad(back, 0xad3046, 0, 0.263, -0.025, 0.55, 0.59, 0.117, 0.058)
    upholstery(back, 0xd82927, 0, 0.18, 0.012, 0.554, 0.342, 0.143, 0.065)
    upholstery(back, 0xef4836, 0, 0.45, 0.012, 0.55, 0.217, 0.14, 0.06)
    for (const s of [-1, 1]) {
      const x = s * 0.295
      rod(g, oak, [s * 0.3, 0.006, 0.272], [s * 0.27, 0.345, 0.19], 0.015, 0.031)
      rod(g, oak, [s * 0.295, 0.006, -0.315], [s * 0.27, 0.346, -0.195], 0.014, 0.031)
      rod(g, oak, [x, 0.3, 0.15], [x, 0.616, 0.22], 0.018, 0.021)
      rod(g, oak, [x, 0.31, -0.18], [x, 0.61, -0.216], 0.017)
      pad(g, oak, x, 0.62, 0, 0.078, 0.042, 0.515, 0.02).rotation.x = 0.028
      rod(g, brass, [x, 0.005, 0.272], [s * 0.297, 0.055, 0.26], 0.016, 0.018)
      rod(g, brass, [x, 0.005, -0.315], [s * 0.291, 0.055, -0.299], 0.015, 0.017)
      pad(g, oak, x, 0.33, 0, 0.04, 0.055, 0.46, 0.012)
    }
  }
  chair(-1)
  chair(1)
  const table = group(root, 'Side table')
  for (const y of [0.155, 0.57]) {
    rod(table, brass, [0, y - 0.022, 0], [0, y - 0.01, 0], 0.25)
    rod(table, 0xfff6f1, [0, y - 0.011, 0], [0, y + 0.01, 0], 0.254)
  }
  for (const x of [-0.18, 0.18])
    for (const z of [-0.16, 0.16]) rod(table, brass, [x, 0, z], [x, 0.56, z], 0.009)
  contact(table, 0, 0.002, 0, 0.96, 0.96, 0.76)
  paperback(table, 0.012, 0.166, 0.008, 0.25, 0.297, 0x285979, 0.3)
  paperback(table, 0, 0.22, 0.02, 0.207, 0.26, 0xdb5633, 0.07)
  const gong = group(table, 'Gong', 0, 0.58, 0)
  pad(gong, iron, 0, 0.017, 0, 0.414, 0.034, 0.15, 0.012)
  for (const s of [-1, 1]) {
    rod(gong, iron, [s * 0.177, 0.02, 0], [s * 0.177, 0.68, 0], 0.009)
    rod(gong, iron, [s * 0.077, 0.594, 0], [s * 0.048, 0.456, 0], 0.003)
  }
  rod(gong, iron, [-0.19, 0.594, 0], [0.19, 0.594, 0], 0.006)
  // Symmetric upswept rail.
  const rail = new T.Shape()
  rail.moveTo(-0.245, 0.738)
  rail.quadraticCurveTo(0, 0.633, 0.245, 0.738)
  rail.bezierCurveTo(0.18, 0.607, -0.18, 0.607, -0.245, 0.738)
  mesh(
    gong,
    new T.ExtrudeGeometry(rail, {
      depth: 0.025,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    }),
    iron,
    0,
    0,
    -0.013,
  )
  rod(gong, brass, [0, 0.329, -0.019], [0, 0.329, 0.012], 0.15)
  rod(gong, 0xe99234, [0, 0.329, 0.012], [0, 0.329, 0.032], 0.123, 0.067)
  mesh(gong, new T.SphereGeometry(0.048, 32, 16), brass, 0, 0.329, 0.026).scale.z = 0.54
  rod(gong, oak, [-0.145, 0.009, 0.108], [0.123, 0.019, 0.125], 0.007)
  mesh(gong, new T.SphereGeometry(0.022, 16, 12), iron, 0.117, 0.022, 0.125)
  return root
}

export { readingCorner }
