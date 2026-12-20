import * as T from 'three'
import { group, mesh, pad, rod, brass } from './parts.js'
import { contact } from './finishes.js'

function makePrinter() {
  const printer = new T.Group()
  printer.name = 'A1 printer'
  const ink = 0x302a49,
    white = 0xfff3ef
  function disc(g, c, x, y, z, r, h) {
    return rod(g, c, [x, y, z], [x, y + h, z], r)
  }
  pad(printer, ink, 0, 0.346, 0, 0.55, 0.042, 0.55, 0.009)
  for (const x of [-0.229, 0.229])
    for (const z of [-0.229, 0.229]) pad(printer, ink, x, 0.164, z, 0.057, 0.328, 0.057, 0.006)
  pad(printer, white, 0, 0.408, 0, 0.414, 0.082, 0.416, 0.024)
  pad(printer, 0x786057, 0, 0.469, 0.015, 0.29, 0.025, 0.296, 0.006)
  for (const x of [-0.181, 0.181])
    pad(printer, 0xaaa3b8, x, 0.638, -0.082, 0.033, 0.457, 0.047, 0.005)
  pad(printer, white, 0, 0.866, -0.082, 0.401, 0.035, 0.05, 0.007)
  pad(printer, ink, 0, 0.622, -0.048, 0.383, 0.033, 0.044, 0.004)
  const tool = group(printer, 'Print head', 0, 0.604, 0.003)
  pad(tool, white, 0, 0, 0, 0.085, 0.097, 0.083, 0.012)
  rod(tool, brass, [0, -0.048, 0], [0, -0.076, 0], 0.014, 0.004)
  rod(tool, ink, [0, 0, 0.04], [0, 0, 0.044], 0.028)
  rod(tool, 0x8997aa, [0, 0, 0.044], [0, 0, 0.045], 0.016)
  pad(tool, 0x00a8cb, 0, 0.034, 0.042, 0.044, 0.005, 0.003, 0.001)
  pad(printer, white, 0, 0.927, -0.113, 0.034, 0.146, 0.034, 0.007)
  for (const z of [-0.081, 0.018])
    rod(printer, 0xe5def6, [0, 0.995, z], [0, 0.995, z + 0.013], 0.105)
  rod(printer, 0xffb757, [0, 0.995, -0.07], [0, 0.995, 0.02], 0.089)
  rod(printer, ink, [0, 0.995, 0.03], [0, 0.995, 0.037], 0.027)
  pad(printer, ink, 0.131, 0.457, 0.207, 0.107, 0.068, 0.023, 0.008).rotation.x = -0.48
  pad(printer, 0x5bcde3, 0.131, 0.462, 0.218, 0.088, 0.05, 0.005, 0.002).rotation.x = -0.48
  contact(printer, 0, 0.003, 0, 1.13, 1.16, 0.83)
  pad(printer, ink, 0, 0.122, 0, 0.509, 0.031, 0.51, 0.008)
  for (const [i, c] of [0xe87a42, 0x1ea69d, 0xc34165].entries()) {
    const x = -0.16 + i * 0.16
    for (const h of [0.14, 0.306]) disc(printer, 0x3d344e, x, h, 0, 0.077, 0.014)
    disc(printer, c, x, 0.154, 0, 0.065, 0.152)
    for (let n = 0; n < 6; n++) disc(printer, c, x, 0.165 + n * 0.024, 0, 0.067, 0.006)
  }
  for (let i = 0; i < 12; i++) {
    const y = 0.482 + i * 0.004
    disc(printer, 0xff8a19, 0, y, 0.003, 0.055 + 0.013 * Math.sin(i * 0.27), 0.004)
  }
  for (const s of [-1, 1]) {
    rod(printer, ink, [s * 0.173, 0.48, -0.054], [s * 0.173, 0.85, -0.054], 0.007)
    for (let i = 0; i < 8; i++)
      pad(printer, 0x868092, s * 0.207, 0.421, 0.047 + i * 0.014, 0.003, 0.016, 0.006, 0.001)
  }
  const hose = new T.CatmullRomCurve3(
    [
      [0, 0.647, 0.005],
      [0.096, 0.804, 0.048],
      [0.19, 0.917, -0.078],
      [0.191, 0.493, -0.146],
    ].map((v) => new T.Vector3(...v)),
  )
  const cable = mesh(printer, new T.TubeGeometry(hose, 40, 0.009, 8, false), ink, 0, 0, 0)
  cable.name = 'Filament guide'
  const p = cable.geometry.attributes.position
  const movingEnd = p.clone()
  for (let n = 0; n < p.count; n++)
    movingEnd.setX(n, p.getX(n) + 0.05 * (1 - cable.geometry.attributes.uv.getX(n)) ** 3)
  cable.geometry.morphAttributes.position = [movingEnd]
  cable.updateMorphTargets()
  return printer
}

export { makePrinter }
