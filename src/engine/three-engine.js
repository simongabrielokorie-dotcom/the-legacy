import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function detectSoftwareWebGL() {
  if (typeof document === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class TextureLibrary {
  constructor(maxAnisotropy = 4) {
    this.maxAnisotropy = Math.max(1, maxAnisotropy);
    this.cache = new Map();
  }

  _make(key, width, height, drawFn, repeatX = 1, repeatY = 1) {
    if (this.cache.has(key)) return this.cache.get(key);
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    drawFn(ctx, width, height);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = this.maxAnisotropy;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  brick(colorBase = "#6b4034", mortar = "#9c8f83", repX = 4, repY = 2) {
    return this._make(`brick:${colorBase}:${repX}:${repY}`, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = mortar;
      ctx.fillRect(0, 0, w, h);
      const rows = 8, cols = 4, bh = h / rows, bw = w / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (bw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const shade = ((r * 7 + c * 13) % 15) - 7;
          ctx.fillStyle = colorBase;
          ctx.fillRect(c * bw + offset + 3, r * bh + 3, bw - 6, bh - 6);
          ctx.fillStyle = shade > 0 ? `rgba(255,240,220,${shade * 0.012})` : `rgba(0,0,0,${-shade * 0.015})`;
          ctx.fillRect(c * bw + offset + 3, r * bh + 3, bw - 6, bh - 6);
        }
      }
    }, repX, repY);
  }

  wood(base = "#ba8754", grain = "#916236", repX = 2, repY = 2) {
    return this._make(`wood:${base}:${repX}:${repY}`, 512, 512, (ctx, w, h) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      const plankH = 32;
      for (let y = 0; y < h; y += plankH) {
        const tone = ((y / plankH) % 3) - 1;
        ctx.fillStyle = tone === 0 ? "rgba(255,235,205,0.06)" : tone > 0 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.03)";
        ctx.fillRect(0, y, w, plankH - 1);
        ctx.fillStyle = "rgba(55,32,14,0.22)";
        ctx.fillRect(0, y + plankH - 1.5, w, 1.5);
        for (let i = 0; i < 6; i++) {
          ctx.strokeStyle = grain;
          ctx.globalAlpha = 0.16;
          ctx.beginPath();
          const gy = y + 5 + i * 4.5;
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(w * 0.3, gy + Math.sin(i + y) * 3, w * 0.7, gy - Math.cos(i) * 3, w, gy);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        const seam = ((y * 37) % 240) + 40;
        ctx.fillStyle = "rgba(45,25,10,0.28)";
        ctx.fillRect(seam, y, 2, plankH);
      }
    }, repX, repY);
  }

  courtMarkings(style = "gym") {
    const isGym = style === "gym";
    return this._make(`court:${style}`, 1024, 512, (ctx, w, h) => {
      if (isGym) {
        ctx.fillStyle = "#c9965c";
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 16) {
          ctx.fillStyle = ((y / 16) % 2 === 0) ? "rgba(255,240,210,0.06)" : "rgba(70,40,18,0.06)";
          ctx.fillRect(0, y, w, 15);
        }
      } else {
        ctx.fillStyle = "#36414a";
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 1800; i++) {
          const x = (i * 97) % w, y = (i * 53) % h;
          ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)";
          ctx.fillRect(x, y, 3, 3);
        }
      }
      const lineColor = isGym ? "#f4efe4" : "#e5e1d5";
      const paintColor = isGym ? "#1b3650" : "#5e3326";
      const padX = 56, padY = 44, cw = w - padX * 2, ch = h - padY * 2;
      ctx.fillStyle = paintColor;
      ctx.fillRect(padX, h / 2 - 58, 148, 116);
      ctx.fillRect(w - padX - 148, h / 2 - 58, 148, 116);

      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(padX, padY, cw, ch);
      ctx.beginPath();
      ctx.moveTo(w / 2, padY);
      ctx.lineTo(w / 2, h - padY);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = paintColor;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Left & right keys and 3-point arcs
      for (const left of [true, false]) {
        const kx = left ? padX : w - padX - 148;
        ctx.strokeRect(kx, h / 2 - 58, 148, 116);
        const ftX = left ? padX + 148 : w - padX - 148;
        ctx.beginPath();
        ctx.arc(ftX, h / 2, 58, 0, Math.PI * 2);
        ctx.stroke();
        const hoopX = left ? padX + 34 : w - padX - 34;
        ctx.beginPath();
        ctx.arc(hoopX, h / 2, 165, left ? -Math.PI * 0.42 : Math.PI * 0.58, left ? Math.PI * 0.42 : Math.PI * 1.42);
        ctx.stroke();
      }
    }, 1, 1);
  }

  stone(base = "#78807c", repX = 6, repY = 6) {
    return this._make(`stone:${base}:${repX}:${repY}`, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          ctx.fillStyle = ((x + y) / step) % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.05)";
          ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        }
      }
    }, repX, repY);
  }

  grass(repX = 10, repY = 10) {
    return this._make(`grass:${repX}:${repY}`, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#3f5d3e";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const x = (i * 71) % w, y = (i * 113) % h;
        ctx.fillStyle = i % 3 === 0 ? "#4e7049" : "#344e34";
        ctx.fillRect(x, y, 3, 6);
      }
    }, repX, repY);
  }

  dispose() {
    for (const tex of this.cache.values()) tex.dispose();
    this.cache.clear();
  }
}

