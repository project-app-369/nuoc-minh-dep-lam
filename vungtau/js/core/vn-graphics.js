// Shared Core Graphics Pipeline:
// - HDRI Procedural Sky + Dynamic Environment Map (PMREMGenerator)
// - Soft Shadow (PCFSoftShadowMap + shadow radius)
// - Screen-Space Ambient Occlusion (SSAO from DepthTexture)
// - Planar Reflection (mirrored camera RenderTarget for sea & lakes)
// - Color Grading & Filmic Tone Mapping fullscreen pass
import * as THREE from 'three';

const FULLSCREEN_VS = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const POSTFX_FS = /* glsl */`
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uTexel;
uniform float uNear;
uniform float uFar;
uniform float uAoStrength;
uniform float uGradeStrength;
uniform vec3 uWarmth;     // RGB color balance multiplier
uniform float uSaturation;
uniform float uContrast;
uniform float uVignette;
uniform float uExposure;
varying vec2 vUv;

float linearDepth(float d) {
  float z = d * 2.0 - 1.0;
  return (2.0 * uNear * uFar) / max(0.0001, (uFar + uNear - z * (uFar - uNear)));
}

vec3 acesFilm(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec4 col = texture2D(tColor, vUv);
  vec3 rgb = col.rgb;

  // 1. Lightweight 8-tap Screen-Space Ambient Occlusion
  if (uAoStrength > 0.01) {
    float rawD = texture2D(tDepth, vUv).r;
    if (rawD < 0.9995) {
      float zc = linearDepth(rawD);
      float fade = 1.0 - smoothstep(45.0, 160.0, zc);
      if (fade > 0.01) {
        float occ = 0.0;
        float radius = clamp(18.0 / max(zc, 1.0), 1.5, 7.5);
        vec2 dirs[8];
        dirs[0] = vec2( 1.0,  0.0);
        dirs[1] = vec2(-1.0,  0.0);
        dirs[2] = vec2( 0.0,  1.0);
        dirs[3] = vec2( 0.0, -1.0);
        dirs[4] = vec2( 0.707,  0.707);
        dirs[5] = vec2(-0.707,  0.707);
        dirs[6] = vec2( 0.707, -0.707);
        dirs[7] = vec2(-0.707, -0.707);
        float maxDiff = max(0.35, zc * 0.045);
        for (int i = 0; i < 8; i++) {
          vec2 suv = clamp(vUv + dirs[i] * uTexel * radius * (1.0 + 0.35 * float(i & 1)), 0.001, 0.999);
          float zd = linearDepth(texture2D(tDepth, suv).r);
          float diff = zc - zd;
          if (diff > 0.03 && diff < maxDiff) {
            occ += smoothstep(0.03, maxDiff * 0.45, diff) * (1.0 - diff / maxDiff);
          }
        }
        float ao = 1.0 - clamp((occ / 8.0) * uAoStrength * 1.45 * fade, 0.0, 0.62);
        rgb *= ao;
      }
    }
  }

  // 2. Color Grading & Filmic Tone Mapping
  if (uGradeStrength > 0.01) {
    rgb *= uExposure;
    vec3 graded = acesFilm(rgb);
    graded *= uWarmth;
    float luma = dot(graded, vec3(0.2126, 0.7152, 0.0722));
    graded = mix(vec3(luma), graded, uSaturation);
    graded = clamp((graded - 0.5) * uContrast + 0.5, 0.0, 1.0);
    // Subtle vignette
    vec2 dv = vUv - 0.5;
    float vig = 1.0 - dot(dv, dv) * uVignette;
    graded *= clamp(vig, 0.78, 1.0);
    rgb = mix(rgb, graded, uGradeStrength);
  }

  gl_FragColor = vec4(rgb, col.a);
}`;

const HDRI_SKY_VS = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const HDRI_SKY_FS = /* glsl */`
precision highp float;
varying vec3 vDir;
uniform vec3 uSunDir;
uniform vec3 uTopColor;
uniform vec3 uHorizonColor;
uniform vec3 uGroundColor;
uniform float uNight;
uniform float uCloud;

void main() {
  vec3 v = normalize(vDir);
  float y = v.y;
  vec3 sky = y >= 0.0
    ? mix(uHorizonColor, uTopColor, pow(clamp(y, 0.0, 1.0), 0.55))
    : mix(uHorizonColor * 0.75, uGroundColor, smoothstep(0.0, -0.35, y));

  float sunDot = max(dot(v, normalize(uSunDir)), 0.0);
  // HDR sun glow & corona for crisp PMREM reflections
  float day = (1.0 - uNight * 0.85) * (1.0 - uCloud * 0.65);
  sky += vec3(1.0, 0.86, 0.65) * (pow(sunDot, 12.0) * 0.45 + pow(sunDot, 140.0) * 14.0) * day;
  gl_FragColor = vec4(max(sky, 0.0), 1.0);
}`;

