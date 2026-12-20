import * as T from 'three'
import { group, mesh, pad, rod } from './parts.js'
import { landscape, picture, contact, mug, paperback } from './finishes.js'

// Desk centre is the origin. Local +X runs toward the doorway.
function workspace() {
  const root = new T.Group()
  root.name = 'Workspace'
  const ink = 0x28253d,
    slate = 0x47405c,
    silver = 0xd4d3ee,
    cream = 0xfff7fa,
    teal = 0x53e1dd
  const top = group(root, 'Desktop', 0, 0.75)
  pad(top, 0xad5f34, 0, -0.021, 0, 1.6, 0.042, 0.8, 0.014).name = 'Walnut top'
  for (const x of [-0.67, 0.67]) {
    pad(root, ink, x, 0.024, 0, 0.085, 0.048, 0.69, 0.018)
    pad(root, ink, x, 0.23, 0, 0.082, 0.39, 0.11, 0.009)
    pad(root, slate, x, 0.55, 0, 0.07, 0.37, 0.09, 0.009)
  }
  pad(root, ink, 0, 0.664, 0, 1.41, 0.09, 0.085, 0.01)
  const drawers = group(root, 'Drawers', 1.01, 0, -0.09)
  pad(drawers, cream, 0, 0.35, 0, 0.36, 0.7, 0.58, 0.012)
  let y = 0.035
  for (const h of [0.145, 0.145, 0.145, 0.105, 0.105]) {
    pad(drawers, 0xf5edff, 0, y + h / 2, 0.295, 0.343, h - 0.006, 0.018, 0.006)
    pad(drawers, slate, 0, y + h - 0.014, 0.305, 0.114, 0.019, 0.005, 0.002)
    y += h
  }
  function oval(g, color, x, y, z, w, h, d) {
    const o = mesh(g, new T.SphereGeometry(1, 24, 16), color, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  function display(g, w, h) {
    pad(g, ink, 0, 0, 0, w, h, 0.025, 0.01)
    picture(g, 'Display', landscape(w < 0.4), w - 0.018, h - 0.018, 0, 0, 0.0135, 1.12)
    pad(g, slate, 0, 0, -0.015, w * 0.38, h * 0.46, 0.018, 0.009)
    pad(g, 0xffbc68, 0, 0, -0.026, 0.042, 0.042, 0.004, 0.002).rotation.z = 0.785
  }
  pad(top, slate, -0.09, 0.004, 0.184, 0.866, 0.008, 0.406, 0.004)
  pad(top, ink, -0.09, 0.013, -0.238, 0.22, 0.026, 0.148, 0.012)
  rod(top, ink, [-0.09, 0, -0.25], [-0.09, 0.4, -0.25], 0.022)
  const monitor = group(top, 'Monitor', -0.09, 0.37, -0.207)
  display(monitor, 0.63, 0.36)
  pad(monitor, ink, 0, 0.185, 0.021, 0.43, 0.022, 0.038, 0.01)
  pad(monitor, 0xffdfa1, 0, 0.175, 0.038, 0.404, 0.006, 0.007, 0.002)
  function keyboard(g, width, rows, cols) {
    const u = width / cols
    pad(g, ink, 0, 0, 0, width + 0.008, 0.012, u * rows + 0.008, 0.005)
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const space = i === rows - 1 && j === 3
        const color =
          i === 0 && j === 0 ? 0xff7966 : j === cols - 1 ? teal : i === 0 ? 0x8982c7 : silver
        mesh(
          g,
          new T.BoxGeometry(u * (space ? 4.84 : 0.84), 0.006, u * 0.83),
          color,
          (j + (space ? 2.5 : 0.5)) * u - width / 2,
          0.009,
          (i + 0.5 - rows / 2) * u,
        )
        if (space) j += 4
      }
  }
  keyboard(group(top, 'Mechanical keyboard', -0.12, 0.022, 0.268), 0.32, 5, 14)
  oval(top, ink, 0.163, 0.032, 0.222, 0.036, 0.027, 0.059)
  const laptop = group(top, 'Laptop', 0.415, 0, 0.087)
  laptop.rotation.y = -0.52
  pad(laptop, silver, 0, 0.009, 0, 0.19, 0.018, 0.18, 0.009)
  rod(laptop, silver, [0, 0.015, -0.07], [0, 0.13, 0.025], 0.013)
  const deck = group(laptop, 'Deck', 0, 0.14, 0)
  deck.rotation.x = 0.44
  pad(deck, silver, 0, 0, 0, 0.316, 0.014, 0.222, 0.006)
  keyboard(group(deck, 'Keys', 0, 0.012, -0.041), 0.263, 5, 14)
  pad(deck, 0xadaaca, 0, 0.008, 0.063, 0.118, 0.003, 0.074, 0.001)
  display(group(laptop, 'Laptop screen', 0, 0.291, -0.098), 0.316, 0.206)
  pad(top, slate, -0.685, 0.018, 0.08, 0.08, 0.036, 0.24, 0.012)
  pad(top, silver, -0.685, 0.122, 0.08, 0.017, 0.222, 0.312, 0.008)
  const mic = group(top, 'Boom microphone', -0.58, 0, -0.314)
  rod(mic, ink, [0, 0, 0], [0, 0.397, 0.053], 0.017)
  rod(mic, ink, [0, 0.397, 0.053], [0.103, 0.242, 0.34], 0.014)
  oval(mic, slate, 0, 0.397, 0.053, 0.025, 0.025, 0.025)
  pad(mic, ink, 0.103, 0.194, 0.34, 0.075, 0.15, 0.076, 0.036).rotation.x = -0.38
  const phones = group(top, 'Headphones', 0.38, 0, -0.295)
  rod(phones, ink, [0, 0, 0], [0, 0.018, 0], 0.081)
  rod(phones, ink, [0, 0, 0], [0, 0.252, 0], 0.009)
  mesh(phones, new T.TorusGeometry(0.09, 0.012, 10, 32, Math.PI), ink, 0, 0.17, 0)
  for (const x of [-0.09, 0.09]) oval(phones, slate, x, 0.124, 0, 0.029, 0.065, 0.046)
  const plant = group(top, 'Orchid', 0.65, 0, -0.215)
  rod(plant, ink, [0, 0, 0], [0, 0.157, 0], 0.069, 0.09)
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4
    const leaf = oval(
      plant,
      i % 2 ? 0x278778 : 0x50c88e,
      0.055 * Math.sin(a),
      0.226,
      0.055 * Math.cos(a),
      0.036,
      0.135,
      0.015,
    )
    leaf.rotation.order = 'YXZ'
    leaf.rotation.set(0.55 + i * 0.065, a, 0)
  }
  rod(plant, 0x27664f, [0, 0.14, 0], [-0.076, 0.496, 0], 0.004)
  for (let i = 0; i < 4; i++) {
    const x = -0.069 + 0.033 * (i % 2 ? 1 : -1),
      h = 0.36 + i * 0.042
    rod(plant, 0x27664f, [-0.05, h - 0.035, 0], [x, h, 0], 0.003)
    for (let j = 0; j < 5; j++)
      oval(
        plant,
        cream,
        x + 0.021 * Math.sin(j * 1.257),
        h + 0.021 * Math.cos(j * 1.257),
        0,
        0.017,
        0.017,
        0.012,
      )
    oval(plant, 0xffac47, x, h, 0.012, 0.011, 0.011, 0.01)
  }
  const chair = group(root, 'Task chair', -0.065, 0, 0.77)
  chair.rotation.y = 0.27
  for (let i = 0; i < 5; i++) {
    const x = 0.305 * Math.sin(i * 1.257),
      z = 0.305 * Math.cos(i * 1.257)
    rod(chair, ink, [0, 0.122, 0], [x, 0.069, z], 0.027, 0.017)
    oval(chair, ink, x, 0.038, z, 0.032, 0.038, 0.038)
  }
  rod(chair, slate, [0, 0.09, 0], [0, 0.441, 0], 0.043)
  pad(chair, ink, 0, 0.46, 0, 0.51, 0.11, 0.485, 0.052)
  const back = group(chair, 'Backrest', 0, 0.724, 0.218)
  back.rotation.x = 0.15
  pad(back, ink, 0, 0, 0, 0.46, 0.59, 0.074, 0.037)
  pad(back, slate, 0, 0.03, 0.037, 0.403, 0.473, 0.016, 0.008)
  for (let i = -9; i <= 9; i++)
    rod(back, ink, [i * 0.02, -0.194, 0.047], [i * 0.02, 0.25, 0.047], 0.003)
  pad(back, ink, 0, -0.115, 0.048, 0.417, 0.055, 0.029, 0.014)
  for (const x of [-0.28, 0.28]) {
    rod(chair, ink, [x * 0.8, 0.428, 0], [x, 0.652, 0], 0.018)
    pad(chair, ink, x, 0.659, 0, 0.069, 0.036, 0.236, 0.018)
  }
  contact(root, 0, 0.002, 0, 2.52, 1.6, 0.68)
  contact(root, 1.01, 0.003, -0.09, 0.77, 1.03, 0.96)
  contact(chair, 0, 0.004, 0, 1.13, 1.09, 0.77)
  for (const [x, z, r] of [
    [0.38, -0.295, 0.28],
    [0.65, -0.215, 0.31],
    [0.415, 0.087, 0.44],
    [-0.09, -0.238, 0.44],
  ])
    contact(top, x, 0.001, z, r, r * 0.79, 0.79)
  mug(top, -0.486, 0.001, 0.207, 0x29b5aa)
  paperback(drawers, 0, 0.701, 0.023, 0.24, 0.31, 0xc14735, 0.1)
  paperback(drawers, 0.012, 0.755, 0.012, 0.19, 0.262, 0x245574, -0.14)
  return root
}

export { workspace }