export const LIGHTING_MOODS = {
  morning: { sky: 0x8db2cb, fog: 0x99bacf, fogDensity: 0.011, keyColor: 0xffe8c2, keyInt: 2.1, keyPos: [16, 24, 14], hemiSky: 0xbfdcf0, hemiGround: 0x455143, hemiInt: 0.85, rimColor: 0xaad4ff, rimInt: 0.55 },
  day: { sky: 0x7ba7cc, fog: 0x8bb2d1, fogDensity: 0.009, keyColor: 0xfff1d6, keyInt: 2.25, keyPos: [18, 28, 12], hemiSky: 0xb7d9f7, hemiGround: 0x4b5845, hemiInt: 0.9, rimColor: 0xc2dfff, rimInt: 0.5 },
  afternoon: { sky: 0xd19a6e, fog: 0xc9926b, fogDensity: 0.012, keyColor: 0xffc685, keyInt: 2.35, keyPos: [-18, 14, 16], hemiSky: 0xebba8e, hemiGround: 0x3b3532, hemiInt: 0.82, rimColor: 0x79a8d6, rimInt: 0.68 },
  evening: { sky: 0x202b3d, fog: 0x222d40, fogDensity: 0.016, keyColor: 0xffb36b, keyInt: 1.45, keyPos: [-12, 16, 14], hemiSky: 0x526992, hemiGround: 0x1c2128, hemiInt: 0.65, rimColor: 0x82b2e8, rimInt: 0.72 },
  night: { sky: 0x0e1624, fog: 0x101826, fogDensity: 0.02, keyColor: 0xaac7f0, keyInt: 1.0, keyPos: [10, 18, 12], hemiSky: 0x2e4163, hemiGround: 0x12151a, hemiInt: 0.52, rimColor: 0xf4a862, rimInt: 0.75 },
  indoor_gym: { sky: 0x18212b, fog: 0x18212b, fogDensity: 0.011, keyColor: 0xfff0d4, keyInt: 2.0, keyPos: [8, 16, 8], hemiSky: 0xdce7f5, hemiGround: 0x5e4730, hemiInt: 0.95, rimColor: 0xa9ccf0, rimInt: 0.6 },
  indoor_warm: { sky: 0x1a1e24, fog: 0x1a1e24, fogDensity: 0.015, keyColor: 0xffd7a8, keyInt: 1.75, keyPos: [6, 10, 8], hemiSky: 0xcfd9e3, hemiGround: 0x42352c, hemiInt: 0.85, rimColor: 0x89b3db, rimInt: 0.55 }
};

export class ThreeSceneEngine {
  constructor(mountEl) {
    this.mountEl = mountEl;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 180);
    this.camera.position.set(0, 3.5, 11);
    this.timer = new THREE.Timer();
    this.frameId = 0;
    this.running = false;
    this.disposed = false;
    this.onTickCallbacks = new Set();
    this.worldGroup = new THREE.Group();
    this.castGroup = new THREE.Group();
    this.propGroup = new THREE.Group();
    this.scene.add(this.worldGroup, this.castGroup, this.propGroup);

