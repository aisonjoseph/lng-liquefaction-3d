# LNG liquefaction train in 3D

An interactive 3D concept model of one 7.8 MMTPA LNG liquefaction train of the AP-X type, cooled by propane, mixed refrigerant and nitrogen. It covers the plant from gas reception to the LNG storage tanks.

- Tap any vessel, machine or pipe for its details
- "See inside" shows tube coils, column trays and compressor wheels
- A 12-stop tour follows the gas through the plant
- Pipe services can be switched on and off
- A slider rescales the main flows between 7 and 8 MMTPA; the geometry stays drawn at 7.8

## Run it

Browsers block JavaScript modules opened straight from disk, so serve the folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. There is no build step.

## Files

| Path | Contents |
| --- | --- |
| `index.html` | Page, styles, design notes and sources |
| `plant.js` | Equipment, pipelines and tour |
| `kit.js` | Drawing helpers for vessels, machines, steelwork and pipes |
| `app.js` | Scene, camera, selection and panels |
| `lib/` | three.js 0.160.1 and OrbitControls (MIT, licence included) |
| `model/lng-train-7.8mmtpa.glb` | The same model for Blender and other 3D viewers, in metres |

## Limits

This is a concept model, not a construction design. Train capacity, the turbine arrangement, total refrigeration power and the main LNG temperatures come from published sources, linked in the page's Design tab. The layout, tags, most equipment sizes, refrigerant pressures and the power split are estimates.
