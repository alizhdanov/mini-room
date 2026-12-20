import { group, pad, rod, iron, brass } from './parts.js'
import { mug } from './finishes.js'

export function attachProps(body) {
  const cup = mug(body, -0.024, 1.015, 0.344, 0x11afaa, true)
  cup.name = 'Morning coffee'
  cup.scale.setScalar(1.48)
  const book = group(body, 'Open book', 0, 1.116, 0.408)
  book.rotation.x = 0.65
  const gamepad = group(body, 'Controller', 0, 0.987, 0.365)
  for (const s of [-1, 1]) {
    const leaf = group(book, 'Pages')
    leaf.rotation.y = 0.32 * s
    pad(leaf, 0x13817f, 0.089 * s, 0, 0, 0.183, 0.239, 0.014, 0.006)
    pad(leaf, 0xffefcf, 0.089 * s, 0, -0.021, 0.17, 0.225, 0.031, 0.006)
    for (let j = 0; j < 9; j++)
      pad(leaf, 0xb49283, 0.09 * s, 0.079 - j * 0.018, -0.037, 0.123, 0.003, 0.001, 0.0004)
    pad(leaf, brass, 0.09 * s, 0.02, 0.008, 0.075, 0.05, 0.002, 0.001)
    for (const y of [-0.103, 0.103])
      pad(leaf, brass, 0.09 * s, y, 0.008, 0.152, 0.003, 0.002, 0.001)
    if (s === 1) pad(leaf, 0xe35739, 0.045, -0.107, -0.015, 0.022, 0.091, 0.005, 0.002)
    pad(gamepad, 0xfff2ea, 0.082 * s, -0.014, 0, 0.062, 0.07, 0.115, 0.029).rotation.y = -0.3 * s
    rod(gamepad, iron, [s * 0.044, 0.018, 0], [s * 0.044, 0.047, 0], 0.016)
  }
  pad(gamepad, 0xfff2ea, 0, 0, 0, 0.187, 0.055, 0.083, 0.026)
  for (const s of [-1, 1]) {
    for (const [x, z] of [
      [0, 0.013],
      [0, -0.013],
      [0.013, 0],
      [-0.013, 0],
    ]) {
      rod(
        gamepad,
        s === 1 ? 0x525474 : iron,
        [0.084 * s + x, 0.018, z],
        [0.084 * s + x, 0.023, z],
        0.005,
      )
    }
  }
  pad(gamepad, 0x5caaff, 0, 0.001, 0.042, 0.065, 0.014, 0.005, 0.002)
  return { book, cup, gamepad }
}
