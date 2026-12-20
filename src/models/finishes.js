import * as T from 'three'
import { group, mesh, pad, rod, oak, brass } from './parts.js'

// The panoramic window and screen art are drawn once, then sampled in 3D.
function artwork(w, h, paint) {
  const tile = document.createElement('canvas')
  tile.width = w
  tile.height = h
  const c = tile.getContext('2d')
  let seed = 345
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function rect(color, x, y, width, height) {
    c.fillStyle = color
    c.fillRect(x, y, width, height)
  }
  function disc(color, x, y, r) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  function polygon(color, points) {
    c.fillStyle = color
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
    c.closePath()
    c.fill()
  }
  function gradient(...colors) {
    const g = c.createLinearGradient(0, 0, 0, h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    rect(g, 0, 0, w, h)
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    rect(g, x - r, y - r, 2 * r, 2 * r)
  }
  paint({ c, rect, disc, polygon, gradient, glow, random })
  const texture = new T.CanvasTexture(tile)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function prague(winter) {
  return artwork(2048, 720, ({ rect, disc, polygon, gradient, glow, random }) => {
    gradient('#101e67', '#3658b8', '#8e8de0', '#ff99a2', '#ffb56e')
    for (let i = 0; i < 190; i++)
      disc('#fff9ec', random() * 2048, random() * 340, 0.4 + random() * 1.7)
    glow(1250, 162, 183, '#ffecb65c')
    disc('#fff5cc', 1250, 162, 46)
    for (let i = 0; i < 34; i++) {
      const x = random() * 2048,
        y = 160 + random() * 202
      polygon('#f3b2fb30', [
        [x, y],
        [x + random() * 170, y - 8],
        [x + 220, y],
      ])
    }
    function spire(x, y, s, color) {
      const w = 30 * s
      rect(color, x - w, y, w * 2, 400)
      polygon(color, [
        [x - w * 1.15, y],
        [x - w * 0.44, y - w],
        [x, y - w * 3.7],
        [x + w * 0.44, y - w],
        [x + w * 1.15, y],
      ])
      for (const side of [-1, 1]) {
        const a = x + side * w * 0.86
        polygon(color, [
          [a - w * 0.18, y],
          [a, y - w * 1.42],
          [a + w * 0.18, y],
        ])
        rect('#ffb961', x + side * w * 0.44 - 2, y + 9, 4 * s, 12 * s)
      }
      disc('#ffe298', x, y - w * 3.7, 2.1 * s)
      disc('#ffcc7c', x, y + w * 1.55, w * 0.32)
    }
    for (let i = 0; i < 100; i++) {
      const x = i * 21,
        y = 380 + random() * 90 - 35 * Math.sin(x / 170)
      rect('#54549a', x, y, 25, 300)
      if (i % 11 === 5) spire(x, y - 30, 0.58, '#54549a')
    }
    spire(855, 293, 1.39, '#302f64')
    spire(988, 293, 1.39, '#302f64')
    polygon('#302f64', [
      [850, 398],
      [920, 310],
      [988, 398],
    ])
    for (let j = 0; j < 2; j++) {
      let x = -50
      while (x < 2048) {
        const y = 425 + random() * 78 + 127 * j,
          w = 95 + random() * 108
        const roof = j ? '#242549' : '#343462'
        rect(['#48457c', '#775477', '#373762', '#625082'][Math.floor(random() * 4)], x, y, w, 320)
        polygon(roof, [
          [x, y],
          [x + 26, y - 52],
          [x + w - 30, y - 52],
          [x + w, y],
        ])
        rect(roof, x + 34, y - 68, 13, 39)
        rect(winter ? '#c2ccff' : '#ac759a', x + 26, y - 53, w - 54, winter ? 7 : 2)
        rect('#211e4f99', x, y, w, 8)
        for (let a = x + 14; a < x + w - 16; a += 31)
          for (let b = y + 22; b < 720; b += 50) {
            rect('#202145', a - 2, b - 2, 19, 32)
            if (random() < 0.63) {
              glow(a + 7, b + 14, 31, '#ff8e2877')
              rect(random() < 0.5 ? '#ffb258' : '#ffdd9c', a, b, 15, 27)
              rect(roof, a + 7, b, 1.5, 27)
              rect(roof, a, b + 9, 15, 2)
            }
            rect('#9483b7', a - 3, b + 29, 21, 2.5)
          }
        x += w
      }
    }
    if (winter)
      for (let i = 0; i < 720; i++)
        disc('#ffffffad', random() * 2048, random() * 720, 0.7 + random() * 2.2)
  })
}

function landscape(warm) {
  return artwork(960, 540, ({ gradient, glow, rect, disc, polygon, random }) => {
    gradient(
      ...(warm
        ? ['#261566', '#a546d5', '#ff7498', '#ffb761', '#4e2775']
        : ['#182760', '#236ecd', '#46dbe6', '#ffe1ba', '#4a45bb']),
    )
    for (let i = 0; i < 130; i++) disc('#fffbdd', random() * 960, random() * 250, random() * 1.8)
    glow(630, 232, 195, '#ffff9488')
    disc('#ffefac', 630, 232, 78)
    for (let i = 0; i < 14; i++)
      rect('#ffe7c878', 410 + random() * 400, 254 + random() * 80, random() * 115, 3)
    for (let k = 0; k < 4; k++) {
      const color = (
        warm
          ? ['#b253b8', '#673995', '#33246d', '#181847']
          : ['#498fcd', '#395ba4', '#283c80', '#14234c']
      )[k]
      const points = [[0, 540]]
      for (let x = 0; x <= 960; x += 30) {
        const y = 295 + 55 * k - 72 * Math.cos(x / 73 + 1.6 * k) - random() * 42
        points.push([x, y])
        if (k === 3)
          for (let i = 0; i < 5; i++) {
            const a = x + i * 6
            polygon(color, [
              [a - 9, y + 22],
              [a, y - 16 - random() * 65],
              [a + 9, y + 22],
            ])
          }
      }
      polygon(color, [...points, [960, 540]])
    }
  })
}
function picture(parent, name, map, w, h, x, y, z, brightness = 1) {
  const face = mesh(parent, new T.PlaneGeometry(w, h), 0x080514, x, y, z)
  face.name = name
  face.castShadow = face.receiveShadow = false
  face.material.emissiveMap = map
  face.material.emissive.set(0xffffff)
  face.material.emissiveIntensity = brightness
  face.material.roughness = 1
  return face
}
function grainTexture(weave) {
  const map = artwork(512, 512, ({ rect, random }) => {
    rect('#f6ede6', 0, 0, 512, 512)
    if (weave) {
      for (let i = 0; i < 512; i += 4) {
        rect('#66537421', 0, i, 512, 1)
        rect('#66345021', i, 0, 1, 512)
      }
    }
    for (let i = 0; i < 15000; i++) {
      rect(
        random() > 0.52 ? '#fff9e963' : '#5424401c',
        random() * 512,
        random() * 512,
        weave ? 2 : random() * 66,
        0.4 + random() * 1.4,
      )
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(weave ? 4 : 1, weave ? 4 : 1)
  return map
}
// Soft contact shadows, anchored to their objects even when the camera orbits.
function contact(parent, x, y, z, w, d, opacity = 0.56) {
  const map = (contact.map ??= artwork(128, 128, ({ glow }) => glow(64, 64, 64, '#150922')))
  const o = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false }),
  )
  o.name = 'Contact shadow'
  o.rotation.x = -Math.PI / 2
  o.position.set(x, y, z)
  parent.add(o)
  return o
}

// Objects attached to a wall follow its cutaway visibility.
function decorateWall(wall, x, z, width) {
  function print(u, v, w, h, style) {
    const g = group(wall, 'Travel print', u, v, 0.031)
    pad(g, 0x623b36, 0, 0, 0, w, h, 0.052, 0.016)
    pad(g, 0xffebc8, 0, 0, 0.027, w - 0.04, h - 0.04, 0.008, 0.003)
    const art = picture(g, 'Print', printArt(style), w - 0.1, h - 0.1, 0, 0, 0.032)
    art.material.map = art.material.emissiveMap
    art.material.emissiveIntensity = 0.08
    art.material.color.setHex(0xfaf0da)
  }
  if (x === 3.78 && z === 0) {
    const shelf = group(wall, 'Studio shelf', 1, 1.85, 0.115)
    pad(shelf, oak, 0, 0, 0, 1.5, 0.049, 0.235, 0.012)
    for (const s of [-1, 1])
      rod(shelf, brass, [s * 0.57, -0.19, -0.1], [s * 0.57, -0.01, 0.068], 0.011)
    print(0.95, 2.168, 0.68, 0.55, 'houses')
    for (let i = 0; i < 5; i++) {
      const h = 0.172 + (i % 3) * 0.045
      const book = pad(
        shelf,
        [0xc24836, 0x31548d, 0xfbc64f, 0x188978, 0xf59652][i],
        0.38 + 0.052 * i,
        0.024 + h / 2,
        0.016,
        0.051,
        h,
        0.128,
        0.004,
      )
      pad(book, 0xffe7a5, 0, h * 0.27, 0.065, 0.037, 0.011, 0.003, 0.001)
    }
    trailingPlant(shelf, -0.54, 0.025, 0.02)
  } else if (x === 3.78 && z === 3.21) {
    print(0.74, 1.71, 0.89, 0.73, 'leaf')
    print(1.57, 1.71, 0.63, 0.73, 'sun')
  } else if (x === 0 && z > 5) {
    print(1.84, 1.72, 0.79, 0.69, 'sun')
  } else if (z === 5.46 && width > 3) {
    print(1.07, 1.6, 1.06, 0.68, 'ridges')
  }
}
function trailingPlant(parent, x, y, z) {
  const pot = group(parent, 'Pothos', x, y, z)
  rod(pot, 0xe47541, [0, 0, 0], [0, 0.17, 0], 0.083, 0.112)
  rod(pot, 0xffae6d, [0, 0.134, 0], [0, 0.17, 0], 0.119)
  rod(pot, 0x66323e, [0, 0.169, 0], [0, 0.172, 0], 0.101)
  for (let i = 0; i < 5; i++) {
    const a = i * 1.72
    const p = new T.Vector3(0, 0.17, 0)
    for (let j = 0; j < 5 + i; j++) {
      const q = new T.Vector3(
        Math.cos(a) * Math.min(0.18, j * 0.055) + 0.021 * Math.sin(j),
        0.25 - j * 0.053 + 0.07 * Math.sin(0.63 * j),
        0.052 + Math.min(3, j) * 0.045 + 0.043 * Math.sin(a),
      )
      rod(pot, 0x287a58, p.toArray(), q.toArray(), 0.004)
      const leaf = mesh(
        pot,
        new T.SphereGeometry(1, 10, 8),
        [0x72b746, 0x258861, 0x51b965][(j + i) % 3],
        q.x + 0.026 * (j % 2 ? 1 : -1),
        q.y,
        q.z,
      )
      leaf.scale.set(0.031, 0.055, 0.013)
      leaf.rotation.z = j % 2 ? 0.73 : -0.73
      p.copy(q)
    }
  }
  return pot
}

// Slightly overstuff each face to break up the hard edges of a box.
function upholstery(parent, color, x, y, z, w, h, d) {
  const fabric = (upholstery.map ??= grainTexture(true))
  const seat = pad(parent, color, x, y, z, w, h, d, Math.min(w, h, d) * 0.38)
  seat.material.map = fabric
  seat.material.roughness = 0.96
  const p = seat.geometry.attributes.position
  for (let k = 0; k < p.count; k++) {
    const u = (p.getX(k) * 2) / w,
      v = (p.getY(k) * 2) / h,
      b = (p.getZ(k) * 2) / d
    p.setXYZ(
      k,
      p.getX(k) + 0.012 * u * (1 - v * v) * (1 - b * b),
      p.getY(k) + 0.021 * v * (1 - u * u) * (1 - b * b),
      p.getZ(k) + 0.02 * b * (1 - u * u) * (1 - v * v),
    )
  }
  seat.geometry.computeVertexNormals()
  return seat
}
function mug(parent, x, y, z, color, held = false) {
  const g = group(parent, 'Espresso', x, y, z)
  rod(g, color, [0, 0.004, 0], [0, 0.091, 0], 0.041, 0.055)
  mesh(g, new T.TorusGeometry(0.052, 0.004, 8, 32), 0xffe6ce, 0, 0.091, 0).rotation.x = Math.PI / 2
  rod(g, 0x79391d, [0, 0.086, 0], [0, 0.092, 0], 0.048)
  rod(g, 0xe2924b, [0, 0.092, 0], [0, 0.093, 0], 0.042)
  mesh(g, new T.TorusGeometry(0.028, 0.009, 8, 24), color, 0.053, 0.052, 0)
  if (!held) contact(g, 0, 0.002, 0, 0.19, 0.16)
  return g
}
function paperback(g, x, y, z, w, d, color, angle) {
  const b = group(g, 'Hardback', x, y, z)
  b.rotation.y = angle
  pad(b, 0xf5d9b7, 0, 0.026, 0, w - 0.009, 0.042, d - 0.012, 0.004)
  for (const h of [0.004, 0.049]) pad(b, color, 0, h, 0, w, 0.008, d, 0.003)
  pad(b, color, w / 2 - 0.006, 0.026, 0, 0.013, 0.052, d, 0.006)
  pad(b, brass, 0, 0.054, -d * 0.21, w * 0.58, 0.002, 0.012, 0.001)
  pad(b, brass, 0, 0.054, -d * 0.13, w * 0.36, 0.002, 0.005, 0.001)
  return b
}
function dressRoom(root) {
  const fabric = (upholstery.map ??= grainTexture(true))
  const woodMap = (dressRoom.wood ??= grainTexture(false))
  const woodColors = new Set([oak, 0xad5f34, 0x99512c, 0xb75c2f, 0xc17b48])
  const upholsteryColors = new Set([
    0x42263b, 0x694052, 0x784758, 0x972d46, 0xad3046, 0xffe6c6, 0xf5d8b7, 0x37334e,
  ])
  root.traverse((o) => {
    if (!o.material?.isMeshStandardMaterial) return
    const m = o.material,
      c = m.color.getHex()
    if (woodColors.has(c)) {
      m.map = woodMap
      m.roughness = 0.54
    } else if (upholsteryColors.has(c)) m.map = fabric
    else if (c === brass) {
      m.metalness = 0.42
      m.roughness = 0.29
    }
  })
}

function printArt(style) {
  // Screen-printed wall art, with a different motif on each wall.
  return artwork(640, 480, ({ c, rect, disc, polygon, gradient, random }) => {
    if (style === 'ridges') {
      gradient('#225079', '#53b2ab', '#ffdd8d')
      disc('#ffe59a', 426, 131, 75)
      polygon('#a5d6c3', [
        [0, 304],
        [132, 168],
        [201, 227],
        [335, 77],
        [610, 312],
        [640, 263],
        [640, 480],
        [0, 480],
      ])
      polygon('#f9efcc', [
        [236, 189],
        [335, 77],
        [403, 135],
        [369, 132],
        [346, 162],
        [318, 130],
        [282, 174],
      ])
      polygon('#17606b', [
        [0, 362],
        [86, 252],
        [176, 279],
        [320, 402],
        [535, 211],
        [640, 255],
        [640, 480],
        [0, 480],
      ])
      for (let i = 0; i < 60; i++) {
        const x = i * 11
        polygon('#18354e', [
          [x - 42, 480],
          [x, 360 + 54 * Math.sin(x / 143) - random() * 64],
          [x + 42, 480],
        ])
      }
    } else if (style === 'sun') {
      rect('#fff2d6', 0, 0, 640, 480)
      disc('#ec5937', 320, 173, 116)
      for (let i = 0; i < 6; i++) rect('#fff2d6', 0, 168 + i * 21, 640, 3 + i * 1.5)
      for (let i = 0; i < 4; i++) {
        const line = []
        for (let x = 0; x <= 640; x += 5) line.push([x, 275 + 41 * i + 33 * Math.sin(x / 99 + i)])
        polygon(['#eba532', '#b64d39', '#147675', '#123744'][i], [[0, 480], ...line, [640, 480]])
      }
    } else if (style === 'leaf') {
      rect('#edbb77', 0, 0, 640, 480)
      disc('#f9e1b5', 334, 242, 199)
      c.translate(300, 450)
      c.rotate(0.15)
      rect('#143d41', -5, -356, 10, 377)
      for (let i = 0; i < 7; i++) {
        c.save()
        c.translate(0, -38 - i * 42)
        c.rotate((i % 2 ? -1 : 1) * (1.26 - 0.12 * i))
        c.fillStyle = i % 2 ? '#155450' : '#16857c'
        c.beginPath()
        c.ellipse(0, -97 + i * 6, 39, 99 - i * 6, 0, 0, Math.PI * 2)
        c.fill()
        c.restore()
      }
    } else {
      rect('#f1dcb8', 0, 0, 640, 480)
      disc('#e8723a', 455, 124, 69)
      for (let i = 0; i < 9; i++) {
        const x = i * 79 - 25,
          y = 210 + 68 * Math.cos(i * 1.7)
        rect(['#de9d52', '#c45140', '#203e60', '#16878a'][i % 4], x, y, 80, 480)
        polygon('#322f48', [
          [x - 4, y],
          [x + 40, y - 63],
          [x + 84, y],
        ])
        for (let j = 0; j < 4; j++)
          for (const dx of [18, 48]) rect('#ffe7aa', x + dx, y + 24 + j * 64, 13, 31)
      }
    }
  })
}
function sketch() {
  return artwork(400, 800, ({ c, rect, disc }) => {
    rect('#fff1dc', 0, 0, 400, 800)
    c.lineWidth = 5
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.strokeStyle = '#224e68'
    for (const [x, y, w, h] of [
      [45, 168, 310, 183],
      [46, 450, 125, 155],
      [223, 450, 125, 155],
    ]) {
      c.strokeRect(x, y, w, h)
      for (let i = 0; i < 3; i++)
        rect(i ? '#889099' : '#307d8e', x + 12, y + 17 + 19 * i, i === 1 ? w * 0.7 : w * 0.38, 6)
    }
    c.beginPath()
    c.moveTo(69, 320)
    for (const [a, b] of [
      [110, 264],
      [151, 297],
      [221, 243],
      [250, 278],
      [330, 213],
      [330, 237],
      [330, 213],
      [302, 210],
    ])
      c.lineTo(a, b)
    c.stroke()
    for (const x of [105, 285]) {
      c.beginPath()
      c.moveTo(200, 355)
      c.lineTo(200, 398)
      c.lineTo(x, 398)
      c.lineTo(x, 450)
      c.stroke()
      disc('#ee754d', x, 449, 9)
      rect('#ef9c5e', x - 24, 557, 52, 16)
    }
    rect('#eeb048', 264, 95, 71, 65)
    rect('#ffa591', 189, 111, 63, 61)
  })
}
function bloom(parent, x, y, z, size, color, opacity) {
  const texture = (bloom.map ??= artwork(128, 128, ({ glow }) => {
    glow(64, 64, 63, '#ffffffb0')
    glow(64, 64, 29, '#ffffffde')
    glow(64, 64, 12, 'white')
  }))
  const flare = new T.Sprite(
    new T.SpriteMaterial({
      map: texture,
      color,
      opacity,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  flare.scale.setScalar(size)
  flare.position.set(x, y, z)
  parent.add(flare)
  return flare
}

export {
  artwork,
  prague,
  landscape,
  picture,
  grainTexture,
  contact,
  decorateWall,
  trailingPlant,
  upholstery,
  mug,
  paperback,
  dressRoom,
  printArt,
  sketch,
  bloom,
}
