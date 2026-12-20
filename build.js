import { cpSync, rmSync } from 'node:fs'

// Keep the browser's import map local. Only ship the two addons we use.
function build() {
  rmSync('dist', { recursive: true, force: true })
  cpSync('src', 'dist', { recursive: true })
  cpSync('node_modules/three/build/three.module.min.js', 'dist/vendor/three.js')
  for (const file of ['controls/OrbitControls.js', 'geometries/RoundedBoxGeometry.js']) {
    cpSync('node_modules/three/examples/jsm/' + file, 'dist/vendor/' + file)
  }
  for (const file of ['LICENSE', 'THREE-LICENSE']) cpSync(file, 'dist/' + file)
}
build()