export function createLakeWaterMaterial(opts = {}) {
  const {
    sunDir = new THREE.Vector3(0.5, 0.6, 0.4),
    fogColor = new THREE.Color('#b8cfd8'),
    fogDensity = 0.00055,
    deepColor = new THREE.Color('#134b63'),
    shallowColor = new THREE.Color('#2d7e96'),
    reflTexture = null,
    reflMatrix = new THREE.Matrix4(),
  } = opts;

  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      t: { value: 0 },
      s: { value: sunDir },
      f: { value: fogColor },
      d: { value: fogDensity },
      uDeep: { value: deepColor },
      uShallow: { value: shallowColor },
      uReflMap: { value: reflTexture },
      uReflMatrix: { value: reflMatrix },
      uHasRefl: { value: reflTexture ? 1.0 : 0.0 },
      uNight: { value: 0 },
      uCloud: { value: 0 },
      uWind: { value: 0.25 },
    },
    vertexShader: /* glsl */`
      uniform mat4 uReflMatrix;
      varying vec3 vWorld;
      varying vec4 vReflUv;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        vReflUv = uReflMatrix * wp;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      precision highp float;
      varying vec3 vWorld;
      varying vec4 vReflUv;
      uniform float t, d, uHasRefl, uNight, uCloud, uWind;
      uniform vec3 s, f, uDeep, uShallow;
      uniform sampler2D uReflMap;

      vec2 waveGrad(vec2 p, vec2 dir, float freq, float spd) {
        float a = dot(p, dir) * freq + t * spd;
        return dir * cos(a);
      }

      void main() {
        vec3 V = cameraPosition - vWorld;
        float L = length(V);
        V /= max(L, 0.001);
        vec2 p = vWorld.xz;

        vec2 g = waveGrad(p, vec2(0.82, 0.57), 0.55, 1.3) * 0.55
               + waveGrad(p, vec2(-0.48, 0.88), 0.92, 1.8) * 0.40
               + waveGrad(p, vec2(0.94, -0.34), 1.65, 2.4) * 0.28
               + waveGrad(p, vec2(-0.31, -0.95), 2.75, 3.1) * 0.18;
        g *= 0.65 + uWind * 1.15;

        vec3 N = normalize(vec3(g.x * 0.06, 1.0, g.y * 0.06));
        float F = clamp(pow(1.0 - max(dot(N, V), 0.0), 3.6) * 0.88 + 0.08, 0.0, 0.95);

        vec3 waterCol = mix(uDeep, uShallow, clamp(0.45 + g.x * 0.25, 0.0, 1.0));
        vec3 skyRefl = mix(vec3(0.46, 0.72, 0.88), vec3(0.14, 0.20, 0.28), uCloud * 0.65);
        skyRefl = mix(skyRefl, vec3(0.03, 0.06, 0.14), uNight);

        if (uHasRefl > 0.5 && vReflUv.w > 0.001) {
          vec2 ruv = vReflUv.xy / vReflUv.w;
          ruv += N.xz * 0.04;
          if (ruv.x > 0.002 && ruv.x < 0.998 && ruv.y > 0.002 && ruv.y < 0.998) {
            vec3 pRefl = texture2D(uReflMap, ruv).rgb;
            skyRefl = mix(skyRefl, pRefl, 0.82);
          }
        }

        vec3 c = mix(waterCol, skyRefl, F);
        vec3 H = normalize(V + normalize(s));
        float spec = pow(max(dot(N, H), 0.0), 190.0) * 1.35 * (1.0 - uNight * 0.75) * (1.0 - uCloud * 0.7);
        c += vec3(1.0, 0.86, 0.62) * spec;

        float fogAmt = min(0.88, 1.0 - exp(-L * L * d * d));
        c = mix(c, f, fogAmt);
        gl_FragColor = vec4(c, mix(0.76, 0.96, smoothstep(3.0, 45.0, L)));
        #include <colorspace_fragment>
      }`,
  });
}

export class GraphicsPipeline {
  constructor({ renderer, scene, camera, sun, cityId = 'vungtau', waterY = 0 }) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.sun = sun;
    this.cityId = cityId;
    this.waterY = waterY;
    this.quality = 'mid';
    this.enabled = true;

    // 1. Soft Shadow setup
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (sun?.shadow) {
      sun.shadow.radius = 2.4;
      sun.shadow.bias = -0.00035;
      sun.shadow.normalBias = 0.035;
    }

