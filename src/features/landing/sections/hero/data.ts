// Local video pool. Drop new .mp4 files into public/video/ and add them here —
// the hero picks one at random on mount and cycles to a different one each time
// the current clip ends.
export const VIDEOS = ["/video/student.mp4", "/video/road.mp4", "/video/teacher.mp4"];

// Z positions of the glass planes: positive = in front of the video, negative = behind
export const FRONT_Z = [240, 160, 80];
export const BACK_Z = [-110, -230, -360];
export const PANEL_Z = [...FRONT_Z, ...BACK_Z];
export const Z_FRONT = Math.max(...PANEL_Z);
export const Z_BACK = Math.min(...PANEL_Z);

// Y positions (%) of the dashed traces that pierce every layer
export const TRACE_Y = [14, 28, 42, 56, 70, 84];

// [x%, y%, text, z]
export const BITS: [number, number, string, number][] = [
  [98, 10, "0111", -360],
  [99, 30, "001", -360],
  [98, 52, "0011", -360],
  [99, 72, "11", -360],
  [97, 90, "001", -360],
];
