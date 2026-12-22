import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface ExplodablePart {
  object: THREE.Object3D;
  restPos: THREE.Vector3;
  restRot: THREE.Euler;
  explodeOffset: THREE.Vector3;
  explodeTilt: THREE.Euler;
}

export interface MustangSceneController {
  rootGroup: THREE.Group;
  parts: ExplodablePart[];
  setExplodeAmount: (amount: number) => void;
  dispose: () => void;
}

/**
 * Attempts to load `/hero/mustang.glb`; if absent or unavailable, constructs
 * a high-contrast procedural 3D Ford Mustang GT with separable parts.
 */
export async function buildMustangRig(
  glbUrl = "/hero/mustang.glb"
): Promise<{ rootGroup: THREE.Group; parts: ExplodablePart[] }> {
  try {
    const headCheck = await fetch(glbUrl, { method: "HEAD" });
    if (headCheck.ok) {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(glbUrl);
      return wrapLoadedGlbRig(gltf.scene);
    }
  } catch {
    // Fall back gracefully to built-in 3D Mustang GT rig
  }

  return createProceduralMustangGt();
}

function wrapLoadedGlbRig(scene: THREE.Group): {
  rootGroup: THREE.Group;
  parts: ExplodablePart[];
} {
  const rootGroup = new THREE.Group();
  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = 4.4 / maxDim;

  scene.scale.setScalar(scale);
  scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  rootGroup.add(scene);

  const parts: ExplodablePart[] = [];
  scene.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const name = child.name.toLowerCase();
    const restPos = child.position.clone();
    const restRot = child.rotation.clone();

    let offset = new THREE.Vector3(0, 0.35, 0);
    let tilt = new THREE.Euler(0, 0, 0);

    if (name.includes("wheel") || name.includes("tire") || name.includes("rim")) {
      const side = child.position.x >= 0 ? 1 : -1;
      offset = new THREE.Vector3(side * 1.15, -0.15, 0);
    } else if (name.includes("door")) {
      const side = child.position.x >= 0 ? 1 : -1;
      offset = new THREE.Vector3(side * 1.25, 0.2, 0);
      tilt = new THREE.Euler(0, side * 0.25, 0);
    } else if (name.includes("hood") || name.includes("bonnet")) {
      offset = new THREE.Vector3(0, 1.25, 0.35);
      tilt = new THREE.Euler(-0.22, 0, 0);
    } else if (name.includes("engine") || name.includes("motor")) {
      offset = new THREE.Vector3(0, 0.85, 0.15);
    } else if (name.includes("seat")) {
      offset = new THREE.Vector3(0, 1.05, -0.1);
    } else if (name.includes("bumper")) {
      const front = child.position.z >= 0 ? 1 : -1;
      offset = new THREE.Vector3(0, 0.15, front * 1.25);
    } else {
      const dir = child.position.clone().normalize();
      if (dir.lengthSq() > 0.01) {
        offset = new THREE.Vector3(dir.x * 0.45, Math.abs(dir.y) * 0.35, dir.z * 0.45);
      }
    }

    parts.push({
      object: child,
      restPos,
      restRot,
      explodeOffset: offset,
      explodeTilt: tilt,
    });
  });

  return { rootGroup, parts };
}

/**
 * Builds a stylized 3D Ford Mustang GT fastback in Three.js with named,
 * cleanly separable part groups (wheels, doors, hood, engine, seats, bumpers).
 */
