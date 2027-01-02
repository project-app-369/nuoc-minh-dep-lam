// Shared RainGear system: hand-anchored umbrellas (moving with hand swing) & motorbike/walker rain capes + hoods.
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;

const TONE = ['#d8342b', '#1c5fa8', '#ffc23d', '#23794a', '#7b4a9e', '#f0567d', '#103a4a', '#f2692b'];
const CAPE = ['#8fd3e8', '#f3b3c8', '#bfe3a8', '#ffe08a', '#c9b6ea', '#9fc0e8'];

export class RainGear {
  constructor(scene, A) {
    this.scene = scene;
    this.A = A;
    this.idMap = new WeakMap();
    this._M4 = new THREE.Matrix4();
    this._M5 = new THREE.Matrix4();
    this._E1 = new THREE.Euler();
    this._E2 = new THREE.Vector3();
    this._P1 = new THREE.Vector3();
    this._V1 = new THREE.Vector3();
    this._Q1 = new THREE.Quaternion();
    this._T1 = new THREE.Color();

    const inst = (geo, n, o) => {
      const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...o }), n);
      m.setColorAt(0, this._T1.set('#fff'));
      m.count = 0;
      m.frustumCulled = false;
      m.castShadow = true;
      this.scene.add(m);
      return m;
    };

    // Origin (0,0,0) of both pole and canopy is the hand grip!
    this.umb = inst(new THREE.ConeGeometry(0.62, 0.24, 10, 1, true).translate(0, 0.86, 0), 48, {});
    this.pole = inst(new THREE.CylinderGeometry(0.011, 0.011, 0.92, 5).translate(0, 0.42, 0), 48, { color: '#3b4148' });

    const loft = (R, hem) => {
      const N = 28, P = [], I = [];
      R.forEach(([y, w, f, b], q) => {
        const k = q / (R.length - 1);
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
          const e = 1 + 0.06 * k * k * Math.sin(a * 8);
          const p = v => Math.sign(v) * Math.abs(v) ** 0.78;
          P.push(p(s) * w * e, -y - (q === R.length - 1 ? hem(c) : 0), p(c) * (c > 0 ? f : b) * e);
          if (q && i < N) {
            const o = q * (N + 1) + i, u = o - N - 1;
            I.push(u, o, u + 1, u + 1, o, o + 1);
          }
        }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      return g;
    };

    this.cape = inst(loft([[-0.06, 0.1, 0.1, 0.11], [0, 0.16, 0.14, 0.16], [0.05, 0.25, 0.18, 0.2], [0.12, 0.34, 0.31, 0.23], [0.21, 0.41, 0.46, 0.26], [0.34, 0.45, 0.54, 0.3], [0.55, 0.47, 0.55, 0.37], [0.76, 0.48, 0.55, 0.46]], c => c > 0 ? 0 : -c * 0.06), 44, {});
    this.coat = inst(loft([[-0.06, 0.1, 0.1, 0.11], [0, 0.16, 0.14, 0.16], [0.05, 0.25, 0.17, 0.19], [0.13, 0.33, 0.21, 0.22], [0.38, 0.44, 0.26, 0.26], [0.62, 0.5, 0.31, 0.31], [0.98, 0.52, 0.37, 0.36]], () => 0), 44, {});

    {
      const N = 26, M = 13, P = [], I = [];
      for (let j = 0; j <= M; j++) {
        const t = j / M, y = -0.13 + t * 0.425;
        const face = Math.max(0, Math.sin(clamp((t - 0.2) / 0.52) * Math.PI)) ** 0.6 * 0.98;
        const up = clamp((y - 0.13) / 0.165);
        const w = t < 0.3 ? mix(0.15, 0.134, t / 0.3) : 0.134 * Math.sqrt(Math.max(0, 1 - up * up)) + 0.002;
        for (let i = 0; i <= N; i++) {
          const a = face + (Math.PI * 2 - 2 * face) * (i / N), c = Math.cos(a), lip = i === 0 || i === N ? 1.05 : 1;
          P.push(Math.sin(a) * w * lip, y, c * w * 1.2 * lip + (c > 0 ? 0.012 : -0.012));
          if (j && i < N) {
            const o = j * (N + 1) + i, u = o - N - 1;
            I.push(u, u + 1, o, u + 1, o + 1, o);
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      this.hood = inst(g, 88, {});
    }
  }

  _id(o) {
    let v = this.idMap.get(o);
    if (v === undefined) this.idMap.set(o, v = Math.random());
    return v;
  }

  update(rain = 0, storm = 0) {
    const G = this.A?.G, me = this.A?.me;
    if (!G || !me) return;
    const wet = rain > 0.2 && !G.room;
    let n = 0, k = 0;

    const hold = (o, doll) => {
      const has = wet && doll?.root?.visible && !doll.em && !o.leap && o.state !== 'follow'
        && !(o === me && (G.ride || G.fall || G.sea?.on))
        && (o === me ? (me.v || 0) < 4.2 : this._id(o) < (storm > 0.5 ? 0.35 : 0.75));
      doll.umb = has;
      if (!has || n >= 48 || (o.d || 0) > 90) return;

      const handBone = doll.bones?.[10];
      if (handBone) {
        doll.root.updateMatrixWorld(true);
        this._P1.setFromMatrixPosition(handBone.matrixWorld);
        handBone.getWorldQuaternion(this._Q1);
        // Offset slightly into palm center
        this._V1.set(0, 0.045, 0.02).applyQuaternion(this._Q1);
        this._P1.add(this._V1);
        // Follow hand rhythm while keeping umbrella canopy upright
        this._E1.setFromQuaternion(this._Q1, 'YXZ');
        const sway = Math.sin(doll.ph || 0) * 0.06 * Math.min(1, (o.v || 0) / 2);
        const rx = clamp(this._E1.x * 0.22 + sway, -0.24, 0.24);
        const rz = clamp(this._E1.z * 0.22 - sway * 0.6, -0.24, 0.24);
        this._M4.makeRotationFromEuler(this._E1.set(rx, o.a || 0, rz)).setPosition(this._P1);
      } else {
        const s = Math.sin(o.a || 0), c = Math.cos(o.a || 0), H = doll.h || 1.65;
        this._M4.makeRotationFromEuler(this._E1.set(0.1 * c, 0, -0.1 * s)).setPosition(o.x + s * 0.24 - c * 0.16, o.y + H * 0.72, o.z + c * 0.24 + s * 0.16);
      }

      this.umb.setMatrixAt(n, this._M4);
      this.umb.setColorAt(n, this._T1.set(TONE[(o === me ? 0 : this._id(o) * 97) % TONE.length | 0]));
      this.pole.setMatrixAt(n++, this._M4);
    };

    if (me.doll?.root) hold(me, me.doll);
    for (const w of G.crowd?.list || []) if (w.p?.root) hold(w, w.p);
    this.umb.count = this.pole.count = n;

    let c = 0, hd = 0;
    if (wet) {
      const wrap = (doll, frame, own, bike) => {
        const B = doll?.bones?.[4];
        if (!B || !doll.mesh || !doll.root.visible || !frame || (bike ? k : c) >= 44 || hd >= 88) return;
        frame.updateWorldMatrix(true, false);
        B.updateWorldMatrix(true, false);
        const K = doll.k || 1, tone = this._T1.set(CAPE[(own * 97) % CAPE.length | 0]);
        this._P1.setFromMatrixPosition(B.matrixWorld).applyMatrix4(this._M5.copy(frame.matrixWorld).invert());
        const fs = this._E2.setFromMatrixScale(frame.matrixWorld).x || 1;
        this._M4.makeScale(K / fs, K / fs, K / fs).setPosition(this._P1).premultiply(frame.matrixWorld);
        const m = bike ? this.cape : this.coat;
        const i = bike ? k++ : c++;
        m.setMatrixAt(i, this._M4);
        m.setColorAt(i, tone);
        if (doll.look?.hat === 'nonla') return;
        this.hood.setMatrixAt(hd, B.matrixWorld);
        this.hood.setColorAt(hd++, tone);
      };

      const isBike = v => v?.kind === 'bike' && !/bagac|xichlo/.test(v.type || '');
      for (const v of G.crowd?.traffic || []) {
        if (v.rider?.root && isBike(v) && v.root.visible && Math.hypot(v.x - me.x, v.z - me.z) < 90 && this._id(v) < 0.9) {
          wrap(v.rider, v.lean || v.root, this._id(v), 1);
          if (v.rider2) wrap(v.rider2, v.lean || v.root, this._id(v) * 0.7, 0);
        }
      }
      if (G.ride && isBike(G.ride) && !G.ride.hired) {
        wrap(me.doll, G.ride.lean || G.ride.root, 0.01, 1);
      }
      if (G.pass && isBike(G.pass.v)) {
        wrap(G.pass.w.p, G.pass.v.lean || G.pass.v.root, this._id(G.pass.w), 0);
      }
      if (!G.ride && !G.fall && !me.doll.umb && !G.trip && !G.sea?.on) {
        wrap(me.doll, me.doll.root, 0.01, 0);
      }
      if (storm > 0.5) {
        for (const w of G.crowd?.list || []) {
          if (w.p?.root && !w.p.umb && (w.d || 0) < 60 && this._id(w) < 0.92) {
            wrap(w.p, w.p.root, this._id(w), 0);
          }
        }
      }
    }

    this.cape.count = k;
    this.coat.count = c;
    this.hood.count = hd;
    for (const m of [this.umb, this.pole, this.cape, this.coat, this.hood]) {
      m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
}
