// The pixel art animals, drawn as text with one letter per pixel.

// What color each letter is. A "." is see-through.
export const COLORS: Record<string, string> = {
  k: "#2f3440", // outline
  g: "#8f98a6", // fur
  h: "#b7bfcb", // fur highlight
  l: "#d8dde4", // belly
  w: "#ffffff", // eye shine, and the birds' faces and bellies
  p: "#f0a3b1", // blush
  n: "#5a4148", // nose
  d: "#4a5162", // feather highlight
  y: "#f7c65b", // the puffin's beak goes y, o, r from its face to the tip
  o: "#f08a3c",
  r: "#d9482b",
  // these are only used in people's own drawings
  t: "#8a5a3c",
  e: "#5fa463",
  b: "#4f8fd0",
  v: "#9b7bc8",
};

// Leaping seal, facing right, front flipper reaching down to hold its phone.
export const LEAP_A = [
  ".....................kkkkkk.......",
  ".................kkkkhhhggggkk....",
  "..............kkkghhhhggggggggk...",
  "............kkgghhgggggggggggggk..",
  "..........kkggggggggggggggkkggggk.",
  "........kkggggggggggggggggwkggggk.",
  "......kkggggggggggggggggggkkgggggk",
  "kk.kkkggggggggggggggggggggppgggggn",
  "kgkkgggggggggggggggggllllllllggkk.",
  "kggkggggggggggllllllllllllllkk....",
  "kgk.kkgggggllllllllllllllgggkk....",
  "kk.....kkkkllllllllllkkkkggggg....",
  "...........kkkkkkkkkkkkkkkgggg....",
  "..........................kgggggk.",
  "...........................kkkkk..",
];
// Frame B flicks the tail up.
const TAIL_B: Record<number, string> = { 6: "kk..", 7: "kgkk", 8: "kggk", 9: "kgkk", 10: "kk..", 11: "...." };
export const LEAP_B = LEAP_A.map((row, i) => (TAIL_B[i] ? TAIL_B[i] + row.slice(4) : row));

// Seal head poking out of the water. Frame B blinks.
export const HEAD_A = [
  "....kkkkkkkk....",
  "..kkhhhgggggkk..",
  ".khhggggggggggk.",
  "khgggggggggggggk",
  "kgggwkggggwkgggk",
  "kgggkkggggkkgggk",
  "kgppgggnngggppgk",
  "kgglllkllklllggk",
  "kggglllkklllgggk",
  "kggggggggggggggk",
  "kggggggggggggggk",
  "kggggggggggggggk",
];
export const HEAD_B = HEAD_A.map((row, i) => (i === 4 ? "kggggggggggggggk" : row));

// Seal resting on land with its head up, facing right. Frame B blinks and lifts its tail.
export const SIT_A = [
  "..................kkkkkk....",
  ".................khhhgggkk..",
  "................khhggggggk..",
  "................khgggwkggk..",
  "kkk.............kggggkkgggk.",
  "kggk...........kgggggppggnk.",
  ".kggk....kkkkkkkggggglllggk.",
  "..kggkkkkhhhhhggggggllllkk..",
  "...kgggghhgggggggggglllk....",
  "...kggggggggggggggglllllk...",
  "...kkgggggggggggggglllllk...",
  "....kkggggggggglllllllllk...",
  "......kkkklllllllllkkggggk..",
  "..........kkkkkkkkk..kkkkk..",
];
const SIT_TAIL_B: Record<number, string> = { 3: "kkk..", 4: "kggk.", 5: "kggk.", 6: ".kggk" };
export const SIT_B = SIT_A.map((row, i) =>
  (SIT_TAIL_B[i] ? SIT_TAIL_B[i] + row.slice(5) : row).replace("wk", i === 3 ? "gg" : "wk"),
);

