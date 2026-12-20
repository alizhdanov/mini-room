import * as T from 'three'
import { group, mesh, pad, rod, oak, brass } from './parts.js'
import {
  landscape,
  picture,
  contact,
  trailingPlant,
  upholstery,
  mug,
  paperback,
  bloom,
} from './finishes.js'

// Plan coordinates in metres. Sofa faces -X, media units face +X.
function lounge() {
  const root = new T.Group()
  root.name = 'Lounge'
  const ink = 0x302a49,
    plum = 0x42263b,
    fabric = 0x694052,
    white = 0xfff3ef
  const colors = [0xf87662, 0x5474bf, 0xffbd53, 0x42b4ad, 0xe9dcff, 0x935897]
  function oval(g, c, x, y, z, w, h, d) {
    const o = mesh(g, new T.SphereGeometry(1, 16, 12), c, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  function disc(g, c, x, y, z, r, h) {
    return rod(g, c, [x, y, z], [x, y + h, z], r)
  }
  const sofa = group(root, 'Sectional')
  for (const [x, z, w, d] of [
    [3.285, 3.83, 0.89, 1.36],
    [2.86, 4.96, 1.74, 0.9],
  ]) {
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        disc(sofa, ink, x + s * (w / 2 - 0.09), 0, z + t * (d / 2 - 0.09), 0.034, 0.095)
    pad(sofa, plum, x, 0.194, z, w, 0.245, d, 0.048)
  }
  for (const z of [3.59, 4.21, 4.84]) {
    upholstery(sofa, fabric, 3.19, 0.367, z, 0.71, 0.166, 0.63, 0.057)
    pad(sofa, plum, 3.63, 0.526, z, 0.196, 0.56, 0.63, 0.064)
    upholstery(sofa, 0x784758, 3.49, 0.62, z, 0.185, 0.43, 0.587, 0.086).rotation.z = -0.19
  }
  upholstery(sofa, fabric, 2.411, 0.367, 4.85, 0.845, 0.166, 0.68, 0.056)
  pad(sofa, plum, 2.86, 0.52, 5.29, 1.74, 0.49, 0.24, 0.055)
  pad(sofa, plum, 3.286, 0.43, 3.23, 0.89, 0.385, 0.16, 0.045)
  const pillow = upholstery(sofa, 0xe16836, 3.143, 0.632, 5.02, 0.405, 0.372, 0.16, 0.079)
  pillow.rotation.set(0.34, -0.4, 0.15)
  disc(sofa, oak, 2.39, 0.45, 4.87, 0.084, 0.01)
  const cushion = upholstery(sofa, 0xf5ac3c, 3.21, 0.636, 3.51, 0.19, 0.37, 0.374)
  cushion.rotation.set(-0.31, -0.27, -0.32)
  for (const [x, z, w, d] of [
    [3.285, 3.83, 1.98, 2.79],
    [2.86, 4.96, 3.34, 1.71],
  ])
    contact(sofa, x, 0.004, z, w, d, 0.91)
  const table = group(root, 'Coffee table', 2.24, 0, 3.73)
  for (const y of [0.037, 0.409]) pad(table, white, 0, y, 0, 0.57, 0.038, 1.16, 0.012)
  pad(table, white, 0.142, 0.222, 0, 0.06, 0.34, 1.04, 0.008)
  for (let i = 0; i < 3; i++) {
    const box = group(table, 'Board game', -0.076, 0.086 + i * 0.06, -0.34)
    box.rotation.y = 0.075 * i
    pad(box, colors[i], 0, 0, 0, 0.356, 0.059, 0.325, 0.006)
    pad(box, white, 0, 0, -0.164, 0.17, 0.023, 0.004, 0.002)
  }
  for (const z of [-0.22, 0.195]) disc(table, 0x675373, 0, 0.428, z, 0.204, 0.004)
  paperback(table, -0.036, 0.433, 0.224, 0.258, 0.334, 0x274ba1, -0.12)
  paperback(table, -0.045, 0.486, 0.218, 0.221, 0.302, 0xc12d51, 0.09)
  contact(table, 0, 0.003, 0, 1.27, 2.22, 0.93)
  mug(table, 0.157, 0.429, -0.014, 0x1e8c89)
  for (const [x, z, h] of [
    [-0.12, -0.14, 0.18],
    [-0.045, -0.22, 0.145],
  ]) {
    disc(table, 0x4ab6bc, x, 0.432, z, 0.035, 0.038)
    disc(table, white, x, 0.47, z, 0.011, h)
    oval(table, 0xffb644, x, 0.488 + h, z, 0.008, 0.018, 0.008).material.emissive.set(0xff9128)
  }
  disc(table, 0xb36144, 0.087, 0.432, -0.28, 0.054, 0.084)
  disc(table, brass, 0.087, 0.516, -0.28, 0.055, 0.009)

  const shelf = group(root, 'Bookcase', 0.86, 0, 5.266)
  pad(shelf, 0x241e39, 0, 1, 0.141, 0.8, 2, 0.022, 0.005)
  for (const s of [-1, 1]) pad(shelf, ink, s * 0.388, 1, 0, 0.024, 2, 0.29, 0.004)
  for (let i = 0; i <= 6; i++) pad(shelf, ink, 0, 0.055 + i * 0.322, 0, 0.76, 0.024, 0.29, 0.005)
  for (const row of [0, 1, 2])
    for (let i = 0; i < 15; i++) {
      const h = 0.172 + 0.014 * ((i * 7 + row) % 8),
        x = (i - 7) * 0.048,
        y = 0.067 + row * 0.322
      const c = colors[(i * 5 + row + Math.floor(i / 4)) % 6]
      pad(shelf, c, x, y + h / 2, -0.024, 0.045, h, 0.195, 0.003)
      pad(shelf, white, x, y + h * 0.79, -0.123, 0.029, 0.009, 0.004, 0.001)
      if (i % 3 !== 1) pad(shelf, brass, x, y + 0.026, -0.123, 0.04, 0.006, 0.003, 0.001)
    }
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.09,
      y = 1.033,
      c = [0x287a68, 0x994832, 0x466387][i % 3]
    disc(shelf, c, x, y, 0, 0.035, 0.166)
    rod(shelf, c, [x, y + 0.166, 0], [x, y + 0.202, 0], 0.035, 0.014)
    disc(shelf, c, x, y + 0.202, 0, 0.014, 0.065)
    disc(shelf, brass, x, y + 0.26, 0, 0.016, 0.018)
    disc(shelf, white, x, y + 0.045, 0, 0.036, 0.074)
  }
  for (let i = 0; i < 9; i++) {
    const x = 0.015 + i * 0.039,
      h = 0.055 + ((i * 3) % 7) * 0.019
    pad(shelf, 0xffd691, x, 1.355 + h / 2, 0, 0.038, h, 0.09, 0.003)
    mesh(shelf, new T.ConeGeometry(0.029, 0.054, 4), ink, x, 1.382 + h, 0)
  }
  for (const [x, y, c] of [
    [-0.21, 1.355, colors[2]],
    [0.16, 1.677, colors[0]],
  ]) {
    oval(shelf, c, x, y + 0.065, 0, 0.068, 0.07, 0.058)
    oval(shelf, c, x, y + 0.156, 0, 0.062, 0.059, 0.06)
    for (const s of [-1, 1]) {
      oval(shelf, c, x + s * 0.044, y + 0.198, 0, 0.024, 0.024, 0.02)
      oval(shelf, ink, x + s * 0.021, y + 0.164, -0.056, 0.007, 0.008, 0.007)
    }
  }
  pad(shelf, oak, -0.17, 1.799, 0, 0.285, 0.237, 0.035, 0.008)
  pad(shelf, 0x729bd6, -0.17, 1.799, -0.02, 0.25, 0.203, 0.01, 0.004)
  oval(shelf, brass, -0.206, 1.834, -0.03, 0.044, 0.044, 0.009)
  for (let i = 0; i < 2; i++)
    pad(shelf, 0x484362, 0.175, 2.026 + i * 0.067, 0, 0.29, 0.066, 0.19, 0.028)
  contact(shelf, 0, 0.003, 0, 1.54, 0.87, 0.91)
  trailingPlant(shelf, -0.258, 2.001, 0.01).rotation.y = Math.PI
  const lamp = group(root, 'Reading lamp', 1.795, 0, 5.181)
  disc(lamp, ink, 0, 0, 0, 0.137, 0.025)
  disc(lamp, ink, 0, 0.025, 0, 0.011, 1.472)
  const shade = rod(lamp, white, [0, 1.375, 0], [0, 1.649, 0], 0.158, 0.136)
  shade.material.emissive.set(0xffbd62)
  const light = new T.PointLight(0xffb457, 1.28, 2.7)
  light.position.set(0, 1.49, -0.29)
  bloom(lamp, 0, 1.49, -0.17, 0.82, 0xffac35, 0.47)
  lamp.add(light)
  const plant = group(root, 'Monstera', 1.433, 0, 5.11)
  rod(plant, ink, [0, 0, 0], [0, 0.218, 0], 0.082, 0.118)
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      x = 0.167 * Math.cos(a),
      z = 0.167 * Math.sin(a),
      y = 0.32 + i * 0.033
    rod(plant, 0x206155, [0, 0.19, 0], [x, y, z], 0.005)
    const leaf = oval(plant, [0x298676, 0x62b579, 0x187769][i % 3], x, y, z, 0.082, 0.021, 0.126)
    leaf.rotation.set(0.48, a, 0.47)
  }
  contact(plant, 0, 0.003, 0, 0.65, 0.64, 0.78)
  contact(lamp, 0, 0.004, 0, 0.52, 0.52, 0.76)
  const media = group(root, 'TV unit', 0.235, 0, 4.482)
  media.rotation.y = Math.PI / 2
  for (const y of [0.092, 0.377]) pad(media, ink, 0, y, 0, 1.214, 0.042, 0.397, 0.009)
  for (const x of [-0.58, 0, 0.58]) pad(media, ink, x, 0.194, 0, 0.037, 0.388, 0.36, 0.007)
  for (const s of [-1, 1])
    pad(media, ink, s * 0.394, 0.444, 0, 0.033, 0.122, 0.215, 0.008).rotation.z = s * 0.44
  pad(media, 0x19172c, 0, 0.858, 0, 1.2, 0.699, 0.055, 0.017)
  picture(media, 'TV screen', landscape(true), 1.174, 0.668, 0, 0.858, 0.029, 0.72)
  contact(media, 0, 0.003, 0, 2.22, 1.05, 0.86)
  for (let i = 0; i < 5; i++) {
    const figure = group(media, 'Collectible', -0.29 + i * 0.145, 0.399, 0.139)
    disc(figure, ink, 0, 0, 0, 0.041, 0.013)
    oval(figure, colors[i], 0, 0.045, 0, 0.028, 0.034, 0.023)
    oval(figure, colors[i], 0, 0.093, 0, 0.039, 0.037, 0.036)
    for (const s of [-1, 1]) {
      oval(figure, ink, 0.015 * s, 0.094, 0.033, 0.004, 0.007, 0.004)
      oval(figure, colors[i], s * 0.024, 0.122, 0, 0.011, 0.014, 0.013)
    }
  }
  for (let i = 0; i < 3; i++)
    pad(media, [white, ink, white][i], -0.304, 0.131 + i * 0.032, 0, 0.38, 0.032, 0.26, 0.012)
  for (const s of [-1, 1]) {
    const controller = group(media, 'Gamepad', 0.285 + s * 0.124, 0.17, 0.086)
    pad(controller, white, 0, 0, 0, 0.154, 0.058, 0.078, 0.026)
    for (const side of [-1, 1]) {
      oval(controller, white, 0.061 * side, -0.013, 0.018, 0.029, 0.042, 0.048)
      oval(controller, ink, 0.037 * side, 0.019, 0.036, 0.015, 0.013, 0.012)
    }
  }
  return root
}
export { lounge }
