import * as THREE from "three";

const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();
const _actorPos = new THREE.Vector3();
const _otherPos = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

export const SHOT_TYPES = [
  "establishing",
  "wide",
  "medium",
  "closeup",
  "ots_a",
  "ots_b",
  "two_shot",
  "court_wide",
  "court_action",
  "low_hero"
];

export class CameraDirector {
  constructor(camera) {
    this.camera = camera;
    this.shot = "establishing";
    this.currentPos = camera.position.clone();
    this.currentTarget = new THREE.Vector3(0, 1.4, 0);
    this.targetPos = camera.position.clone();
    this.targetLook = new THREE.Vector3(0, 1.4, 0);
    this.currentFov = camera.fov || 44;
    this.targetFov = 44;
    this.lambda = 4.2;
    this.driftAmp = 0.14;
    this.driftSpeed = 0.35;
    this.anchorA = null;
    this.anchorB = null;
    this.sceneFrame = {
      establishingPos: [0, 5.4, 15.5],
      establishingTarget: [0, 1.8, 0],
      widePos: [5.5, 3.6, 10.5],
      wideTarget: [0, 1.5, 0]
    };
  }

  configureSceneBounds(bounds = {}) {
    this.sceneFrame = { ...this.sceneFrame, ...bounds };
  }

  setActors(actorA, actorB = null) {
    this.anchorA = actorA;
    this.anchorB = actorB;
  }

  cutTo(shot = "establishing", options = {}) {
    this.shot = SHOT_TYPES.includes(shot) ? shot : "wide";
    const immediate = !!options.immediate;
    const a = options.actorA || this.anchorA;
    const b = options.actorB || this.anchorB;

    if (options.pos && options.target) {
      _goalPos.set(options.pos[0], options.pos[1], options.pos[2]);
      _goalTarget.set(options.target[0], options.target[1], options.target[2]);
      this.targetFov = options.fov || 42;
    } else if (this.shot === "establishing") {
      const p = this.sceneFrame.establishingPos, t = this.sceneFrame.establishingTarget;
      _goalPos.set(p[0], p[1], p[2]);
      _goalTarget.set(t[0], t[1], t[2]);
      this.targetFov = 46;
      this.driftAmp = 0.24;
    } else if (this.shot === "wide") {
      const p = this.sceneFrame.widePos, t = this.sceneFrame.wideTarget;
      _goalPos.set(p[0], p[1], p[2]);
      _goalTarget.set(t[0], t[1], t[2]);
      this.targetFov = 44;
      this.driftAmp = 0.14;
    } else if (this.shot === "court_wide") {
      _goalPos.set(0, 8.8, 17.5);
      _goalTarget.set(0, 1.1, 0);
      this.targetFov = 46;
      this.driftAmp = 0.2;
    } else if (this.shot === "court_action") {
      const fx = options.focusX ?? 0, fz = options.focusZ ?? 0;
      _goalPos.set(fx * 0.45 + 3.2, 4.1, fz * 0.45 + 9.2);
      _goalTarget.set(fx * 0.8, 1.35, fz * 0.6);
      this.targetFov = 40;
      this.driftAmp = 0.12;
    } else if (a) {
      _actorPos.copy(a.position || new THREE.Vector3(0, 0, 0));
      if (b) _otherPos.copy(b.position || new THREE.Vector3(1.5, 0, 0));
      else _otherPos.copy(_actorPos).add(new THREE.Vector3(0, 0, 1));

      _mid.copy(_actorPos).add(_otherPos).multiplyScalar(0.5);
      _dir.copy(_otherPos).sub(_actorPos);
      if (_dir.lengthSq() < 0.001) _dir.set(0, 0, 1);
      _dir.y = 0;
      _dir.normalize();
      _right.crossVectors(_dir, _up).normalize();

      if (this.shot === "two_shot") {
        _goalPos.copy(_mid).addScaledVector(_right, 3.6).addScaledVector(_dir, -0.3);
        _goalPos.y = 1.65;
        _goalTarget.copy(_mid).setY(1.38);
        this.targetFov = 38;
        this.driftAmp = 0.08;
      } else if (this.shot === "ots_a") {
        _goalPos.copy(_actorPos).addScaledVector(_dir, -1.35).addScaledVector(_right, 0.72);
        _goalPos.y = 1.62;
        _goalTarget.copy(_otherPos).setY(1.48);
        this.targetFov = 34;
        this.driftAmp = 0.05;
      } else if (this.shot === "ots_b") {
        _goalPos.copy(_otherPos).addScaledVector(_dir, 1.35).addScaledVector(_right, -0.72);
        _goalPos.y = 1.62;
        _goalTarget.copy(_actorPos).setY(1.48);
        this.targetFov = 34;
        this.driftAmp = 0.05;
      } else if (this.shot === "closeup") {
        const subject = options.focusActor === "b" && b ? _otherPos : _actorPos;
        const faceSign = options.focusActor === "b" && b ? -1 : 1;
        _goalPos.copy(subject).addScaledVector(_dir, 1.45 * faceSign).addScaledVector(_right, 0.48);
        _goalPos.y = 1.56;
        _goalTarget.copy(subject).setY(1.52);
        this.targetFov = 31;
        this.driftAmp = 0.03;
      } else if (this.shot === "low_hero") {
        _goalPos.copy(_actorPos).addScaledVector(_dir, 2.3).addScaledVector(_right, 1.1);
        _goalPos.y = 0.85;
        _goalTarget.copy(_actorPos).setY(1.5);
        this.targetFov = 38;
        this.driftAmp = 0.08;
      } else {
        // medium
        _goalPos.copy(_actorPos).addScaledVector(_dir, 2.4).addScaledVector(_right, 1.2);
        _goalPos.y = 1.55;
        _goalTarget.copy(_actorPos).setY(1.35);
        this.targetFov = 37;
        this.driftAmp = 0.07;
      }
    }

    this.targetPos.copy(_goalPos);
    this.targetLook.copy(_goalTarget);
    if (options.lambda) this.lambda = options.lambda;
    else this.lambda = immediate ? 30 : 4.2;

    if (immediate) {
      this.currentPos.copy(this.targetPos);
      this.currentTarget.copy(this.targetLook);
      this.currentFov = this.targetFov;
      this.camera.position.copy(this.currentPos);
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(this.currentTarget);
    }
  }

