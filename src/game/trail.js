// The quest trail (21/11: "the arrow is hard to follow: draw a line of small dots along the nearest way to the quest").
// Small glowing dots on the ground follow the A* path (core/nav.js) from the hero to the goal; a soft wave runs along
// them towards the goal so the eye reads the direction. The path is kept (core/nav.js TrailPlan): it is searched again only when
// the goal changes or the hero leaves it (30/11: it was searched twice a second even when the hero stood still, a steady stutter).
// When no path is found (the goal is across water), the dots go straight there.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { TrailPlan, dotsAlong, simplify } from '../core/nav.js';
export { dotsAlong, simplify };

const MAX = 70;

export class GuideTrail {
  constructor(scene) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(0.45, 'rgba(255,214,70,0.95)'); g.addColorStop(0.7, 'rgba(255,190,40,0.35)'); g.addColorStop(1, 'rgba(255,190,40,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    const geo = new THREE.PlaneGeometry(0.85, 0.85); geo.rotateX(-Math.PI / 2);      // (21/11 check) bigger and brighter: the first ones hid under crops and grass
    this.mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false, color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, MAX); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 3;
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
    scene.add(this.mesh); this.dots = []; this.t = 0; this.plan = new TrailPlan(); this.m4 = new THREE.Matrix4(); this.col = new THREE.Color();
  }
  /** from: the hero's position; goal: {x, z} or null; show: false hides it. */
  update(dt, from, goal, show) {
    this.t += dt;
    if (!show || !goal || Math.hypot(goal.x - from.x, goal.z - from.z) < 3) { this.mesh.visible = false; return; }
    const key = `${L.NAME}:${Math.round(goal.x)}:${Math.round(goal.z)}`;
    const way = this.plan.update(dt, from, goal, key);
    if (way.changed) this.dots = dotsAlong(simplify(way.line));
    const n = this.dots.length; this.mesh.count = n; this.mesh.visible = n > 0;
    for (let i = 0; i < n; i++) {
      const d = this.dots[i], wave = 0.5 + 0.5 * Math.sin(i * 0.9 - this.t * 6), far = 1 - Math.max(0, (i - (MAX - 20)) / 20);      // the wave runs towards the goal; the last dots fade
      const s = 0.7 + 0.3 * wave, y = Math.max(L.walkHeight(d.x, d.z), L.groundHeight(d.x, d.z)) + 0.14;
      this.m4.makeScale(s, 1, s).setPosition(d.x, y, d.z); this.mesh.setMatrixAt(i, this.m4);
      this.col.setRGB(1, 0.88 + 0.12 * wave, 0.5 + 0.45 * wave).multiplyScalar((0.85 + 0.15 * wave) * far); this.mesh.setColorAt(i, this.col);
    }
    this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true;
  }
}
