// Post-processing without extra libraries: the scene is drawn into a float target, bright parts are blurred into a
// soft glow (bloom), then one full-screen pass adds the glow, tone-maps, grades the colours towards a warm storybook
// look and darkens the corners a little. Off on the "low" quality level, so weak machines pay nothing.
import * as THREE from 'three';
import { FXD, softenAll, decalPass } from './fxsoft.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
quad.frustumCulled = false;
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), stage = new THREE.Scene();
stage.add(quad);
const pass = (fs, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, ...extra });

export class Post {
  constructor(renderer) {
    this.r = renderer; this.on = false; this.shafts = false; this.w = 0; this.h = 0; this.samples = 0;
    this.bright = pass(`uniform sampler2D tMap; uniform float uThreshold; varying vec2 vUv;
      void main(){ vec3 c = texture2D(tMap, vUv).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        gl_FragColor = vec4(c * smoothstep(uThreshold, uThreshold + 0.6, l), 1.0); }`, { tMap: { value: null }, uThreshold: { value: 0.92 } });
    this.blur = pass(`uniform sampler2D tMap; uniform vec2 uDir; varying vec2 vUv;
      void main(){ vec3 c = texture2D(tMap, vUv).rgb * 0.227;
        c += (texture2D(tMap, vUv + uDir * 1.385).rgb + texture2D(tMap, vUv - uDir * 1.385).rgb) * 0.316;
        c += (texture2D(tMap, vUv + uDir * 3.231).rgb + texture2D(tMap, vUv - uDir * 3.231).rgb) * 0.070;
        gl_FragColor = vec4(c, 1.0); }`, { tMap: { value: null }, uDir: { value: new THREE.Vector2() } });
    // light shafts: radial blur towards the sun of the bright, far parts of the picture (quarter size, cheap)
    this.shaft = pass(`uniform sampler2D tMap; uniform vec2 uSun; uniform float uAspect; varying vec2 vUv;
      void main(){ vec2 d = (uSun - vUv) / 24.0 * 0.9; vec2 p = vUv; vec3 acc = vec3(0.0); float w = 1.0;
        for (int i = 0; i < 24; i++) { vec3 c = texture2D(tMap, p).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114));
          acc += c * smoothstep(0.55, 0.95, l) * w; w *= 0.93; p += d; }
        vec2 q = (vUv - uSun) * vec2(uAspect, 1.0);
        gl_FragColor = vec4(acc / 9.0 * (1.0 - smoothstep(0.2, 2.2, length(q))), 1.0); }`, { tMap: { value: null }, uSun: { value: new THREE.Vector2(0.5, 0.9) }, uAspect: { value: 1 } });
    this.sunK = 0;
    // final pass: glow, tone mapping (renderer setting), warm grade, soft contrast, saturation, vignette
    this.final = pass(`uniform sampler2D tMap; uniform sampler2D tGlowA; uniform sampler2D tGlowB; uniform sampler2D tShaft; uniform float uShaft; uniform float uGlow; uniform vec2 uTexel; uniform float uSharp; uniform float uVignette; uniform float uSat; uniform vec3 uTint; uniform vec4 uWave; uniform float uAspect; uniform vec2 uKnee; varying vec2 vUv;
      void main(){
        // (14/12, lượt 118, V2) a shock wave: a ring running out from the hit bends the picture, the colours split a little at its edge
        vec2 uv = vUv, off = vec2(0.0);
        if (uWave.w > 0.0) { vec2 d = (vUv - uWave.xy) * vec2(uAspect, 1.0); float r = length(d), x = (r - uWave.z) / 0.055, ring = exp(-x * x) * x;
          off = (r > 1e-4 ? d / r : vec2(0.0)) / vec2(uAspect, 1.0) * ring * uWave.w * 0.06; uv = vUv - off; }
        vec3 base = texture2D(tMap, uv).rgb;
        if (uWave.w > 0.0) { base.r = texture2D(tMap, uv - off * 0.6).r; base.b = texture2D(tMap, uv + off * 0.6).b; base += abs(off.x * uAspect) + abs(off.y) > 0.0 ? vec3(1.0, 0.95, 0.85) * length(off * vec2(uAspect, 1.0)) * 4.0 : vec3(0.0); }      // a faint bright rim, so the ring reads on even grass
        vec3 nb = (texture2D(tMap, uv + vec2(uTexel.x, 0.0)).rgb + texture2D(tMap, uv - vec2(uTexel.x, 0.0)).rgb + texture2D(tMap, uv + vec2(0.0, uTexel.y)).rgb + texture2D(tMap, uv - vec2(0.0, uTexel.y)).rgb) * 0.25;
        base += clamp(base - nb, vec3(-0.35), vec3(0.35)) * uSharp;      // (24/11) light sharpening: the finely painted characters read crisp
        vec3 c = base + (texture2D(tGlowA, uv).rgb * 0.6 + texture2D(tGlowB, uv).rgb) * uGlow + texture2D(tShaft, uv).rgb * vec3(1.0, 0.86, 0.62) * uShaft;
        // (14/12, lượt 118, V5) soft highlights: above the knee the brightest channel is pressed down smoothly and the other two
        // follow in proportion, so a spell's glow keeps its colour on snow or sand instead of burning white (trap (f))
        float pk = max(c.r, max(c.g, c.b));
        if (pk > uKnee.x) { float e = pk - uKnee.x; c *= (uKnee.x + e / (1.0 + e / (uKnee.y - uKnee.x))) / pk; }
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 g = gl_FragColor.rgb;
        g *= uTint;                                              // warm sunlight
        g = mix(g, g * g * (3.0 - 2.0 * g), 0.22);                // gentle S-curve
        float l = dot(g, vec3(0.299, 0.587, 0.114));
        g = mix(vec3(l), g, uSat);                               // richer colours
        g += vec3(0.020, 0.012, 0.0) * (1.0 - l);                 // warm shadows, never pure black
        vec2 d = vUv - 0.5; g *= 1.0 - uVignette * smoothstep(0.25, 0.85, dot(d, d) * 2.0);
        gl_FragColor = vec4(clamp(g, 0.0, 1.0), 1.0);
      }`, { tMap: { value: null }, tGlowA: { value: null }, tGlowB: { value: null }, tShaft: { value: null }, uShaft: { value: 0 }, uGlow: { value: 0.55 }, uVignette: { value: 0.32 }, uSat: { value: 1.06 }, uTexel: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, uSharp: { value: 0.55 }, uTint: { value: new THREE.Vector3(1.03, 1.0, 0.95) }, uWave: { value: new THREE.Vector4() }, uAspect: { value: 1 }, uKnee: { value: new THREE.Vector2(0.9, 1.75) } }, { toneMapped: true });
    // (14/12, lượt 118, V1) the world's depth as metres from the camera, for the effect pass (render/fxsoft.js)
    this.zcopy = pass(`#include <packing>
      uniform sampler2D tDepth; uniform float cNear; uniform float cFar; varying vec2 vUv;
      void main(){ float d = texture2D(tDepth, vUv).x; gl_FragColor = vec4(d >= 1.0 ? 65000.0 : -perspectiveDepthToViewZ(d, cNear, cFar), 0.0, 0.0, 1.0); }`, { tDepth: { value: null }, cNear: { value: 0.1 }, cFar: { value: 1000 } });
    this.fx = []; this.busy = () => true; this.soft = true; this.waves = []; this.clock = performance.now();
  }
  /** (14/12, lượt 118, V2) A shock wave on the screen from a world point: power 1 a critical hit, 1.6-2 an ultimate. */
  wave(at, power = 1) { if (this.on) { if (this.waves.length > 2) this.waves.shift(); this.waves.push({ at: at.clone(), t: 0, power }); } }
  waveStep(camera) {
    const now = performance.now(), dt = Math.min(0.1, (now - this.clock) / 1000), U = this.final.uniforms; this.clock = now; U.uAspect.value = this.w / Math.max(1, this.h);
    for (const w of this.waves) w.t += dt; this.waves = this.waves.filter((w) => w.t < 0.65);
    const w = this.waves[this.waves.length - 1]; if (!w) { U.uWave.value.w = 0; return; }
    const p = w.at.clone().project(camera), k = 1 - w.t / 0.65; if (p.z > 1) { U.uWave.value.w = 0; return; }
    U.uWave.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, 0.04 + w.t * 1.25, w.power * k * k);
  }
  /** Sun position for the light shafts: dir is the world direction towards the sun. */
  setSun(camera, dir) {
    const fwd = camera.getWorldDirection(new THREE.Vector3()), k = fwd.dot(dir);
    this.sunK = this.shafts ? Math.max(0, (k - 0.15) / 0.85) : 0;
    if (this.sunK > 0) { const p = camera.position.clone().addScaledVector(dir, 100).project(camera); this.shaft.uniforms.uSun.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); }
  }
  /** Turns the effect on or off and sets the multisampling of the scene target (0 = none). */
  set(on, samples = 4) { if (this.on !== on || this.samples !== samples) { this.on = on; this.samples = samples; this.w = 0; } }
  size() {
    const s = this.r.getDrawingBufferSize(new THREE.Vector2()), w = s.x, h = s.y; if (w === this.w && h === this.h) return;
    this.final.uniforms.uTexel.value.set(1 / w, 1 / h); this.w = w; this.h = h; for (const t of [this.scene, this.a1, this.a2, this.b1, this.b2]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); }
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.scene = new THREE.WebGLRenderTarget(w, h, { ...opt, depthBuffer: true, samples: this.samples }); this.scene.depthTexture = new THREE.DepthTexture(w, h);
    if (this.z) this.z.dispose(); this.z = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const w2 = Math.max(2, w >> 1), h2 = Math.max(2, h >> 1), w4 = Math.max(2, w >> 2), h4 = Math.max(2, h >> 2);
    this.a1 = new THREE.WebGLRenderTarget(w2, h2, opt); this.a2 = new THREE.WebGLRenderTarget(w2, h2, opt);
    this.b1 = new THREE.WebGLRenderTarget(w4, h4, opt); this.b2 = new THREE.WebGLRenderTarget(w4, h4, opt);
  }
  /** (01/12) Where the scene is drawn: the float target when the effect is on, the screen (null) when it is off. Shaders compiled ahead
   *  of time (main.js enterRegion) must be compiled FOR this target: three.js builds a different program for the screen (other colour
   *  space and tone mapping), so compiling for the screen warmed nothing on the medium and high levels. */
  target() { if (!this.on) return null; this.size(); return this.scene; }
  draw(mat, target) { quad.material = mat; this.r.setRenderTarget(target); this.r.render(stage, cam); }
  /** (14/12, lượt 118, V1) The world, then its depth, then the spell effects that read that depth. False when there is nothing to
   *  split (no effect on screen, or another scene such as a house): render() then draws in one pass as before. */
  split(scene, camera) {
    const r = this.r, fx = this.fx.filter((o) => o && o.parent === scene && o.visible);
    FXD.uFxOn.value = 0; if (!this.soft || !fx.length || !this.busy()) return false;
    softenAll(fx); decalPass(true);
    for (const o of fx) o.visible = false;
    r.setRenderTarget(this.scene); r.render(scene, camera);
    for (const o of fx) o.visible = true;
    const Z = this.zcopy.uniforms; Z.tDepth.value = this.scene.depthTexture; Z.cNear.value = camera.near; Z.cFar.value = camera.far; this.draw(this.zcopy, this.z);
    FXD.tFxDepth.value = this.z.texture; FXD.uFx.value.set(1 / this.w, 1 / this.h, camera.near, camera.far); FXD.uFxOn.value = 1;
    const hid = []; for (const c of scene.children) if (c.visible && !c.isLight && !fx.includes(c)) { c.visible = false; hid.push(c); }
    const bg = scene.background, clear = r.autoClear, shade = r.shadowMap.autoUpdate; scene.background = null; r.autoClear = false; r.shadowMap.autoUpdate = false;
    try { r.setRenderTarget(this.scene); r.render(scene, camera); }
    finally { for (const c of hid) c.visible = true; scene.background = bg; r.autoClear = clear; r.shadowMap.autoUpdate = shade; }
    return true;
  }
  render(scene, camera) {
    const r = this.r;
    if (!this.on) { decalPass(false); FXD.uFxOn.value = 0; r.setRenderTarget(null); r.render(scene, camera); return; }
    this.size(); this.waveStep(camera);
    if (!this.split(scene, camera)) { decalPass(false); r.setRenderTarget(this.scene); r.render(scene, camera); }
    const B = this.blur.uniforms;
    this.bright.uniforms.tMap.value = this.scene.texture; this.draw(this.bright, this.a1);
    B.tMap.value = this.a1.texture; B.uDir.value.set(1 / this.a1.width, 0); this.draw(this.blur, this.a2);
    B.tMap.value = this.a2.texture; B.uDir.value.set(0, 1 / this.a1.height); this.draw(this.blur, this.a1);
    B.tMap.value = this.a1.texture; B.uDir.value.set(1 / this.b1.width, 0); this.draw(this.blur, this.b1);     // wider, quarter size
    B.tMap.value = this.b1.texture; B.uDir.value.set(0, 1 / this.b1.height); this.draw(this.blur, this.b2);
    B.tMap.value = this.b2.texture; B.uDir.value.set(1.6 / this.b1.width, 0); this.draw(this.blur, this.b1);
    B.tMap.value = this.b1.texture; B.uDir.value.set(0, 1.6 / this.b1.height); this.draw(this.blur, this.b2);
    const F = this.final.uniforms; F.uShaft.value = this.sunK * 0.6;
    if (this.sunK > 0) { this.shaft.uniforms.tMap.value = this.scene.texture; this.shaft.uniforms.uAspect.value = this.w / this.h; this.draw(this.shaft, this.b1); F.tShaft.value = this.b1.texture; }
    else F.tShaft.value = this.b2.texture;
    F.tMap.value = this.scene.texture; F.tGlowA.value = this.a1.texture; F.tGlowB.value = this.b2.texture;
    this.draw(this.final, null);
  }
}