function createProceduralMustangGt(): {
  rootGroup: THREE.Group;
  parts: ExplodablePart[];
} {
  const rootGroup = new THREE.Group();
  const parts: ExplodablePart[] = [];

  const bodyPaint = new THREE.MeshStandardMaterial({
    color: 0x161616,
    metalness: 0.72,
    roughness: 0.26,
  });
  const redAccent = new THREE.MeshStandardMaterial({
    color: 0xe10600,
    metalness: 0.45,
    roughness: 0.3,
  });
  const darkTrim = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a,
    metalness: 0.3,
    roughness: 0.65,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1c2530,
    metalness: 0.9,
    roughness: 0.1,
    transparent: true,
    opacity: 0.78,
  });
  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.85,
    roughness: 0.2,
  });
  const engineMetal = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    metalness: 0.85,
    roughness: 0.28,
  });

  const registerPart = (
    object: THREE.Object3D,
    explodeOffset: THREE.Vector3,
    explodeTilt = new THREE.Euler(0, 0, 0)
  ) => {
    rootGroup.add(object);
    parts.push({
      object,
      restPos: object.position.clone(),
      restRot: object.rotation.clone(),
      explodeOffset,
      explodeTilt,
    });
  };

  // 1. Core Fastback Chassis & Cabin Frame (stays anchored)
  const chassis = new THREE.Group();
  const lowerTub = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.44, 3.85), bodyPaint);
  lowerTub.position.set(0, 0.56, 0);
  chassis.add(lowerTub);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.38, 1.65), bodyPaint);
  roof.position.set(0, 1.06, -0.22);
  chassis.add(roof);

  const rearSlope = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.22, 0.92), bodyPaint);
  rearSlope.position.set(0, 0.94, -1.25);
  rearSlope.rotation.x = 0.32;
  chassis.add(rearSlope);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.34, 0.7), glassMat);
  windshield.position.set(0, 0.96, 0.58);
  windshield.rotation.x = -0.55;
  chassis.add(windshield);

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 0.24), redAccent);
  spoiler.position.set(0, 0.98, -1.96);
  chassis.add(spoiler);

  const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 1.66), redAccent);
  roofStripe.position.set(0, 1.255, -0.22);
  chassis.add(roofStripe);

  rootGroup.add(chassis);

  // 2. Engine (Coyote 5.0L V8 revealed when hood lifts)
  const engineGroup = new THREE.Group();
  engineGroup.position.set(0, 0.58, 1.15);
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.72), engineMetal);
  engineGroup.add(block);
  const leftValveCover = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.64), redAccent);
  leftValveCover.position.set(-0.24, 0.2, 0);
  engineGroup.add(leftValveCover);
  const rightValveCover = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.64), redAccent);
  rightValveCover.position.set(0.24, 0.2, 0);
  engineGroup.add(rightValveCover);
  const intake = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.52), darkTrim);
  intake.position.set(0, 0.24, 0);
  engineGroup.add(intake);
  registerPart(engineGroup, new THREE.Vector3(0, 0.95, 0.12), new THREE.Euler(0.08, 0, 0));

  // 3. Hood (lifts up and tilts forward)
  const hoodGroup = new THREE.Group();
  hoodGroup.position.set(0, 0.84, 1.16);
  const hoodPanel = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 1.38), bodyPaint);
  hoodGroup.add(hoodPanel);
  const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.36), redAccent);
  hoodGroup.add(hoodStripe);
  const hoodVentL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.26), darkTrim);
  hoodVentL.position.set(-0.36, 0.01, 0.12);
  hoodGroup.add(hoodVentL);
  const hoodVentR = hoodVentL.clone();
  hoodVentR.position.x = 0.36;
  hoodGroup.add(hoodVentR);
  registerPart(hoodGroup, new THREE.Vector3(0, 1.45, 0.28), new THREE.Euler(-0.28, 0, 0));

  // 4. Bucket Seats (rise upward through cabin)
  const seatsGroup = new THREE.Group();
  seatsGroup.position.set(0, 0.82, -0.15);
  [-0.36, 0.36].forEach((xPos) => {
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.46), darkTrim);
    seatBase.position.set(xPos, 0, 0.08);
    seatsGroup.add(seatBase);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.56, 0.12), darkTrim);
    seatBack.position.set(xPos, 0.28, -0.14);
    seatBack.rotation.x = -0.16;
    seatsGroup.add(seatBack);
    const seatTrim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.13), redAccent);
    seatTrim.position.set(xPos, 0.29, -0.14);
    seatTrim.rotation.x = -0.16;
    seatsGroup.add(seatTrim);
  });
  registerPart(seatsGroup, new THREE.Vector3(0, 1.12, -0.18));

  // 5. Left & Right Doors (separate outward laterally with slight swing)
  [-1, 1].forEach((side) => {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(side * 0.92, 0.62, -0.05);
    const doorSkin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 1.38), bodyPaint);
    doorGroup.add(doorSkin);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.18), redAccent);
    doorHandle.position.set(side * 0.02, 0.12, -0.35);
    doorGroup.add(doorHandle);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.14), bodyPaint);
    mirror.position.set(side * 0.1, 0.26, 0.46);
    doorGroup.add(mirror);
    registerPart(
      doorGroup,
      new THREE.Vector3(side * 1.25, 0.18, 0),
      new THREE.Euler(0, side * -0.28, 0)
    );
  });

  // 6. Front & Rear Bumpers
  const frontBumper = new THREE.Group();
  frontBumper.position.set(0, 0.5, 2.02);
  const frontFascia = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.36, 0.24), bodyPaint);
  frontBumper.add(frontFascia);
  const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.34), redAccent);
  frontSplitter.position.set(0, -0.18, 0.06);
  frontBumper.add(frontSplitter);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 0.26), darkTrim);
  frontBumper.add(grille);
  registerPart(frontBumper, new THREE.Vector3(0, 0.14, 1.25));

  const rearBumper = new THREE.Group();
  rearBumper.position.set(0, 0.5, -2.02);
  const rearFascia = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.38, 0.24), bodyPaint);
  rearBumper.add(rearFascia);
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.28), darkTrim);
  diffuser.position.set(0, -0.16, -0.02);
  rearBumper.add(diffuser);
  [-0.58, 0.58].forEach((xLight) => {
    const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.26), redAccent);
    tailLight.position.set(xLight, 0.08, 0);
    rearBumper.add(tailLight);
  });
  registerPart(rearBumper, new THREE.Vector3(0, 0.14, -1.25));

  // 7. Four Racing Wheels + Red Brake Calipers
  const wheelCoords: [number, number][] = [
    [-0.94, 1.32],
    [0.94, 1.32],
    [-0.94, -1.3],
    [0.94, -1.3],
  ];

  wheelCoords.forEach(([x, z]) => {
    const side = x > 0 ? 1 : -1;
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(x, 0.38, z);

    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.28, 28),
      darkTrim
    );
    tire.rotation.z = Math.PI / 2;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.29, 16),
      alloyMat
    );
    rim.rotation.z = Math.PI / 2;
    wheelGroup.add(rim);

    const caliper = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.14, 0.12),
      redAccent
    );
    caliper.position.set(-side * 0.02, 0.08, -0.12);
    wheelGroup.add(caliper);

    registerPart(
      wheelGroup,
      new THREE.Vector3(side * 1.15, -0.08, 0),
      new THREE.Euler(0, 0, side * 0.15)
    );
  });

  return { rootGroup, parts };
}