// Puffin flying to the right, with its wing up and then down.
export const PUFFIN_A = [
  ".....kkk.................",
  ".....kddkk...............",
  "......kdddkk.............",
  "......kkdddkk............",
  ".......kkdddkk..kkkk.....",
  "........kkdddkkkkkkkk....",
  "kk.......kkddkkkkwwwwyo..",
  "kkkk...kkkkkkkkkwwkkwyoo.",
  ".kkkkkkkkkkkkkkkwwkkwyoor",
  "...kkkkkkkkkkkkkkwwwwyor.",
  ".....kkwwwwwkkkkkkwwl....",
  "...oolwwwwwwwwwwwwwl.....",
  "..oo...lllwwwwwwlll......",
  "..........lllll..........",
  ".........................",
  ".........................",
  ".........................",
];
export const PUFFIN_B = [
  ".........................",
  ".........................",
  ".........................",
  "................kkkk.....",
  "...............kkkkkk....",
  "kk.............kkwwwwyo..",
  "kkkk...kkkkkkkkkwwkkwyoo.",
  ".kkkkkkkkkkkkkkkwwkkwyoor",
  "...kkkkkkdddkkkkkwwwwyor.",
  ".....kwwkdddkkkkkkwwl....",
  "...oolwkdddkkwwwwwwl.....",
  "..oo...kdddkwwwwlll......",
  "......kdddkklll..........",
  "......kddkk..............",
  ".....kddkk...............",
  ".....kkk.................",
  ".........................",
];

// Penguin diving down to the right, with its wing up and then down.
export const PENGUIN_A = [
  ".......kkk..................",
  ".......kddk.................",
  "........kddkk...............",
  "o........kddkk..............",
  "ookkkkkkkkkdddk.............",
  ".okkkkkkkkkkkddkkkkkkkkkk...",
  "ookkkkkkkkkkkkkkkkkkkkkkkk..",
  "o..kkwwwwwkkkkkkkkkkkkwwwk..",
  "....kkwwwwwwwwwkkkkkkwwkwk..",
  ".....kkkwwwwwwwwwwkkkwwwwkoo",
  ".......kkkwwwwwwwwwwkywwkkoo",
  ".........kkkllllwwwwyywkkk..",
  "...........kkkkkllllwwkkk...",
  "...............kkkkkkkkk....",
];
export const PENGUIN_B = [
  "............................",
  "............................",
  "............................",
  "o...........................",
  "ookkkkkkkkkkkkk.............",
  ".okkkkkkkkkkkkkkkkkkkkkkk...",
  "ookkkkkkkkkkkkkkkkkkkkkkkk..",
  "o..kkwwwwwkkkkkkkkkkkkwwwk..",
  "....kkwwwwwkkddkkkkkkwwkwk..",
  ".....kkkwkkdddkkwwkkkwwwwkoo",
  ".......kkdddkkwwwwwwkywwkkoo",
  "......kkddkkllllwwwwyywkkk..",
  "......kddkkkkkkkllllwwkkk...",
  "......kkkk.....kkkkkkkkk....",
];

// A custom animal is saved as one long string: frame 1 and then frame 2, one letter per square, row by row.
// After the squares come up to 8 colors people picked themselves, like "#ff8800#3a7bd5", and the digits 0 to 7
// in the squares are those colors in order. The API only takes this shape, so changing it means changing routes/profile.ts too.
export const DRAWING_WIDTH = 28;
export const DRAWING_HEIGHT = 18;
export const MAX_PICKED = 8;
const SQUARES = DRAWING_WIDTH * DRAWING_HEIGHT * 2;

// Cuts that string into rows for PixelArt, with a list of rows for each frame.
export function drawingFrames(drawing: string): string[][] {
  const rows = drawing.slice(0, SQUARES).match(new RegExp(`.{${DRAWING_WIDTH}}`, "g")) ?? [];
  return [rows.slice(0, DRAWING_HEIGHT), rows.slice(DRAWING_HEIGHT)];
}

// The colors someone picked themselves for their drawing, in order.
export function pickedColors(drawing: string): string[] {
  return drawing.slice(SQUARES).match(/#[0-9a-f]{6}/g) ?? [];
}

// The animals people can put beside their username, each with its two frames. To add one, draw it above.
export const ANIMALS: Record<string, string[][]> = {
  puffin: [PUFFIN_A, PUFFIN_B],
  penguin: [PENGUIN_A, PENGUIN_B],
};
