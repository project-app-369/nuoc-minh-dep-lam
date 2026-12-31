// Top of the steps to Bãi Vọng Nguyệt and the dirt trail off Hạ Long (OSM).
export default {
  name: 'Mũi Nghinh Phong', at: [103.4, 1586.4], ride: [130.6, 1497],
  cameraFloor: 1.65, up: 8, look: 1.55, off: [-5.2, .36, -3.36], r: 277, chunk: 190,
  // Remove the generic towers on the headland: only low concrete shells remain.
  clear: [[26,1580, 76,1570, 106,1535, 137,1552, 144,1582, 184,1640, 159,1664, 117,1852, 19,1846, 3,1630]],
  // At the gate: the camera on the landward side, the sea behind the one in the arch; two more wait. Then a pair on the grassy point.
  people: [
    { at: [103.4, 1586.4], turn: 1, r: .1, slots: [[.1, -4.2, 0, 'photo', 'visitor', 'phone'], [0, -.35, Math.PI, 'pose', 'visitress', 0, 1, undefined, .19],
      [2, -4.8, -.5, 'talk', 'visitress', 0], [2.6, -4.3, -1.9, 'stand', 'visitor', 0, .8], [-2, -5.2, .4, 'phone', 'visitress', 'phone', .7]] },
    { at: [71, 1712], turn: 0, r: 1.2, slots: [[0, -1.8, 0, 'photo', 'visitor', 'phone'], [-.35, 1.4, Math.PI, 'pose', 'visitress', 0], [.4, 1.45, Math.PI, 'hips', 'visitor', 0, .8]] },
  ],
  paved: [[86,1580, 93,1574, 114,1585, 108,1599], [46,1786, 65,1737, 89,1745, 69,1796]],
};
