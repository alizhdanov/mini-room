# Mini Room

A little corner of my Prague apartment, built with Three.js. I started with the curve of the bay window and ended up animating the filament guide on my 3D printer.

[Visit the room](https://mini-room.netlify.app/) · [Ali Zhdanov](https://alizhdanov.dev/)

Pick the desk, armchair, sofa or printer. Drag to orbit and scroll or pinch to zoom. Try the lamps and the hanging ornament. The arrow keys move between activities and Escape takes you home.

## Run locally

Use Node.js 22 or newer and a browser with WebGL 2.

```sh
npm ci
npm run dev
```

Open [localhost](http://127.0.0.1:8119/). Refresh after editing a file. Restart the server when adding files.

## Borrow a model

Everything in [src/models](src/models) is built in JavaScript. Dimensions are in metres, with Y pointing up. Some models paint their own textures using a browser canvas.

```js
import { makePrinter } from './src/models/printer.js'

const printer = makePrinter()
printer.position.set(1, 0, 2)
scene.add(printer) // your Three.js scene
```

The [desk](src/models/workspace.js), [reading corner](src/models/nook.js) and [lounge](src/models/lounge.js) also return Three.js groups. The [character](src/models/ali.js) returns a root group and a wardrobe function. Keep the shared geometry and texture helpers alongside the models.

## How it works

- [interior.js](src/interior.js) builds the curved walls, lays the parquet and places furniture.
- [room.js](src/room.js) coordinates the poses, camera and lighting. If you switch activities halfway through a fade, the next transition starts with the current visibility of each pose.
- [interactions.js](src/interactions.js) handles picking, touch gestures and keyboard navigation.

Run `npm test` to check framing, reach, occlusion, gestures and transitions with a stubbed renderer. Run `npm run build` to create a self-contained static site in `dist/`. The browser loads Three.js and its two addons locally through an import map.

## License

[MIT](LICENSE). Three.js is distributed under its [own MIT license](THREE-LICENSE).
