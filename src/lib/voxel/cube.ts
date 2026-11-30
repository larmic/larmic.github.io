// Geometrie eines Voxel-Würfels in 2:1-Dimetrie. Ein Würfel ist 80 breit und 84,8 hoch:
// oben eine Raute (80 × 40), darunter die beiden sichtbaren Seiten (je 44,8 hoch).

export type Matrix = [number, number, number, number, number, number];

const CUBE_W = 80;
const CUBE_H = 84.8;
const HALF_W = CUBE_W / 2; // 40
const STEP_Y = 20; // halbe Rautenhöhe
const LEVEL = CUBE_H - 2 * STEP_Y; // 44,8: Höhe einer Seite = eine Ebene
export const CUBE_VIEWBOX = `0 0 ${CUBE_W} ${CUBE_H}`;

// Matrizen, die eine 8×8-Textur auf die drei sichtbaren Flächen legen (ein Texel = 1/8 Kante)
const TEXELS = 8;
export const FACE_TOP: Matrix = [HALF_W / TEXELS, STEP_Y / TEXELS, -HALF_W / TEXELS, STEP_Y / TEXELS, HALF_W, 0];
export const FACE_LEFT: Matrix = [HALF_W / TEXELS, STEP_Y / TEXELS, 0, LEVEL / TEXELS, 0, STEP_Y];
export const FACE_RIGHT: Matrix = [HALF_W / TEXELS, -STEP_Y / TEXELS, 0, LEVEL / TEXELS, HALF_W, 2 * STEP_Y];