  update(dt, elapsed) {
    const d = Math.min(0.1, Math.max(0.001, dt));
    this.currentPos.x = THREE.MathUtils.damp(this.currentPos.x, this.targetPos.x, this.lambda, d);
    this.currentPos.y = THREE.MathUtils.damp(this.currentPos.y, this.targetPos.y, this.lambda, d);
    this.currentPos.z = THREE.MathUtils.damp(this.currentPos.z, this.targetPos.z, this.lambda, d);

    this.currentTarget.x = THREE.MathUtils.damp(this.currentTarget.x, this.targetLook.x, this.lambda, d);
    this.currentTarget.y = THREE.MathUtils.damp(this.currentTarget.y, this.targetLook.y, this.lambda, d);
    this.currentTarget.z = THREE.MathUtils.damp(this.currentTarget.z, this.targetLook.z, this.lambda, d);

    const nextFov = THREE.MathUtils.damp(this.currentFov, this.targetFov, this.lambda, d);
    if (Math.abs(nextFov - this.currentFov) > 0.01) {
      this.currentFov = nextFov;
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }

    const swayX = Math.sin(elapsed * this.driftSpeed) * this.driftAmp;
    const swayY = Math.cos(elapsed * this.driftSpeed * 0.7) * (this.driftAmp * 0.28);
    this.camera.position.set(this.currentPos.x + swayX, this.currentPos.y + swayY, this.currentPos.z);
    this.camera.lookAt(this.currentTarget);
  }
}
