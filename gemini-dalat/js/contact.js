// Soft contact shadows: a dark patch right under feet and wheels, so nothing seems to hover, also where the sun shadow is off or falls away.
import * as THREE from 'three';
const N = 96, M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
export class Contact {
  constructor(scene) {
    const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.45, 'rgba(255,255,255,.72)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    const m = new THREE.MeshBasicMaterial({ color: '#0d1626', map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a = texture2D( map, vMapUv ).a;').replace('#include <color_fragment>', 'diffuseColor.a *= vColor.r;'); }; // the instance colour says how dark
    this.o = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, N); this.o.setColorAt(0, C.set(1, 1, 1)); this.o.frustumCulled = false; this.o.renderOrder = 1; scene.add(this.o);
  }
  begin() { this.n = 0; }
  // lies on the slope at x, z; w and l: size, a: heading, k: darkness, up: height of the thing above the ground
  put(top, x, z, w, l, a, k, up = 0) {
    if (this.n >= N || (k *= Math.max(0, 1 - up * .8)) < .03) return; const s = Math.sin(a), c = Math.cos(a), h = top(x, z), d = l * .4, f = Math.max(-1, Math.min(1, (top(x + s * d, z + c * d) - top(x - s * d, z - c * d)) / (2 * d))), e = w * .4, r = Math.max(-1, Math.min(1, (top(x + c * e, z - s * e) - top(x - c * e, z + s * e)) / (2 * e))), g = 1 + up * .6;
    Z.set(s, f, c).normalize(); X.set(c, r, -s).normalize(); Y.crossVectors(Z, X).normalize(); M.makeBasis(X, Y, Z).scale(S.set(w * g, 1, l * g)).setPosition(P.set(x, h + .025, z)); this.o.setMatrixAt(this.n, M); this.o.setColorAt(this.n++, C.setRGB(k, k, k));
  }
  end() { this.o.count = this.n; this.o.visible = this.n > 0; this.o.instanceMatrix.needsUpdate = true; this.o.instanceColor.needsUpdate = true; }
}