    // 2. HDRI Sky + PMREM Environment Map
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.pmrem.compileEquirectangularShader();
    this.skyUniforms = {
      uSunDir: { value: new THREE.Vector3(0.5, 0.6, 0.4) },
      uTopColor: { value: new THREE.Color('#3b73b8') },
      uHorizonColor: { value: new THREE.Color('#d8e6f2') },
      uGroundColor: { value: new THREE.Color('#4a4338') },
      uNight: { value: 0 },
      uCloud: { value: 0 },
    };
    this.envScene = new THREE.Scene();
    this.envScene.add(new THREE.Mesh(
      new THREE.SphereGeometry(10, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: this.skyUniforms,
        vertexShader: HDRI_SKY_VS,
        fragmentShader: HDRI_SKY_FS,
      })
    ));
    this.envRT = null;
    this._lastEnvUpdate = -99;

    // 3. Planar Reflection setup
    this.waterMeshes = [];
    this.reflCam = new THREE.PerspectiveCamera();
    this.reflMatrix = new THREE.Matrix4();
    this.reflRT = new THREE.WebGLRenderTarget(512, 512, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
    });
    this._reflFrame = 0;

    // 4. Post-FX (SSAO + Color Grade)
    this.isWebGL2 = renderer.capabilities.isWebGL2;
    this.postScene = new THREE.Scene();
    this.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postUniforms = {
      tColor: { value: null },
      tDepth: { value: null },
      uTexel: { value: new THREE.Vector2(1 / 1280, 1 / 720) },
      uNear: { value: camera.near || 0.5 },
      uFar: { value: camera.far || 6000 },
      uAoStrength: { value: 0.42 },
      uGradeStrength: { value: 0.85 },
      uWarmth: { value: new THREE.Vector3(1.02, 1.0, 0.97) },
      uSaturation: { value: 1.12 },
      uContrast: { value: 1.05 },
      uVignette: { value: 0.22 },
      uExposure: { value: 1.05 },
    };
    this.postQuad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.postUniforms,
        vertexShader: FULLSCREEN_VS,
        fragmentShader: POSTFX_FS,
        depthTest: false,
        depthWrite: false,
      })
    );
    this.postQuad.frustumCulled = false;
    this.postScene.add(this.postQuad);
    this.mainRT = null;
    this._size = new THREE.Vector2();

    this.refreshEnvironment(true);
  }

  registerWater(mesh) {
    if (mesh && !this.waterMeshes.includes(mesh)) {
      this.waterMeshes.push(mesh);
    }
  }

  setQuality(q) {
    this.quality = q || 'mid';
    if (this.sun?.shadow) {
      this.sun.shadow.radius = q === 'high' ? 2.8 : q === 'mid' ? 2.0 : 1.2;
    }
    const reflSize = q === 'high' ? 512 : 256;
    if (this.reflRT.width !== reflSize) {
      this.reflRT.setSize(reflSize, reflSize);
    }
    if (q === 'low') {
      this.postUniforms.uAoStrength.value = 0;
      this.postUniforms.uGradeStrength.value = 0;
    } else if (q === 'mid') {
      this.postUniforms.uAoStrength.value = 0.34;
      this.postUniforms.uGradeStrength.value = 0.82;
    } else {
      this.postUniforms.uAoStrength.value = 0.52;
      this.postUniforms.uGradeStrength.value = 0.92;
    }
  }

  _ensureMainRT() {
    this.renderer.getDrawingBufferSize(this._size);
    const w = Math.max(2, Math.floor(this._size.x));
    const h = Math.max(2, Math.floor(this._size.y));
    if (!this.mainRT || this.mainRT.width !== w || this.mainRT.height !== h) {
      this.mainRT?.dispose();
      const depthTexture = new THREE.DepthTexture(w, h);
      depthTexture.type = THREE.UnsignedIntType;
      this.mainRT = new THREE.WebGLRenderTarget(w, h, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: true,
        depthTexture,
      });
      this.postUniforms.tColor.value = this.mainRT.texture;
      this.postUniforms.tDepth.value = depthTexture;
      this.postUniforms.uTexel.value.set(1 / w, 1 / h);
    }
  }

  refreshEnvironment(force = false, timeSec = 0) {
    if (!force && timeSec - this._lastEnvUpdate < 5.0) return;
    this._lastEnvUpdate = timeSec;
    const oldRT = this.envRT;
    this.envRT = this.pmrem.fromScene(this.envScene, 0.02);
    this.scene.environment = this.envRT.texture;
    if (oldRT) oldRT.dispose();
  }

  update({ time = 0, sunDir, night = 0, dusk = 0, cloud = 0 }) {
    if (sunDir) this.skyUniforms.uSunDir.value.copy(sunDir);
    this.skyUniforms.uNight.value = night;
    this.skyUniforms.uCloud.value = cloud;

    // Tune HDRI sky & Color Grade based on city, time of day, and weather
    const isDaLat = this.cityId === 'dalat';
    const dayTop = isDaLat ? new THREE.Color('#3c78b4') : new THREE.Color('#2f6db8');
    const dayHrz = isDaLat ? new THREE.Color('#dbe7ef') : new THREE.Color('#e6edf2');
    const duskTop = new THREE.Color('#3c3a6e');
    const duskHrz = new THREE.Color('#f08a58');
    const nightTop = new THREE.Color('#070d1f');
    const nightHrz = new THREE.Color('#142038');

    this.skyUniforms.uTopColor.value.copy(dayTop).lerp(duskTop, dusk).lerp(nightTop, night);
    this.skyUniforms.uHorizonColor.value.copy(dayHrz).lerp(duskHrz, dusk).lerp(nightHrz, night);

    this.scene.environmentIntensity = THREE.MathUtils.lerp(isDaLat ? 0.85 : 0.95, 0.32, Math.max(night * 0.85, cloud * 0.55));
    this.refreshEnvironment(false, time);

    // Dynamic Color Grade warmth/saturation
    const w = this.postUniforms.uWarmth.value;
    if (isDaLat) {
      w.set(1.0 - night * 0.05 + dusk * 0.05, 1.01, 1.03 + night * 0.06);
    } else {
      w.set(1.03 + dusk * 0.06 - night * 0.06, 1.0, 0.97 + night * 0.08);
    }
    this.postUniforms.uSaturation.value = THREE.MathUtils.lerp(1.14, 0.96, cloud * 0.5 + night * 0.3);
    this.postUniforms.uExposure.value = THREE.MathUtils.lerp(1.06, 1.18, night * 0.4);
  }

  _renderPlanarReflection(targetScene) {
    if (this.quality === 'low' || !this.waterMeshes.length) return;
    if (Math.abs(this.camera.position.y - this.waterY) > 220) return;

    // Throttle reflection pass on mid quality
    this._reflFrame++;
    if (this.quality === 'mid' && (this._reflFrame & 1)) return;

    const cam = this.camera;
    const rCam = this.reflCam;
    rCam.fov = cam.fov;
    rCam.aspect = cam.aspect;
    rCam.near = cam.near;
    rCam.far = Math.min(cam.far, 2400);
    rCam.updateProjectionMatrix();

    rCam.position.copy(cam.position);
    rCam.position.y = 2 * this.waterY - cam.position.y;
    const look = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).add(cam.position);
    look.y = 2 * this.waterY - look.y;
    rCam.up.set(0, 1, 0);
    rCam.lookAt(look);
    rCam.updateMatrixWorld();

    // Bias matrix maps clip space [-1,1] -> UV [0,1]
    this.reflMatrix.set(
      0.5, 0.0, 0.0, 0.5,
      0.0, 0.5, 0.0, 0.5,
      0.0, 0.0, 0.5, 0.5,
      0.0, 0.0, 0.0, 1.0
    ).multiply(rCam.projectionMatrix).multiply(rCam.matrixWorldInverse);

    const prevVis = this.waterMeshes.map(m => m.visible);
    for (const m of this.waterMeshes) m.visible = false;

    const prevTarget = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this.reflRT);
    this.renderer.clear();
    this.renderer.render(targetScene, rCam);
    this.renderer.setRenderTarget(prevTarget);

    for (let i = 0; i < this.waterMeshes.length; i++) {
      this.waterMeshes[i].visible = prevVis[i];
    }
  }

  render(targetScene, usePostFx = true) {
    const isMainScene = targetScene === this.scene;
    if (isMainScene) {
      this._renderPlanarReflection(targetScene);
    }

    const canPost = this.enabled && usePostFx && isMainScene && this.isWebGL2 && this.quality !== 'low';
    if (!canPost) {
      this.renderer.render(targetScene, this.camera);
      return;
    }

    this._ensureMainRT();
    this.postUniforms.uNear.value = this.camera.near;
    this.postUniforms.uFar.value = this.camera.far;

    const prevTarget = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this.mainRT);
    this.renderer.clear();
    this.renderer.render(targetScene, this.camera);
    this.renderer.setRenderTarget(prevTarget);

    this.renderer.render(this.postScene, this.postCam);
  }

  dispose() {
    this.mainRT?.dispose();
    this.reflRT?.dispose();
    this.envRT?.dispose();
    this.pmrem?.dispose();
  }
}
