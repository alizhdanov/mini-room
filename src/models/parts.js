import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

function group(parent, name, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.name = name
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
const oak = 0xcf8148,
  brass = 0xffbd53,
  iron = 0x302339
function mesh(parent, geometry, color, x, y, z) {
  const metal = color === brass
  const o = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      color,
      roughness: metal ? 0.32 : 0.78,
      metalness: metal ? 0.38 : 0,
    }),
  )
  o.position.set(x, y, z)
  o.castShadow = o.receiveShadow = true
  parent.add(o)
  return o
}
function pad(g, color, x, y, z, w, h, d, r) {
  return mesh(
    g,
    new RoundedBoxGeometry(w, h, d, r < 0.006 ? 1 : r < 0.035 ? 2 : 4, r),
    color,
    x,
    y,
    z,
  )
}
function rod(g, color, a, b, r, end = r) {
  const start = new T.Vector3(...a),
    delta = new T.Vector3(...b).sub(start)
  const o = mesh(
    g,
    new T.CylinderGeometry(end, r, delta.length(), Math.max(r, end) > 0.059 ? 36 : 14),
    color,
    ...start.addScaledVector(delta, 0.5).toArray(),
  )
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
  return o
}

export { group, mesh, pad, rod, oak, iron, brass }
