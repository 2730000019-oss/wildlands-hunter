# Wildlands Hunter

A responsive Three.js browser-based wildlife exploration game for desktop and mobile.

## Run locally
Run `python3 -m http.server 8000` in the project folder and open `http://localhost:8000`. The game loads Three.js from jsDelivr, so internet access is required.

## Controls
- **Desktop:** WASD / arrow keys to move, E to enter or exit the 4x4, T to reveal tracks, Q to open a combine-like-terms challenge, Space to use the wildlife scanner.
- **Mobile:** Use the on-screen joystick to move and drag the right side of the screen to look. Use the buttons for vehicle, math, scanner, and tracks.

## World and graphics
- Procedurally streamed forest chunks expand around the player as they explore.
- Distant chunks are unloaded to manage memory and performance.
- Large continuous terrain, forest obstacles, rocks, and changing day/night lighting.
- Real-time shadows, ACES tone mapping, textured ground and atmospheric fog.
- Graphics quality is bounded by the browser, GPU, memory, and device performance.

## Gameplay
Explore the forest, find animal tracks, solve combine-like-terms questions to earn scanner charges, and use the non-lethal wildlife scanner near the deer. Drive the 4x4 through the reserve; collisions with trees reduce vehicle condition and cause the jeep to bounce back. Wildlife is observed and tagged without harm.

## Tech
- Three.js 0.161
- JavaScript ES modules
- Responsive HTML and CSS
