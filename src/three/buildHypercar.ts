import * as THREE from 'three';
import { createCarbonFiberTextures } from './textures';
import type { WheelOption } from '../data/astraData';

export interface HypercarRig {
  root: THREE.Group;
  bodyShellGroup: THREE.Group;
  canopyGroup: THREE.Group;
  wingGroup: THREE.Group;
  chassisGroup: THREE.Group;
  wheelGroups: THREE.Group[];
  wheelVariantGroups: {
    turbine: THREE.Group[];
    forged: THREE.Group[];
    carbonlock: THREE.Group[];
  };
  paintMaterial: THREE.MeshPhysicalMaterial;
  caliperMaterial: THREE.MeshStandardMaterial;
  carbonMaterial: THREE.MeshPhysicalMaterial;
  glassMaterial: THREE.MeshPhysicalMaterial;
  setPaint: (hex: string, metalness: number, roughness: number, clearcoat: number) => void;
  setWheels: (variant: WheelOption['id']) => void;
  setCalipers: (hex: string) => void;
  setWingDeploy: (amount: number) => void;
  setExplodeAmount: (amount: number) => void;
  spinWheels: (deltaAngle: number) => void;
  dispose: () => void;
}

export function buildHypercar(isSoftwareGl: boolean, maxAnisotropy: number): HypercarRig {
  const root = new THREE.Group();
  const { map: carbonMap, roughnessMap: carbonRough } = createCarbonFiberTextures(maxAnisotropy);

  // Materials
  const paintMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#B8C2CC'),
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
  });

  const carbonMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1c222d'),
    map: carbonMap,
    roughnessMap: carbonRough,
    metalness: 0.25,
    roughness: 0.35,
    clearcoat: 0.75,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.1,
  });

  const titaniumMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#94A3B8'),
    metalness: 0.94,
    roughness: 0.22,
    anisotropy: 0.75,
    envMapIntensity: 1.25,
  });

  const darkMetalMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#141820'),
    metalness: 0.85,
    roughness: 0.34,
  });

  const tireMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0E1014'),
    metalness: 0.04,
    roughness: 0.84,
  });

  const brakeRotorMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#475569'),
    metalness: 0.78,
    roughness: 0.32,
  });

  const caliperMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2563EB'),
    metalness: 0.65,
    roughness: 0.24,
  });

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0C1320'),
    metalness: 0.05,
    roughness: 0.04,
    transmission: isSoftwareGl ? 0 : 0.78,
    ior: 1.52,
    thickness: 0.4,
    transparent: true,
    opacity: isSoftwareGl ? 0.42 : 0.92,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    depthWrite: false,
    envMapIntensity: 1.5,
  });

  const frontLightMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#BAE6FD'),
    emissive: new THREE.Color('#38BDF8'),
    emissiveIntensity: 3.2,
    roughness: 0.1,
  });

  const rearLightMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FCA5A5'),
    emissive: new THREE.Color('#EF4444'),
    emissiveIntensity: 2.8,
    roughness: 0.12,
  });

  const blueAccentEmissive = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#60A5FA'),
    emissive: new THREE.Color('#2563EB'),
    emissiveIntensity: 2.4,
    roughness: 0.2,
  });

  // 1. LOWER CARBON CHASSIS, VENTURI FLOOR & SOLID-STATE POWERTRAIN
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  // Underbody Venturi floorpan
  const floorGeo = new THREE.BoxGeometry(1.76, 0.07, 4.35);
  const floorMesh = new THREE.Mesh(floorGeo, carbonMaterial);
  floorMesh.position.set(0, 0.12, -0.02);
  floorMesh.castShadow = true;
  floorMesh.receiveShadow = true;
  chassisGroup.add(floorMesh);

  // Front carbon splitter blade
  const splitterShape = new THREE.Shape();
  splitterShape.moveTo(-0.96, 0);
  splitterShape.lineTo(0.96, 0);
  splitterShape.lineTo(0.84, 0.32);
  splitterShape.quadraticCurveTo(0, 0.44, -0.84, 0.32);
  splitterShape.closePath();
  const splitterGeo = new THREE.ExtrudeGeometry(splitterShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  splitterGeo.rotateX(Math.PI / 2);
  const splitterMesh = new THREE.Mesh(splitterGeo, carbonMaterial);
  splitterMesh.position.set(0, 0.125, 1.98);
  splitterMesh.castShadow = true;
  chassisGroup.add(splitterMesh);

  // Side aerodynamic skirts
  [-1, 1].forEach((side) => {
    const skirtGeo = new THREE.BoxGeometry(0.14, 0.055, 2.25);
    const skirt = new THREE.Mesh(skirtGeo, carbonMaterial);
    skirt.position.set(side * 0.94, 0.12, 0.02);
    skirt.castShadow = true;
    chassisGroup.add(skirt);
  });

  // Rear diffuser housing + 5 vertical Venturi strakes
  const diffuserBase = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.2, 0.48), carbonMaterial);
  diffuserBase.position.set(0, 0.2, -2.06);
  diffuserBase.rotation.x = -0.2;
  chassisGroup.add(diffuserBase);

  for (let i = -2; i <= 2; i++) {
    const strake = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.19, 0.56), carbonMaterial);
    strake.position.set(i * 0.3, 0.18, -2.06);
    strake.rotation.x = -0.18;
    chassisGroup.add(strake);
  }

  // Structural 120 kWh Solid-State Battery Cell Array (visible during Exploded View)
  const batteryTray = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 2.05), darkMetalMaterial);
  batteryTray.position.set(0, 0.22, -0.05);
  chassisGroup.add(batteryTray);

  const cellGeo = new THREE.BoxGeometry(0.46, 0.08, 0.16);
  for (let r = 0; r < 8; r++) {
    [-0.28, 0.28].forEach((xPos) => {
      const cell = new THREE.Mesh(cellGeo, titaniumMaterial);
      cell.position.set(xPos, 0.27, -0.82 + r * 0.22);
      chassisGroup.add(cell);
    });
  }

  // Central high-voltage 900V busbar spine
  const busbar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 2.55), blueAccentEmissive);
  busbar.position.set(0, 0.32, 0);
  chassisGroup.add(busbar);

  // Quad Axial-Flux Motor Units (Front & Rear Axles)
  const motorGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.24, 24);
  motorGeo.rotateZ(Math.PI / 2);
  [
    [-0.36, 0.36, 1.42],
    [0.36, 0.36, 1.42],
    [-0.38, 0.37, -1.36],
    [0.38, 0.37, -1.36],
  ].forEach(([mx, my, mz]) => {
    const motor = new THREE.Mesh(motorGeo, titaniumMaterial);
    motor.position.set(mx, my, mz);
    chassisGroup.add(motor);

    const motorRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.155, 0.012, 10, 24),
      blueAccentEmissive
    );
    motorRing.rotation.y = Math.PI / 2;
    motorRing.position.set(mx, my, mz);
    chassisGroup.add(motorRing);
  });

  // Interior Cabin Floor & Cockpit Elements (mounted to chassis)
  const cabinGroup = new THREE.Group();
  chassisGroup.add(cabinGroup);

  // Twin bucket seats
  const seatBackGeo = new THREE.BoxGeometry(0.36, 0.44, 0.09);
  const seatBaseGeo = new THREE.BoxGeometry(0.36, 0.09, 0.4);
  [-0.3, 0.3].forEach((sx) => {
    const seatBack = new THREE.Mesh(seatBackGeo, darkMetalMaterial);
    seatBack.position.set(sx, 0.56, -0.34);
    seatBack.rotation.x = 0.32;
    cabinGroup.add(seatBack);

    const seatBase = new THREE.Mesh(seatBaseGeo, darkMetalMaterial);
    seatBase.position.set(sx, 0.33, -0.14);
    cabinGroup.add(seatBase);
  });

  // Machined Steering Yoke + Sapphire Glass Telemetry Blade
  const yokeRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 10, 24, Math.PI * 1.35), titaniumMaterial);
  yokeRing.position.set(-0.3, 0.64, 0.36);
  yokeRing.rotation.x = -0.3;
  yokeRing.rotation.z = Math.PI * 0.82;
  cabinGroup.add(yokeRing);

  const dashBlade = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.025), blueAccentEmissive);
  dashBlade.position.set(-0.22, 0.7, 0.52);
  dashBlade.rotation.x = -0.22;
  cabinGroup.add(dashBlade);

  // 2. SCULPTED BODY SHELL GROUP (Lifts during exploded view)
  const bodyShellGroup = new THREE.Group();
  root.add(bodyShellGroup);

  // Central fuselage extruded along car silhouette (Z-Y plane, extruded along X then centered)
  const bodyProfile = new THREE.Shape();
  bodyProfile.moveTo(-2.15, 0.24);
  bodyProfile.lineTo(2.15, 0.18);
  bodyProfile.quadraticCurveTo(2.36, 0.28, 2.22, 0.46); // Nose tip
  bodyProfile.quadraticCurveTo(1.75, 0.64, 1.05, 0.7); // Front hood sweep
  bodyProfile.quadraticCurveTo(0.55, 0.98, 0.02, 1.08); // Windshield & roof apex
  bodyProfile.quadraticCurveTo(-0.72, 1.06, -1.45, 0.82); // Fastback spine
  bodyProfile.quadraticCurveTo(-2.05, 0.78, -2.2, 0.66); // Rear deck ducktail
  bodyProfile.lineTo(-2.15, 0.24);

  const fuselageGeo = new THREE.ExtrudeGeometry(bodyProfile, {
    depth: 1.08,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.1,
    bevelSegments: 8,
    curveSegments: 24,
  });
  // Rotate so X-Y profile becomes Z-Y profile (front +Z)
  fuselageGeo.rotateY(-Math.PI / 2);
  fuselageGeo.translate(0.54, 0, 0);
  const fuselageMesh = new THREE.Mesh(fuselageGeo, paintMaterial);
  fuselageMesh.castShadow = true;
  fuselageMesh.receiveShadow = true;
  bodyShellGroup.add(fuselageMesh);

  // Left & Right Sculpted Wheel-Arch Haunches (Sidebody bodywork bridging axles)
  const haunchProfile = new THREE.Shape();
  haunchProfile.moveTo(-1.98, 0.22);
  haunchProfile.lineTo(-1.72, 0.22);
  // Rear wheel arch cutout
  haunchProfile.absarc(-1.36, 0.34, 0.41, Math.PI * 1.08, -0.08, true);
  haunchProfile.lineTo(1.0, 0.2);
  // Front wheel arch cutout
  haunchProfile.absarc(1.42, 0.34, 0.4, Math.PI * 1.08, -0.08, true);
  haunchProfile.lineTo(2.04, 0.2);
  haunchProfile.quadraticCurveTo(2.14, 0.44, 1.78, 0.68); // Front fender peak
  haunchProfile.quadraticCurveTo(1.38, 0.82, 0.92, 0.7);
  haunchProfile.quadraticCurveTo(0.1, 0.68, -0.78, 0.76); // Side waist crease
  haunchProfile.quadraticCurveTo(-1.38, 0.86, -1.96, 0.72); // Muscular rear haunch
  haunchProfile.quadraticCurveTo(-2.12, 0.52, -1.98, 0.22);

  const haunchGeo = new THREE.ExtrudeGeometry(haunchProfile, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 6,
    curveSegments: 24,
  });
  haunchGeo.rotateY(-Math.PI / 2);

  [-1, 1].forEach((side) => {
    const haunch = new THREE.Mesh(haunchGeo, paintMaterial);
    haunch.position.set(side === 1 ? 0.92 : -0.56, 0, 0);
    haunch.castShadow = true;
    haunch.receiveShadow = true;
    bodyShellGroup.add(haunch);

    // Side Aero Intake Blade (Carbon fiber)
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.92), carbonMaterial);
    intake.position.set(side * 0.86, 0.46, -0.45);
    intake.rotation.y = side * 0.14;
    bodyShellGroup.add(intake);

    // Sleek Aero Mirror on Stalk
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.05), carbonMaterial);
    stalk.position.set(side * 0.94, 0.78, 0.56);
    stalk.rotation.z = side * 0.28;
    bodyShellGroup.add(stalk);

    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.09), paintMaterial);
    mirrorCap.position.set(side * 1.03, 0.81, 0.55);
    bodyShellGroup.add(mirrorCap);
  });

  // Hood Aero Extraction Vent (Carbon recessed duct)
  const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.58), carbonMaterial);
  hoodVent.position.set(0, 0.67, 1.38);
  hoodVent.rotation.x = 0.22;
  bodyShellGroup.add(hoodVent);

  // Dorsal Aero Spine Fin
  const dorsalFin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 1.15), carbonMaterial);
  dorsalFin.position.set(0, 0.98, -0.95);
  dorsalFin.rotation.x = 0.21;
  bodyShellGroup.add(dorsalFin);

  // Front LED Signature Light Blade & Rear Laser Taillight Bar
  const frontBar = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.028, 0.06), frontLightMat);
  frontBar.position.set(0, 0.42, 2.27);
  bodyShellGroup.add(frontBar);

  [-1, 1].forEach((side) => {
    const cheekLight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.028, 0.22), frontLightMat);
    cheekLight.position.set(side * 0.76, 0.45, 2.16);
    cheekLight.rotation.y = side * -0.45;
    cheekLight.rotation.z = side * 0.18;
    bodyShellGroup.add(cheekLight);
  });

  const rearBar = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.032, 0.05), rearLightMat);
  rearBar.position.set(0, 0.66, -2.2);
  bodyShellGroup.add(rearBar);

  // Left-flank 900V Cryo-Cooled Charge Port Accent Ring
  const chargeRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.01, 10, 24),
    blueAccentEmissive
  );
  chargeRing.rotation.y = Math.PI / 2;
  chargeRing.position.set(-0.94, 0.67, -0.95);
  bodyShellGroup.add(chargeRing);

  // 3. SMOKED OPTICAL CANOPY GROUP
  const canopyGroup = new THREE.Group();
  root.add(canopyGroup);

  const canopyProfile = new THREE.Shape();
  canopyProfile.moveTo(-1.12, 0.78);
  canopyProfile.lineTo(0.88, 0.72);
  canopyProfile.quadraticCurveTo(0.45, 1.04, 0.02, 1.12);
  canopyProfile.quadraticCurveTo(-0.56, 1.08, -1.12, 0.78);

  const canopyGeo = new THREE.ExtrudeGeometry(canopyProfile, {
    depth: 0.94,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.06,
    bevelSegments: 6,
    curveSegments: 24,
  });
  canopyGeo.rotateY(-Math.PI / 2);
  canopyGeo.translate(0.47, 0, 0);
  const canopyMesh = new THREE.Mesh(canopyGeo, glassMaterial);
  canopyMesh.renderOrder = 3;
  canopyGroup.add(canopyMesh);

  // 4. ACTIVE HYDRAULIC REAR AERO WING GROUP
  const wingGroup = new THREE.Group();
  wingGroup.position.set(0, 0.78, -2.02);
  root.add(wingGroup);

  // Swan-neck titanium pylons
  [-0.44, 0.44].forEach((px) => {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.16), titaniumMaterial);
    pylon.position.set(px, 0.1, 0.05);
    pylon.rotation.x = 0.24;
    wingGroup.add(pylon);
  });

  // Main cambered airfoil element + endplates
  const wingBladeGroup = new THREE.Group();
  wingBladeGroup.position.set(0, 0.22, -0.02);
  wingGroup.add(wingBladeGroup);

  const bladeGeo = new THREE.BoxGeometry(1.76, 0.032, 0.28);
  const bladeMesh = new THREE.Mesh(bladeGeo, carbonMaterial);
  bladeMesh.castShadow = true;
  wingBladeGroup.add(bladeMesh);

  [-0.88, 0.88].forEach((ex) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.16, 0.34), paintMaterial);
    endplate.position.set(ex, -0.02, 0);
    wingBladeGroup.add(endplate);
  });

  // 5. FOUR WHEEL, CARBON-CERAMIC ROTOR & SWAPPABLE RIM ASSEMBLIES
  const wheelPositions: Array<{ x: number; z: number; isLeft: boolean }> = [
    { x: 0.88, z: 1.42, isLeft: false },
    { x: -0.88, z: 1.42, isLeft: true },
    { x: 0.91, z: -1.36, isLeft: false },
    { x: -0.91, z: -1.36, isLeft: true },
  ];

  // Lathe tire profile (cross section in X-Y rotated around Y, then rotated Z by PI/2)
  const tirePoints = [
    new THREE.Vector2(0.24, -0.145),
    new THREE.Vector2(0.32, -0.155),
    new THREE.Vector2(0.36, -0.13),
    new THREE.Vector2(0.365, 0),
    new THREE.Vector2(0.36, 0.13),
    new THREE.Vector2(0.32, 0.155),
    new THREE.Vector2(0.24, 0.145),
  ];
  const tireGeo = new THREE.LatheGeometry(tirePoints, 36);
  tireGeo.rotateZ(Math.PI / 2);

  const rotorGeo = new THREE.CylinderGeometry(0.205, 0.205, 0.03, 32);
  rotorGeo.rotateZ(Math.PI / 2);

  const rimBarrelGeo = new THREE.CylinderGeometry(0.245, 0.245, 0.26, 32, 1, true);
  rimBarrelGeo.rotateZ(Math.PI / 2);

  const wheelGroups: THREE.Group[] = [];
  const wheelSpinners: THREE.Group[] = [];
  const wheelVariantGroups = {
    turbine: [] as THREE.Group[],
    forged: [] as THREE.Group[],
    carbonlock: [] as THREE.Group[],
  };

  wheelPositions.forEach((wp) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wp.x, 0.365, wp.z);
    wGroup.userData.baseX = wp.x;
    root.add(wGroup);
    wheelGroups.push(wGroup);

    // Non-rotating brake caliper assembly
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.14, 0.085), caliperMaterial);
    caliper.position.set(wp.isLeft ? -0.05 : 0.05, 0.03, wp.z > 0 ? -0.14 : 0.14);
    wGroup.add(caliper);

    // Rotating wheel + rim + rotor assembly
    const spinner = new THREE.Group();
    wGroup.add(spinner);
    wheelSpinners.push(spinner);

    const tire = new THREE.Mesh(tireGeo, tireMaterial);
    tire.castShadow = true;
    tire.receiveShadow = true;
    spinner.add(tire);

    const rotor = new THREE.Mesh(rotorGeo, brakeRotorMaterial);
    spinner.add(rotor);

    const rimBarrel = new THREE.Mesh(rimBarrelGeo, darkMetalMaterial);
    spinner.add(rimBarrel);

    const outwardSign = wp.isLeft ? -1 : 1;

    // Variant 1: Turbine Aero 21" (10 angled directional vanes)
    const turbineGroup = new THREE.Group();
    spinner.add(turbineGroup);
    wheelVariantGroups.turbine.push(turbineGroup);

    const outerLip = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.014, 10, 32), titaniumMaterial);
    outerLip.rotation.y = Math.PI / 2;
    outerLip.position.x = outwardSign * 0.12;
    turbineGroup.add(outerLip);

    for (let s = 0; s < 10; s++) {
      const ang = (s / 10) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.22, 0.036), titaniumMaterial);
      spoke.position.set(outwardSign * 0.11, Math.cos(ang) * 0.125, Math.sin(ang) * 0.125);
      spoke.rotation.x = ang;
      spoke.rotation.y = outwardSign * 0.32;
      turbineGroup.add(spoke);
    }
    const centerCap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 20), carbonMaterial);
    centerCap1.rotation.z = Math.PI / 2;
    centerCap1.position.x = outwardSign * 0.12;
    turbineGroup.add(centerCap1);

    // Variant 2: Forged Y-Spoke (5 split Y-spokes)
    const forgedGroup = new THREE.Group();
    forgedGroup.visible = false;
    spinner.add(forgedGroup);
    wheelVariantGroups.forged.push(forgedGroup);

    const forgedLip = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 10, 32), titaniumMaterial);
    forgedLip.rotation.y = Math.PI / 2;
    forgedLip.position.x = outwardSign * 0.12;
    forgedGroup.add(forgedLip);

    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2;
      [-0.22, 0.22].forEach((offset) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.19, 0.02), titaniumMaterial);
        const a = ang + offset * 0.55;
        arm.position.set(outwardSign * 0.115, Math.cos(a) * 0.13, Math.sin(a) * 0.13);
        arm.rotation.x = a + offset * 0.35;
        forgedGroup.add(arm);
      });
    }
    const centerNut2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 6), caliperMaterial);
    centerNut2.rotation.z = Math.PI / 2;
    centerNut2.position.x = outwardSign * 0.125;
    forgedGroup.add(centerNut2);

    // Variant 3: Carbon-Lock Track (Carbon aero disc + center-lock)
    const carbonDiscGroup = new THREE.Group();
    carbonDiscGroup.visible = false;
    spinner.add(carbonDiscGroup);
    wheelVariantGroups.carbonlock.push(carbonDiscGroup);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.025, 32), carbonMaterial);
    disc.rotation.z = Math.PI / 2;
    disc.position.x = outwardSign * 0.115;
    carbonDiscGroup.add(disc);

    const discRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.008, 8, 32), blueAccentEmissive);
    discRing.rotation.y = Math.PI / 2;
    discRing.position.x = outwardSign * 0.13;
    carbonDiscGroup.add(discRing);

    const centerNut3 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16), titaniumMaterial);
    centerNut3.rotation.z = Math.PI / 2;
    centerNut3.position.x = outwardSign * 0.13;
    carbonDiscGroup.add(centerNut3);
  });

  // Control API
  const setPaint = (hex: string, metalness: number, roughness: number, clearcoat: number) => {
    paintMaterial.color.set(hex);
    paintMaterial.metalness = metalness;
    paintMaterial.roughness = roughness;
    paintMaterial.clearcoat = clearcoat;
  };

  const setWheels = (variant: WheelOption['id']) => {
    wheelVariantGroups.turbine.forEach((g) => (g.visible = variant === 'turbine'));
    wheelVariantGroups.forged.forEach((g) => (g.visible = variant === 'forged'));
    wheelVariantGroups.carbonlock.forEach((g) => (g.visible = variant === 'carbonlock'));
  };

  const setCalipers = (hex: string) => {
    caliperMaterial.color.set(hex);
  };

  const setWingDeploy = (amount: number) => {
    const clamped = THREE.MathUtils.clamp(amount, 0, 1);
    wingGroup.position.y = 0.74 + clamped * 0.14;
    wingBladeGroup.rotation.x = clamped * 0.24;
  };

  const setExplodeAmount = (amount: number) => {
    const clamped = THREE.MathUtils.clamp(amount, 0, 1);
    bodyShellGroup.position.y = clamped * 0.56;
    canopyGroup.position.y = clamped * 0.92;
    wingGroup.position.y = 0.74 + clamped * 0.68;
    wheelGroups.forEach((wg) => {
      const baseX = wg.userData.baseX as number;
      wg.position.x = baseX + Math.sign(baseX) * clamped * 0.28;
    });
  };

  const spinWheels = (deltaAngle: number) => {
    wheelSpinners.forEach((s) => {
      s.rotation.x += deltaAngle;
    });
  };

  const dispose = () => {
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
    paintMaterial.dispose();
    carbonMaterial.dispose();
    titaniumMaterial.dispose();
    darkMetalMaterial.dispose();
    tireMaterial.dispose();
    brakeRotorMaterial.dispose();
    caliperMaterial.dispose();
    glassMaterial.dispose();
    frontLightMat.dispose();
    rearLightMat.dispose();
    blueAccentEmissive.dispose();
    carbonMap.dispose();
    carbonRough.dispose();
  };

  return {
    root,
    bodyShellGroup,
    canopyGroup,
    wingGroup,
    chassisGroup,
    wheelGroups,
    wheelVariantGroups,
    paintMaterial,
    caliperMaterial,
    carbonMaterial,
    glassMaterial,
    setPaint,
    setWheels,
    setCalipers,
    setWingDeploy,
    setExplodeAmount,
    spinWheels,
    dispose,
  };
}