    this.renderer = null;
    this.textures = null;
    this.envTarget = null;
    this._setupLights();
    this._initWebGL();
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xb7d9f7, 0x4b5845, 0.9);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    this.keyLight.position.set(16, 24, 12);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(this.isSoftwareGl ? 512 : 1024, this.isSoftwareGl ? 512 : 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 70;
    const d = 18;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xaad4ff, 0.55);
    this.rimLight.position.set(-14, 10, -14);
    this.scene.add(this.rimLight);
  }

  _initWebGL() {
    if (typeof window === "undefined" || !this.mountEl) {
      this.textures = new TextureLibrary(1);
      return;
    }
    try {
      const renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: "high-performance"
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = !this.isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.className = "three-stage-canvas";
      this.mountEl.innerHTML = "";
      this.mountEl.appendChild(renderer.domElement);
      this.renderer = renderer;

      const pmrem = new THREE.PMREMGenerator(renderer);
      this.envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
      this.scene.environment = this.envTarget.texture;
      pmrem.dispose();

      this.textures = new TextureLibrary(this.isSoftwareGl ? 2 : renderer.capabilities.getMaxAnisotropy());
      renderer.domElement.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        this.stop();
      });
      renderer.domElement.addEventListener("webglcontextrestored", () => {
        this.start();
      });
      this.resize();
      this._resizeHandler = () => this.resize();
      window.addEventListener("resize", this._resizeHandler);
      if (!this.isSoftwareGl) renderer.compile(this.scene, this.camera);
    } catch (err) {
      this.renderer = null;
      this.textures = new TextureLibrary(1);
      if (this.mountEl) this.mountEl.classList.add("stage-fallback-active");
    }
  }

  setMood(moodName = "day") {
    const m = LIGHTING_MOODS[moodName] || LIGHTING_MOODS.day;
    this.scene.background = new THREE.Color(m.sky);
    this.scene.fog = new THREE.FogExp2(m.fog, m.fogDensity);
    this.keyLight.color.setHex(m.keyColor);
    this.keyLight.intensity = m.keyInt;
    this.keyLight.position.set(m.keyPos[0], m.keyPos[1], m.keyPos[2]);
    this.hemiLight.color.setHex(m.hemiSky);
    this.hemiLight.groundColor.setHex(m.hemiGround);
    this.hemiLight.intensity = m.hemiInt;
    this.rimLight.color.setHex(m.rimColor);
    this.rimLight.intensity = m.rimInt;
  }

  clearGroups() {
    for (const grp of [this.worldGroup, this.castGroup, this.propGroup]) {
      while (grp.children.length) {
        const obj = grp.children.pop();
        obj.traverse((child) => {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) child.material.forEach((mat) => mat.dispose());
            else child.material.dispose();
          }
        });
      }
    }
  }

  resize() {
    if (!this.renderer || !this.mountEl) return;
    const rect = this.mountEl.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width || window.innerWidth));
    const h = Math.max(1, Math.floor(rect.height || window.innerHeight));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  onTick(fn) {
    this.onTickCallbacks.add(fn);
    return () => this.onTickCallbacks.delete(fn);
  }

  _afterDraw(cb) {
    if (!this.renderer) return;
    const gl = this.renderer.getContext();
    if (!gl || typeof gl.fenceSync !== "function") {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (!this.running || this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  start() {
    if (this.running || this.disposed || !this.renderer) return;
    this.running = true;
    this.timer.reset();
    const tick = (now) => {
      if (!this.running || this.disposed) return;
      this.timer.update(now);
      const dt = Math.min(0.1, this.timer.getDelta());
      const elapsed = this.timer.getElapsed();
      for (const cb of this.onTickCallbacks) cb(dt, elapsed);
      this.renderer.render(this.scene, this.camera);
      if (this.isSoftwareGl) this._afterDraw(tick);
      else this.frameId = window.requestAnimationFrame(tick);
    };
    if (this.isSoftwareGl) this.frameId = window.requestAnimationFrame(tick);
    else this.frameId = window.requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (typeof window !== "undefined") {
      window.cancelAnimationFrame(this.frameId);
      window.clearTimeout(this.frameId);
    }
  }

  dispose() {
    this.disposed = true;
    this.stop();
    if (typeof window !== "undefined" && this._resizeHandler) {
      window.removeEventListener("resize", this._resizeHandler);
    }
    this.clearGroups();
    if (this.textures) this.textures.dispose();
    if (this.envTarget) this.envTarget.dispose();
    if (this.renderer) this.renderer.dispose();
  }
}
