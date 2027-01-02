// What the air is like right now: shared by the sky, the sea, the streets, the walls and the lamps. weather.js sets it, everything else only reads it.
import * as THREE from 'three';
export const SUN = new THREE.Vector3(-.80, .47, .37).normalize(), LIT = SUN.clone(), HAZE = new THREE.Color('#d3e6e8'); // SUN: where the sun is; LIT: where the light comes from (sun or moon)
const U = v => ({ value: v });
export const AIR = {
  t: U(0), s: U(SUN), moon: U(new THREE.Vector3(.4, .7, -.5).normalize()), night: U(0), dusk: U(0), cloud: U(0), wet: U(0), wind: U(0), flash: U(0), rain: U(0), lit: U(.7), // lit: share of windows with a light on
  haze: U(HAZE), sheen: U(new THREE.Color('#9fc4d8')), // sheen: the sky as wet asphalt shows it
  lamps: 0, glow: [] // lamps: 0 off, 1 on; glow: sign materials that shine at night
};
// The colours of today's sunrise or sunset: low band, middle, top, glow round the sun, lit cloud; veil = how much high cloud catches them.
Object.assign(AIR, { pa: { value: new THREE.Color('#ed8557') }, pb: { value: new THREE.Color('#6b5c8c') }, pc: { value: new THREE.Color('#1a2b66') }, pg: { value: new THREE.Color('#ff6b1f') }, pk: { value: new THREE.Color('#ff9e6b') }, veil: { value: .4 }, show: { value: new THREE.Color(0, 0, 0) } });
