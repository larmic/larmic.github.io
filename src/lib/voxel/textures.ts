// Pixel-Raster der Voxel-Grafik: 8×8-Texturen des Grasblocks (Favicon, App-Icons, Signet im Kopf, Vorschaubild).
// Jeder Buchstabe einer Zeile ist ein Pixel; die Palette ordnet ihm Farbschichten [Farbe, Deckkraft] zu.

type Layer = [string, number];
export type Palette = Record<string, Layer[]>;
export type Grid = string[];

export const GRASS_SIDE: Grid = ["GlGGGGlG", "GGgGlGGg", "gDGgDGgD", "DDDDdDDD", "DdDeDDDd", "DDDDDDeD", "eDdDDdDD", "DDDDeDDD"];
export const GRASS_TOP: Grid = ["GgGGlGGG", "GGGgGGGl", "lGGGGgGG", "GGgGGGGG", "GGGGlGgG", "GgGGGGGG", "GGGlGGgG", "gGGGGlGG"];
export const PAL_GRASS: Palette = {"G": [["#6dbd47", 1]], "g": [["#58a73a", 1]], "l": [["#88d45c", 1]], "D": [["#9b6a43", 1]], "d": [["#7d5232", 1]], "e": [["#b27f53", 1]]};
