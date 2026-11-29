// Coordinates are traced in the master thali still's 960 × 640 image space.
// The same normalized crop is used by the 600px mobile source.
export const PLATE_CHAPTERS = [
  { name: 'Rice', title: 'At the centre, rice.', detail: 'A mound of white rice anchors the thali. A curry leaf catches the light against the grains.' },
  { name: 'Dal', title: 'A ladle of gold.', detail: 'The yellow dal takes its place beside the rice. A dried chilli rests on its surface.' },
  { name: 'Vegetables', title: 'Colour around the rim.', detail: 'Small brass bowls bring colour to the outer ring, from deep beetroot red to the warm yellow of potato.' },
  { name: 'Chutneys', title: 'The finishing spoonful.', detail: 'Green, red and pale coconut-coloured chutneys complete the circle. Each has a place within reach.' },
] as const

export const PLATE_BOWLS = [
  { x: 332, y: 178, rx: 75, ry: 75, chapter: 1, dx: -38, dy: -29 },
  { x: 269, y: 306, rx: 71, ry: 70, chapter: 1, dx: -49, dy: -8 },
  { x: 481, y: 126, rx: 83, ry: 82, chapter: 2, dx: 4, dy: -42 },
  { x: 621, y: 187, rx: 72, ry: 71, chapter: 2, dx: 27, dy: -29 },
  { x: 661, y: 316, rx: 72, ry: 68, chapter: 2, dx: 45, dy: 0 },
  { x: 630, y: 443, rx: 63, ry: 62, chapter: 2, dx: 35, dy: 24 },
  { x: 290, y: 431, rx: 53, ry: 53, chapter: 3, dx: -31, dy: 24 },
  { x: 383, y: 515, rx: 58, ry: 57, chapter: 3, dx: -15, dy: 35 },
  { x: 501, y: 518, rx: 60, ry: 59, chapter: 3, dx: 10, dy: 41 },
] as const
