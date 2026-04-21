## Plan: React Three.js Infinite City Flight Game

Build a React + Three.js app where the player flies a realistic 3D airplane through a procedurally generated infinite city using arrow-key controls, with PBR materials, post-processing effects, and full industry-standard tooling (ESLint flat config, Prettier, TypeScript strict mode).

**Decisions**: Arrow keys only (Up/Down = pitch, Left/Right = roll, constant auto-thrust) · Realistic PBR visuals · TypeScript strict · npm · Vite · Zustand for state · Rapier for physics · Chunk-based city with InstancedMesh + LOD · Ship a placeholder `.glb` airplane model

---

### Phase 1 — Project Scaffold & Tooling

1. **Initialize Vite project** — `npm create vite@latest . -- --template react-ts`
2. **Install core deps** — `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`, `@react-three/postprocessing`, `zustand`
3. **Install dev deps** — `eslint`, `prettier`, `eslint-config-prettier`, `eslint-plugin-react-hooks`, `@types/three`
4. **ESLint flat config** — `eslint.config.js` with TypeScript + React rules + Prettier integration
5. **Prettier config** — `.prettierrc` (singleQuote, semi, trailingComma)
6. **TypeScript** — `tsconfig.json` with `strict: true`, `@/` path alias
7. **npm scripts** — `lint`, `lint:fix`, `format`, `format:check`
8. **`.editorconfig`** — consistent indentation/encoding

**Verify**: `npm run lint` and `npm run format:check` pass clean.

---

### Phase 2 — Core 3D Scene & Airplane

9. **Scene entry** — `src/components/Scene.tsx` with R3F `<Canvas>`, PerspectiveCamera (FOV ~75), `<Physics>` provider
10. **Airplane component** — `src/components/Airplane.tsx` — load `.glb` via `useGLTF()`, wrap in Rapier `<RigidBody>` (dynamic, damped), attach third-person chase camera
11. **Flight controls hook** — `src/hooks/useFlightControls.ts` — arrow keys apply torque impulses (pitch on X, roll on Z), constant forward thrust via `addForce`, banking yaw derived from roll, `Quaternion.slerp()` for smooth interpolation
12. **Game state store** — `src/store/gameStore.ts` via Zustand — player position, velocity, chunk coords, distance, pause state

**Verify**: Airplane renders and responds to arrow keys, camera follows smoothly.

---

### Phase 3 — Procedural Infinite City

13. **Chunk manager** — `src/systems/CityChunkManager.tsx` — compute surrounding chunks (5×5 grid), load/unload as airplane moves
14. **Building generator** — `src/components/CityChunk.tsx` — seeded random (chunk coords as seed), `InstancedMesh` with `BoxGeometry` of varying dimensions, PBR `MeshStandardMaterial` (glass/concrete), emissive window grid
15. **Ground plane** — road grid texture per chunk
16. **LOD** — Three.js `LOD` object: full detail near, simplified far

**Verify**: Fly in any direction — new chunks appear seamlessly, old ones unload. FPS ≥ 30.

---

### Phase 4 — Lighting, Atmosphere & Post-Processing

17. **Lighting** — `DirectionalLight` (sun + shadows), `HemisphereLight`, drei `<Environment preset="city">`
18. **Fog** — `FogExp2` for distance haze
19. **Skybox** — drei `<Sky>` or `<Environment>` HDR
20. **Post-processing** — `<EffectComposer>` with Bloom, SSAO, ACES ToneMapping, Vignette

**Verify**: Realistic shadows, fog fades distant buildings, bloom on emissive windows.

---

### Phase 5 — HUD & Polish

21. **HUD overlay** — `src/components/HUD.tsx` — speed, altitude, distance, compass (CSS overlay on canvas)
22. **Collision** — Rapier collision events → camera shake + respawn at last safe position
23. **Sound** *(optional stretch)* — engine hum via Web Audio / drei `<PositionalAudio>`
24. **Performance** — drei `<Stats>` in dev, `<AdaptiveDpr>`, shadow map limits, frustum culling

**Verify**: HUD shows real-time data. Building collision triggers reset. Steady 30+ FPS.

---

### Relevant Files

- `eslint.config.js` / `.prettierrc` / `tsconfig.json` / `vite.config.ts` — tooling config
- `src/App.tsx` — root, renders Scene
- `src/components/Scene.tsx` — Canvas + Physics + lighting + post-processing composition
- `src/components/Airplane.tsx` — 3D model + RigidBody + chase camera
- `src/components/CityChunk.tsx` — instanced buildings per chunk
- `src/systems/CityChunkManager.tsx` — chunk load/unload logic
- `src/components/Lighting.tsx` / `PostProcessing.tsx` / `HUD.tsx`
- `src/hooks/useFlightControls.ts` — input → physics forces
- `src/store/gameStore.ts` — Zustand game state
- `public/models/airplane.glb` — placeholder 3D model

### Verification (End-to-End)

1. `npm run lint` — zero errors
2. `npm run format:check` — all formatted
3. `npm run build` — clean production build
4. `npm run dev` → airplane visible in city, arrow keys fly it
5. Fly 60+ seconds in one direction — infinite generation, no memory leaks
6. Collide with building — respawn works

### Excluded

- Multiplayer / networking
- Mobile / touch controls
- Day/night cycle
- Gamepad support
- Score persistence / leaderboard
