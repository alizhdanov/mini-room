import * as T from 'three'
import { group, mesh, pad, rod, brass } from './parts.js'

// Local +Z faces forward. Pivot groups remain independent of the wardrobe.
function makeAli() {
  const root = new T.Group()
  const skin = 0xf3b085,
    hair = 0x231823,
    beard = 0x39252b,
    ink = 0x282039,
    cream = 0xffe6c6
  function oval(g, c, x, y, z, w, h, d) {
    const o = mesh(g, new T.SphereGeometry(1, 40, 28), c, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  function line(g, c, r, points, closed = false) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      closed,
    )
    return mesh(g, new T.TubeGeometry(curve, 64, r, 10, closed), c, 0, 0, 0)
  }
  const head = group(root, 'Head', 0, 1.535, 0)
  rod(root, skin, [0, 1.29, 0], [0, 1.52, 0], 0.085)
  pad(head, skin, 0, 0.014, 0, 0.412, 0.434, 0.382, 0.161)
  oval(head, hair, 0, 0.093, -0.064, 0.222, 0.196, 0.176)
  oval(head, hair, 0, 0.185, 0.021, 0.225, 0.108, 0.174)
  for (let i = 0; i < 4; i++) {
    const lock = oval(
      head,
      i === 0 ? 0x34232a : hair,
      -0.033 + i * 0.013,
      0.195 + i * 0.019,
      0.144 - i * 0.038,
      0.174,
      0.059,
      0.069,
    )
    lock.rotation.z = 0.21 - i * 0.043
  }
  oval(head, hair, 0.153, 0.151, 0.093, 0.066, 0.094, 0.071).rotation.z = 0.62
  const frames = group(head, 'Clear acetate')
  const acetate = new T.MeshPhysicalMaterial({
    color: 0xfffdf7,
    transparent: true,
    opacity: 0.53,
    depthWrite: false,
    roughness: 0.17,
    clearcoat: 1,
    clearcoatRoughness: 0.09,
  })
  function frame(radius, points, closed = false) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      closed,
    )
    frames.add(new T.Mesh(new T.TubeGeometry(curve, 64, radius, 12, closed), acetate))
  }
  for (const s of [-1, 1]) {
    oval(head, skin, s * 0.205, -0.015, 0, 0.039, 0.059, 0.034)
    oval(head, 0xd8876e, s * 0.222, -0.014, 0.024, 0.016, 0.034, 0.011)
    oval(head, hair, s * 0.189, 0.071, 0.036, 0.027, 0.093, 0.058)
    oval(head, ink, s * 0.083, 0.012, 0.188, 0.018, 0.026, 0.012)
    oval(head, 0xffffff, s * 0.083 - 0.004, 0.022, 0.199, 0.005, 0.006, 0.003)
    line(head, hair, 0.009, [
      [s * 0.036, 0.091, 0.19],
      [s * 0.084, 0.102, 0.184],
      [s * 0.133, 0.091, 0.164],
    ])
    const rim = []
    for (let i = 0; i < 48; i++) {
      const t = (i * Math.PI) / 24,
        v = Math.sin(t)
      const x = 0.096 + (0.081 + 0.006 * v) * Math.cos(t)
      rim.push([s * x, 0.004 + 0.068 * v, 0.222 - 0.028 * (x / 0.177) ** 2])
    }
    frame(0.0065, rim, true)
    frame(0.0055, [
      [s * 0.17, 0.037, 0.196],
      [s * 0.202, 0.039, 0.181],
      [s * 0.217, 0.026, -0.036],
    ])
    oval(head, 0xe9ded2, s * 0.185, 0.038, 0.193, 0.005, 0.005, 0.004)
    oval(head, beard, s * 0.036, -0.079, 0.186, 0.042, 0.011, 0.012).rotation.z = -s * 0.28
  }
  frame(0.007, [
    [-0.024, 0.039, 0.221],
    [0, 0.041, 0.225],
    [0.024, 0.039, 0.221],
  ])
  oval(head, skin, 0, -0.04, 0.194, 0.025, 0.025, 0.029)
  line(head, 0x793f3d, 0.004, [
    [-0.043, -0.102, 0.19],
    [0, -0.116, 0.184],
    [0.043, -0.102, 0.19],
  ])
  oval(head, beard, 0, -0.135, 0.162, 0.015, 0.006, 0.005)
  const chin = [
    [0.102, -0.147, 0.14],
    [0.085, -0.168, 0.124],
    [0.053, -0.183, 0.111],
  ]
  line(head, beard, 0.016, [
    ...chin,
    [0, -0.188, 0.102],
    ...chin.reverse().map(([x, y, z]) => [-x, y, z]),
  ]).name = 'Goatee'
  const torso = group(root, 'Torso', 0, 0.82)
  const everyday = group(torso, 'Hoodie'),
    festive = group(torso, 'Knit')
  const cloth = []
  function textile(o) {
    cloth.push(o)
    return o
  }
  textile(pad(torso, cream, 0, 0.257, 0, 0.514, 0.571, 0.355, 0.141))
  textile(oval(torso, cream, 0, 0.43, 0, 0.284, 0.133, 0.178))
  textile(rod(torso, cream, [0, 0.008, 0], [0, 0.073, 0], 0.245)).scale.z = 0.71
  oval(everyday, cream, 0, 0.522, -0.083, 0.223, 0.093, 0.155)
  pad(everyday, 0xf5d8b7, 0, 0.156, 0.17, 0.292, 0.128, 0.03, 0.015)
  rod(festive, 0xfff0d7, [0, 0.505, 0], [0, 0.574, 0], 0.129)
  pad(root, 0x36324e, 0, 0.792, 0, 0.436, 0.204, 0.299, 0.095)
  for (const s of [-1, 1]) {
    oval(everyday, 0xc58245, s * 0.058, 0.492, 0.165, 0.015, 0.015, 0.012)
    line(everyday, 0xf6c288, 0.008, [
      [s * 0.071, 0.566, 0.052],
      [s * 0.058, 0.492, 0.164],
      [s * 0.055, 0.336, 0.186],
    ])
    rod(everyday, brass, [s * 0.055, 0.33, 0.186], [s * 0.055, 0.351, 0.186], 0.009)
    line(everyday, 0xc38d63, 0.004, [
      [s * 0.063, 0.219, 0.189],
      [s * 0.101, 0.177, 0.19],
      [s * 0.141, 0.161, 0.188],
    ])
    const leg = group(root, 'Hip ' + s, s * 0.115, 0.795, 0)
    rod(leg, 0x37334e, [0, -0.38, 0], [0, 0, 0], 0.099, 0.116).scale.z = 1.18
    const knee = group(leg, 'Knee', 0, -0.384, 0)
    oval(knee, 0x37334e, 0, 0, 0, 0.1, 0.116, 0.118)
    rod(knee, 0x37334e, [0, -0.316, 0], [0, 0, 0], 0.074, 0.098).scale.z = 1.16
    rod(knee, ink, [0, -0.325, 0], [0, -0.275, 0], 0.078)
    const foot = group(knee, 'Slipper', 0, -0.411, 0)
    foot.rotation.y = s * 0.14
    pad(foot, 0xffe6c6, 0, 0.022, 0.039, 0.177, 0.044, 0.291, 0.022)
    pad(foot, 0xe5762d, 0, 0.067, 0.05, 0.177, 0.093, 0.268, 0.046)
    oval(foot, cream, 0, 0.105, -0.027, 0.089, 0.033, 0.085)
    for (let i = 0; i < 3; i++)
      rod(foot, cream, [-0.042, 0.118, 0.053 + 0.024 * i], [0.042, 0.118, 0.053 + 0.024 * i], 0.006)
    const arm = group(root, 'Shoulder ' + s, s * 0.253, 1.245, 0)
    arm.rotation.z = s * 0.132
    textile(oval(arm, cream, 0, 0, 0, 0.093, 0.106, 0.106))
    textile(rod(arm, cream, [0, -0.26, 0], [0, 0, 0], 0.079, 0.092))
    const elbow = group(arm, 'Elbow', 0, -0.265, 0)
    elbow.rotation.x = -0.24
    textile(oval(elbow, cream, 0, 0, 0, 0.081, 0.082, 0.084))
    textile(rod(elbow, cream, [0, -0.227, 0], [0, 0, 0], 0.064, 0.079))
    rod(elbow, cream, [0, -0.259, 0], [0, -0.209, 0], 0.065)
    for (const y of [-0.247, -0.216]) rod(elbow, 0xecc395, [0, y, 0], [0, y + 0.004, 0], 0.066)
    oval(elbow, skin, 0, -0.319, 0, 0.054, 0.083, 0.061)
    oval(elbow, skin, -s * 0.034, -0.301, 0.043, 0.025, 0.046, 0.026)
  }
  // Nordic snowflake and diamond stitches follow the front of the jumper.
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const stitch = (x, y) => [
      Math.cos(a) * x - Math.sin(a) * y,
      0.302 + Math.sin(a) * x + Math.cos(a) * y,
      0.181,
    ]
    rod(festive, cream, stitch(0, 0), stitch(0.084, 0), 0.006)
    for (const s of [-1, 1]) rod(festive, cream, stitch(0.047, 0), stitch(0.067, s * 0.018), 0.005)
  }
  for (const y of [0.156, 0.438])
    for (let i = -3; i <= 3; i++)
      pad(
        festive,
        cream,
        i * 0.047,
        y,
        0.18 - Math.max(0, Math.abs(i) - 2) * 0.004,
        0.022,
        0.022,
        0.007,
        0.003,
      ).rotation.z = 0.785
  function dress(on) {
    everyday.visible = !on
    festive.visible = on
    for (const o of cloth) o.material.color.set(on ? 0xb92440 : cream)
  }
  dress(false)
  return { root, dress }
}

export { makeAli }
