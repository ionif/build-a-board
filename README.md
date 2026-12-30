# Build a Board

![Build a Board with graphics uploaded to the top sheet and base, next to the sidebar of shape and graphic controls](docs/screenshot.jpg)

<sub>Top sheet art by [@extra_hot_club_mix](https://www.instagram.com/extra_hot_club_mix/), base art by [@spiffie.hippie](https://www.instagram.com/spiffie.hippie/) on Instagram.</sub>

A browser-based 3D custom snowboard designer, built with React, Three.js (React Three Fiber), TypeScript and styled-components. Riders shape a board with sliders, drop their own artwork on it, and send the finished spec sheet to a shop by email.

Made with [Claude](https://claude.ai).

## Features

- **Procedural 3D board.** The geometry is generated live from the specs: length, waist / nose / tail width, core thickness, sidecut radius and type (radial, progressive, linear), tip shapes (rounded, blunt, pintail, swallowtail) and profile (camber, rocker, flat). The outline hits the nose and tail widths exactly at the contact points, and a radial sidecut is a true arc of the radius shown. Nose and tail can be 26 to 34 cm, and always stay at least 1 cm wider than the waist.
- **Binding inserts.** Stance width and setback move the insert pattern on the board.
- **Your own graphics.** Upload a PSD, PNG or JPG for the top sheet and base. Photoshop files are flattened in the browser with [ag-psd](https://github.com/Agamnentzar/ag-psd); portrait artwork is rotated to fit automatically.
- **Studio viewer.** Orbit the board in 3D or switch to flat top, base and side views.
- **Spec pack.** Riders can email their design to the shop (via [Web3Forms](https://web3forms.com)) or download it. Either way the .zip holds the spec sheet, the original artwork and `board-outline.dxf`.
- **DXF outline.** A 1:1 drawing in millimetres for CNC routers, laser cutters and CAD: the board outline as one closed polyline (layer `OUTLINE`, nose towards +X, centred on the origin, within 0.01 mm of the true curve) and a 6 mm circle at each binding insert (layer `INSERTS`; set the real drill size in your CAM). It's AutoCAD R12 DXF, which nearly everything opens.

## Getting started

Requires [Node.js](https://nodejs.org) 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

### Email inquiries (optional)

Inquiries are sent with Web3Forms, which needs a free access key:

1. Get a key at [web3forms.com](https://web3forms.com). Submissions go to the email address you sign up with.
2. Copy `.env.example` to `.env.local` and set `VITE_WEB3FORMS_ACCESS_KEY`.
3. When deploying, add the same variable in your host's environment settings.

Attaching the spec pack to the email needs a paid Web3Forms plan (up to 5 MB). If the pack is too big or can't be attached, the specs are still sent, the email tells the shop to ask for the files, and the rider is told to download their pack.

Without a key, everything else works and riders can still download their spec pack.

## Building and deploying

```bash
npm run build
```

The result in `dist/` is a static site that any static host can serve (Vercel, Netlify, GitHub Pages and so on).

### Embedding in a store

To put the designer on a store page (Big Cartel, Shopify, Squarespace and the like), host it, then embed it with an iframe:

```html
<iframe src="https://your-deployment.example.com" title="Build a board"
  style="width:100%;height:800px;border:0;border-radius:12px"
  allow="fullscreen; clipboard-write"></iframe>
```

## Project layout

```
src/
  App.tsx                      app state wiring: uploads, sending, downloading
  types.ts                     board spec types
  state/                       reducer and app state types
  components/
    viewer/                    3D scene, board model, camera, view buttons
    sidebar/                   spec sliders, option buttons, artwork uploads
    inquiry/                   send-to-shop form and 2D blueprints
  utils/
    snowboardGeometry.ts       procedural board outline, profile and mesh
    specs.ts                   defaults, slider ranges and units, sidecut coupling
    specHints.ts               plain-language hints shown under controls
    specFormatter.ts           spec sheet text
    designPackage.ts           .zip of the spec sheet, DXF and artwork
    dxf.ts                     DXF export of the outline and inserts
    inquiry.ts                 form validation and sending through Web3Forms
    psdParser.ts               PSD / image loading and orientation
  styles/                      global styles and theme colours, shared buttons, spinner, breakpoint
```

All lengths in the specs are in meters; the sidebar converts to cm, mm or inches for display.

Styles live next to the components that use them, as styled-components. Theme colours are CSS variables (set in `styles/GlobalStyle.ts`) so the SVG blueprints can use them too.

## Tests

```bash
npm test
```

Unit tests cover the geometry (including the sidecut hitting the set widths and graphics not being mirrored), the spec coupling, the DXF export, the spec sheet text, and validating and sending inquiries.

## Contributing

Issues and pull requests are welcome.

## License

[MIT](LICENSE) © 2026 Alex Ionkov
