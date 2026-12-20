import { WebGLRenderer } from 'three'
import { startRoom } from './room.js'

const canvas = document.querySelector('canvas')
const context = canvas.getContext('webgl2', { antialias: true, alpha: true })
if (context) {
  startRoom(new WebGLRenderer({ canvas, context, alpha: true, antialias: true }))
} else {
  document.body.setAttribute('data-unavailable', '')
  document.querySelector('#fallback').hidden = false
}
