# S&H Auto Finder — Hero Asset Slots

Replace or add your production media files in this directory (`/public/hero/`):

1. **`mustang.mp4`** (Recommended <= 5 MB)
   - Looping, muted Ford Mustang GT video in motion (`1280x720` or `1920x1080`, H.264 MP4, `-movflags +faststart`).
   - Lazy-loaded automatically after the poster renders on capable devices.

2. **`mustang-poster.jpg`** (Optional override)
   - A fast, high-resolution poster image (`mustang-poster.svg` is currently provided as the default lightweight fallback poster).
   - If you add `mustang-poster.jpg`, update `POSTER_SRC` in `src/components/home/MustangHero.tsx` (or replace `mustang-poster.svg`).

3. **`mustang.glb`** (Optional 3D Mustang GT model)
   - Compressed GLB/GLTF 3D model (Draco/meshopt compressed, <= 5 MB recommended).
   - Name your node groups/meshes with keywords `wheel`, `door`, `hood`, `engine`, `seat`, `bumper` so GSAP ScrollTrigger separates each part accurately.
   - When `mustang.glb` is absent, the hero automatically renders a built-in Three.js 3D Mustang GT fastback with separated `wheels`, `doors`, `hood`, `engine`, `seats`, and `bumpers`.
