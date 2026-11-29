import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Wind,
} from 'lucide-react';
import {
  CALIPER_OPTIONS,
  HOTSPOTS,
  IMAGES,
  JOURNEY_CHAPTERS,
  LIGHTING_PRESETS,
  PAINT_OPTIONS,
  WHEEL_OPTIONS,
  type CaliperOption,
  type HotspotItem,
  type LightingPreset,
  type PaintOption,
  type WheelOption,
} from '../data/astraData';
import { buildHypercar, type HypercarRig } from '../three/buildHypercar';
import { createContactShadowTexture, createStudioFloorTexture } from '../three/textures';
import { createTheatreJourney, type JourneyCameraState } from '../three/theatreJourney';

gsap.registerPlugin(ScrollTrigger);

// Pre-allocated math helpers outside render loop (zero GC)
const _projVec = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

type DockTab = 'finish' | 'wheels' | 'lighting' | 'camera';

interface HypercarViewport3DProps {
  selectedPaint: PaintOption;
  onSelectPaint: (paint: PaintOption) => void;
  selectedWheel: WheelOption;
  onSelectWheel: (wheel: WheelOption) => void;
  selectedCaliper: CaliperOption;
  onSelectCaliper: (caliper: CaliperOption) => void;
  reducedMotion: boolean;
  guidedTourTrigger: number;
  onReserveFromStudio: () => void;
}

export function HypercarViewport3D({
  selectedPaint,
  onSelectPaint,
  selectedWheel,
  onSelectWheel,
  selectedCaliper,
  onSelectCaliper,
  reducedMotion,
  guidedTourTrigger,
  onReserveFromStudio,
}: HypercarViewport3DProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const hotspotLayerRef = useRef<HTMLDivElement | null>(null);

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isTourPlaying, setIsTourPlaying] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<HotspotItem | null>(HOTSPOTS[0]);
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>(LIGHTING_PRESETS[0]);
  const [dockTab, setDockTab] = useState<DockTab>('finish');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [wingDeployed, setWingDeployed] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);

  // Mutable refs for Three.js lifecycle without tearing down canvas
  const rigRef = useRef<HypercarRig | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const theatreApiRef = useRef<ReturnType<typeof createTheatreJourney> | null>(null);
  const camTransitionRef = useRef<{
    active: boolean;
    orbit: number;
    elevation: number;
    distance: number;
    target: [number, number, number];
  }>({
    active: false,
    orbit: 0.72,
    elevation: 0.24,
    distance: 5.5,
    target: [0, 0.56, 0],
  });
  const aeroTargetsRef = useRef({
    wingTarget: 0.2,
    wingCurrent: 0.2,
    explodeTarget: 0,
    explodeCurrent: 0,
    autoRotate: false,
    reducedMotion: false,
  });
  const lightingNodesRef = useRef<{
    scene: THREE.Scene;
    keyLight: THREE.DirectionalLight;
    rimLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    floorMat: THREE.MeshStandardMaterial;
    maxAniso: number;
    floorTex: THREE.CanvasTexture;
  } | null>(null);

  useEffect(() => {
    aeroTargetsRef.current.reducedMotion = reducedMotion;
    if (reducedMotion) {
      setIsTourPlaying(false);
      setAutoRotate(false);
    }
  }, [reducedMotion]);

  // Trigger guided tour when user clicks Hero "Start Guided Journey"
  useEffect(() => {
    if (guidedTourTrigger > 0) {
      setActiveChapterIdx(0);
      setIsTourPlaying(!reducedMotion);
      goToChapter(0);
      sectionRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [guidedTourTrigger, reducedMotion]);

  // Keyboard shortcut 'H' to collapse/expand bottom control dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Initialize Three.js Studio Scene ONCE
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    // Software WebGL probe
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2');
    if (!probeGl) {
      setWebglUnavailable(true);
      return;
    }
    const debugExt = probeGl.getExtension('WEBGL_debug_renderer_info');
    const gpuParam = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : probeGl.RENDERER;
    const gpuName = String(probeGl.getParameter(gpuParam));
    probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuName);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 680;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initPreset = LIGHTING_PRESETS[0];
    scene.background = new THREE.Color(initPreset.bgHex);
    scene.fog = new THREE.FogExp2(initPreset.bgHex, 0.048);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.set(3.6, 1.55, 4.1);

    // Mandatory studio environment map via PMREMGenerator + RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting + RectAreaLight softboxes (skipped on software WebGL)
    const hemiLight = new THREE.HemisphereLight(
      initPreset.hemiSky,
      initPreset.hemiGround,
      initPreset.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initPreset.keyColor, initPreset.keyIntensity);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initPreset.rimColor, initPreset.rimIntensity);
    rimLight.position.set(-5, 3.8, -5.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const overheadSoftbox = new THREE.RectAreaLight('#E2E8F0', 3.4, 6.5, 2.4);
      overheadSoftbox.position.set(0, 4.4, 0.2);
      overheadSoftbox.lookAt(0, 0.4, 0);
      scene.add(overheadSoftbox);

      const flankSoftbox = new THREE.RectAreaLight('#38BDF8', 1.8, 5.2, 1.1);
      flankSoftbox.position.set(-4.5, 1.4, 0);
      flankSoftbox.lookAt(0, 0.5, 0);
      scene.add(flankSoftbox);
    }

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Grounded Architectural Studio Floor & Contact Shadow Plane
    const floorTex = createStudioFloorTexture(maxAniso, initPreset.floorGlowHex);
    const floorGeo = new THREE.CircleGeometry(18, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.48,
      metalness: 0.35,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.002;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const contactTex = createContactShadowTexture();
    const contactGeo = new THREE.PlaneGeometry(3.4, 5.8);
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.position.y = 0.004;
    scene.add(contactMesh);

    lightingNodesRef.current = {
      scene,
      keyLight,
      rimLight,
      hemiLight,
      floorMat,
      maxAniso,
      floorTex,
    };

    // Build Procedural Hypercar
    const rig = buildHypercar(isSoftwareGl, maxAniso);
    scene.add(rig.root);
    rigRef.current = rig;

    // Pre-warm shaders once on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.56, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 9.0;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.9;

    // Cancel scripted camera transition immediately when user interacts
    const onControlStart = () => {
      camTransitionRef.current.active = false;
      setIsTourPlaying(false);
    };
    controls.addEventListener('start', onControlStart);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Theatre.js Journey Integration
    const applyTheatreState = (state: JourneyCameraState) => {
      camTransitionRef.current = {
        active: true,
        orbit: state.cameraOrbit,
        elevation: state.cameraElevation,
        distance: state.cameraDistance,
        target: [state.targetX, state.targetY, state.targetZ],
      };
      aeroTargetsRef.current.wingTarget = state.wingDeploy;
      aeroTargetsRef.current.explodeTarget = state.chassisExplode;
      setExplodeAmount(Math.round(state.chassisExplode * 100));
      setWingDeployed(state.wingDeploy > 0.55);
      requestRender();
    };
    const theatre = createTheatreJourney(applyTheatreState);
    theatreApiRef.current = theatre;

    // Update projected 2D DOM positions for 3D hotspots cleanly
    const updateHotspotsProjection = () => {
      const layer = hotspotLayerRef.current;
      if (!layer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const buttons = layer.querySelectorAll<HTMLButtonElement>('[data-hotspot-id]');
      buttons.forEach((btn) => {
        const id = btn.dataset.hotspotId;
        const item = HOTSPOTS.find((hs) => hs.id === id);
        if (!item) return;
        _projVec.set(item.anchor[0], item.anchor[1] + aeroTargetsRef.current.explodeCurrent * 0.4, item.anchor[2]);
        _projVec.project(camera);
        if (_projVec.z > 1) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          return;
        }
        const x = ((_projVec.x + 1) / 2) * w;
        const y = ((-_projVec.y + 1) / 2) * h;
        const inBounds = x > 32 && x < w - 32 && y > 70 && y < h - 110;
        btn.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        btn.style.opacity = inBounds ? '1' : '0';
        btn.style.pointerEvents = inBounds ? 'auto' : 'none';
      });
    };

    // Paced on-demand render loop with Software-WebGL fenceSync guard
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        let needsFollowUp = false;
        const lambda = aeroTargetsRef.current.reducedMotion ? 32 : 5.5;

        // Smooth camera glide via exponential damping
        if (camTransitionRef.current.active) {
          const t = camTransitionRef.current;
          const horiz = Math.cos(t.elevation) * t.distance;
          _desiredCamPos.set(
            t.target[0] + Math.sin(t.orbit) * horiz,
            t.target[1] + Math.sin(t.elevation) * t.distance,
            t.target[2] + Math.cos(t.orbit) * horiz
          );
          _desiredTarget.set(t.target[0], t.target[1], t.target[2]);

          camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, lambda, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, lambda, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, lambda, delta);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, lambda, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, lambda, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, lambda, delta);

          if (
            camera.position.distanceTo(_desiredCamPos) < 0.015 &&
            controls.target.distanceTo(_desiredTarget) < 0.01
          ) {
            camTransitionRef.current.active = false;
          } else {
            needsFollowUp = true;
          }
        }

        // Smooth active rear wing & exploded chassis damping
        const aero = aeroTargetsRef.current;
        if (Math.abs(aero.wingCurrent - aero.wingTarget) > 0.002) {
          aero.wingCurrent = THREE.MathUtils.damp(aero.wingCurrent, aero.wingTarget, 7, delta);
          rig.setWingDeploy(aero.wingCurrent);
          needsFollowUp = true;
        }
        if (Math.abs(aero.explodeCurrent - aero.explodeTarget) > 0.002) {
          aero.explodeCurrent = THREE.MathUtils.damp(aero.explodeCurrent, aero.explodeTarget, 6, delta);
          rig.setExplodeAmount(aero.explodeCurrent);
          needsFollowUp = true;
        }

        controls.autoRotate = !isSoftwareGl && aero.autoRotate && !aero.reducedMotion;
        if (controls.autoRotate) {
          rig.spinWheels(delta * 0.45);
          needsFollowUp = true;
        }

        const stillMoving = controls.update();
        if (stillMoving && controls.enableDamping) {
          needsFollowUp = true;
        }

        renderer.render(scene, camera);
        updateHotspotsProjection();

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsFollowUp) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    // Resize observer
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 680;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Initial render
    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      theatre.unsubscribe();
      rig.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      contactTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync material & wheel updates without re-creating scene
  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;
    rig.setPaint(
      selectedPaint.hex,
      selectedPaint.metalness,
      selectedPaint.roughness,
      selectedPaint.clearcoat
    );
    requestRenderRef.current?.();
  }, [selectedPaint]);

  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;
    rig.setWheels(selectedWheel.id);
    requestRenderRef.current?.();
  }, [selectedWheel]);

  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;
    rig.setCalipers(selectedCaliper.hex);
    requestRenderRef.current?.();
  }, [selectedCaliper]);

  useEffect(() => {
    aeroTargetsRef.current.wingTarget = wingDeployed ? 1 : 0.15;
    requestRenderRef.current?.();
  }, [wingDeployed]);

  useEffect(() => {
    aeroTargetsRef.current.explodeTarget = explodeAmount / 100;
    requestRenderRef.current?.();
  }, [explodeAmount]);

  useEffect(() => {
    aeroTargetsRef.current.autoRotate = autoRotate;
    requestRenderRef.current?.();
  }, [autoRotate]);

  // Update Studio Lighting Preset
  useEffect(() => {
    const nodes = lightingNodesRef.current;
    if (!nodes) return;
    nodes.scene.background = new THREE.Color(lightingPreset.bgHex);
    nodes.scene.fog = new THREE.FogExp2(lightingPreset.bgHex, 0.048);
    nodes.keyLight.color.set(lightingPreset.keyColor);
    nodes.keyLight.intensity = lightingPreset.keyIntensity;
    nodes.rimLight.color.set(lightingPreset.rimColor);
    nodes.rimLight.intensity = lightingPreset.rimIntensity;
    nodes.hemiLight.color.set(lightingPreset.hemiSky);
    nodes.hemiLight.groundColor.set(lightingPreset.hemiGround);
    nodes.hemiLight.intensity = lightingPreset.hemiIntensity;

    const newFloorTex = createStudioFloorTexture(nodes.maxAniso, lightingPreset.floorGlowHex);
    nodes.floorMat.map = newFloorTex;
    nodes.floorMat.needsUpdate = true;
    nodes.floorTex.dispose();
    nodes.floorTex = newFloorTex;

    requestRenderRef.current?.();
  }, [lightingPreset]);

  // Guided Demo Tour Auto-Advance
  useEffect(() => {
    if (!isTourPlaying) return;
    const timer = window.setInterval(() => {
      setActiveChapterIdx((prev) => {
        const next = (prev + 1) % JOURNEY_CHAPTERS.length;
        goToChapter(next);
        return next;
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isTourPlaying]);

  // Scroll-linked subtle camera cue via GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 60%',
      end: 'bottom 40%',
      onEnter: () => {
        if (!camTransitionRef.current.active) {
          theatreApiRef.current?.setSequenceTime(activeChapterIdx);
        }
      },
    });
    return () => st.kill();
  }, [reducedMotion, activeChapterIdx]);

  function goToChapter(idx: number) {
    const clamped = Math.max(0, Math.min(JOURNEY_CHAPTERS.length - 1, idx));
    setActiveChapterIdx(clamped);
    const ch = JOURNEY_CHAPTERS[clamped];
    theatreApiRef.current?.setSequenceTime(ch.theatreTime);
    if (ch.hotspotId) {
      const hs = HOTSPOTS.find((h) => h.id === ch.hotspotId) ?? null;
      setActiveHotspot(hs);
    } else {
      setActiveHotspot(null);
    }
  }

  function focusHotspot(hs: HotspotItem) {
    setIsTourPlaying(false);
    setActiveHotspot(hs);
    camTransitionRef.current = {
      active: true,
      orbit: hs.cameraOrbit,
      elevation: hs.cameraElevation,
      distance: hs.cameraDistance,
      target: hs.target,
    };
    requestRenderRef.current?.();
  }

  function applyCameraPreset(preset: 'hero' | 'profile' | 'top' | 'rear') {
    setIsTourPlaying(false);
    const presets: Record<typeof preset, { orbit: number; elevation: number; distance: number; target: [number, number, number] }> = {
      hero: { orbit: 0.72, elevation: 0.24, distance: 5.5, target: [0, 0.56, 0] },
      profile: { orbit: Math.PI / 2, elevation: 0.14, distance: 5.6, target: [0, 0.54, 0] },
      top: { orbit: 0.02, elevation: 1.28, distance: 6.1, target: [0, 0.4, 0] },
      rear: { orbit: 2.65, elevation: 0.28, distance: 4.8, target: [0, 0.62, -0.4] },
    };
    const p = presets[preset];
    camTransitionRef.current = {
      active: true,
      orbit: p.orbit,
      elevation: p.elevation,
      distance: p.distance,
      target: p.target,
    };
    requestRenderRef.current?.();
  }

  const currentChapter = JOURNEY_CHAPTERS[activeChapterIdx];

  return (
    <section
      id="studio"
      ref={sectionRef}
      className="relative border-t border-white/10 bg-[#07080B]"
    >
      {/* Section Framing Header above 3D Pavilion */}
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-6 px-4 py-8 sm:px-8">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-mono text-[#38BDF8]">02</span>
            <span aria-hidden="true">·</span>
            <span>Interactive 3D Studio &amp; Cinematic Product Journey</span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-white sm:text-4xl [text-wrap:balance]">
            Inspect every surface, seam, and powertrain layer.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              const nextPlay = !isTourPlaying;
              setIsTourPlaying(nextPlay);
              if (nextPlay) goToChapter(activeChapterIdx);
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
          >
            {isTourPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isTourPlaying ? 'Pause Guided Tour' : 'Play Guided Tour'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHotspots((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-white/15 bg-[#0F1218] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/30 whitespace-nowrap"
          >
            <span>{showHotspots ? 'Hide Hotspots' : 'Show Hotspots'}</span>
          </button>

          <button
            type="button"
            onClick={onReserveFromStudio}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-white/15 bg-[#0F1218] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#38BDF8] whitespace-nowrap"
          >
            <span>Commission This Build</span>
          </button>
        </div>
      </div>

      {/* Main 3D Viewport Container */}
      <div className="relative h-[640px] w-full overflow-hidden border-y border-white/10 bg-[#07080B] sm:h-[720px] lg:h-[760px]">
        {webglUnavailable ? (
          <div className="relative flex h-full w-full items-center justify-center bg-[#07080B]">
            <img
              src={IMAGES.aeroProfile}
              alt="Aurora Astra aerodynamic side profile fallback view"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080B] via-transparent to-[#07080B]/70" />
            <div className="absolute bottom-24 left-6 max-w-md rounded-md border border-white/15 bg-[#0B0E14]/95 p-5">
              <p className="text-xs font-medium text-[#38BDF8]">Studio Preview Fallback</p>
              <p className="mt-1 text-sm text-slate-200">
                WebGL2 acceleration is disabled in this environment. You can continue configuring
                paint, wheels, and interior specifications below.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Dedicated Empty Ref Mount for WebGL Canvas */}
            <div
              ref={canvasMountRef}
              aria-label="Interactive 3D Aurora Astra hypercar viewer. Drag to orbit 360 degrees, scroll to zoom."
              className="absolute inset-0 cursor-grab active:cursor-grabbing"
            />

            {/* Projected 3D Hotspots Layer */}
            {showHotspots && (
              <div
                ref={hotspotLayerRef}
                className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
              >
                {HOTSPOTS.map((hs, i) => {
                  const isSelected = activeHotspot?.id === hs.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      data-hotspot-id={hs.id}
                      onClick={() => focusHotspot(hs)}
                      aria-label={`Inspect ${hs.title}`}
                      className={`absolute left-0 top-0 flex h-8 items-center gap-2 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                        isSelected
                          ? 'border-[#38BDF8] bg-[#0B1220]/95 text-white'
                          : 'border-white/25 bg-[#0B0E14]/90 text-slate-200 hover:border-[#38BDF8]'
                      }`}
                    >
                      <span className="font-mono text-[11px] text-[#38BDF8]">0{i + 1}</span>
                      <span className="hidden sm:inline">{hs.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Top-Left Compact Journey Chapter Narrative Strip (Zero Mid-Viewport Occlusion) */}
        <div className="pointer-events-none absolute left-4 right-4 top-4 z-20 flex flex-wrap items-start justify-between gap-4 sm:left-8 sm:right-8">
          <div className="pointer-events-auto max-w-md rounded-md border border-white/12 bg-[#0B0E14]/92 p-4">
            <div className="flex items-center justify-between gap-4 text-xs text-slate-400">
              <span>{currentChapter.sceneLabel}</span>
              <span className="font-mono text-[#38BDF8] tabular-nums">
                {currentChapter.telemetryLabel}: {currentChapter.telemetryValue}
              </span>
            </div>
            <h3 className="mt-1.5 font-display text-lg font-medium text-white">
              {currentChapter.headline}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">{currentChapter.copy}</p>

            {/* Chapter Step Controls */}
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
              <div className="flex items-center gap-1">
                {JOURNEY_CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setIsTourPlaying(false);
                      goToChapter(idx);
                    }}
                    aria-label={`Chapter ${ch.index}: ${ch.title}`}
                    className={`h-7 min-w-[28px] rounded px-1.5 font-mono text-[11px] transition-colors ${
                      idx === activeChapterIdx
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {ch.index}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsTourPlaying(false);
                    goToChapter((activeChapterIdx - 1 + JOURNEY_CHAPTERS.length) % JOURNEY_CHAPTERS.length);
                  }}
                  aria-label="Previous journey chapter"
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/15 text-slate-300 hover:border-white/30 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsTourPlaying(false);
                    goToChapter((activeChapterIdx + 1) % JOURNEY_CHAPTERS.length);
                  }}
                  aria-label="Next journey chapter"
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/15 text-slate-300 hover:border-white/30 hover:text-white"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Hotspot Engineering Brief (Compact Top-Right Dossier) */}
          {activeHotspot && (
            <div className="pointer-events-auto hidden max-w-xs rounded-md border border-white/12 bg-[#0B0E14]/92 p-4 lg:block">
              <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                <span>{activeHotspot.subsystem}</span>
                <button
                  type="button"
                  onClick={() => setActiveHotspot(null)}
                  className="text-slate-400 hover:text-white"
                  aria-label="Dismiss hotspot details"
                >
                  Close
                </button>
              </div>
              <div className="mt-1 font-display text-base font-medium text-white">
                {activeHotspot.title}
              </div>
              <div className="mt-0.5 font-mono text-xs text-[#38BDF8] tabular-nums">
                {activeHotspot.metric}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {activeHotspot.summary}
              </p>
            </div>
          )}
        </div>

        {/* Collapsible Unified Bottom Control Dock (Zero Viewport Occlusion) */}
        <div
          className={`absolute bottom-4 left-1/2 z-20 w-[min(940px,94vw)] -translate-x-1/2 transition-transform duration-200 ease-out ${
            dockCollapsed ? 'translate-y-[calc(100%-34px)]' : 'translate-y-0'
          }`}
        >
          {/* Collapse / Expand Handle */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setDockCollapsed((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-t-md border border-b-0 border-white/15 bg-[#0B0E14]/95 px-3.5 py-1.5 text-[11px] font-medium text-slate-300 hover:text-white whitespace-nowrap"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Show Controls (H)</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Hide Controls (H)</span>
                </>
              )}
            </button>
          </div>

          <div className="rounded-md border border-white/15 bg-[#0B0E14]/95 p-3 sm:p-4">
            {/* Dock Tab Switcher + Live Build Spec */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'finish', label: 'Paint & Calipers' },
                    { id: 'wheels', label: 'Wheels' },
                    { id: 'lighting', label: 'Studio Light' },
                    { id: 'camera', label: 'Aero & Camera' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDockTab(tab.id)}
                    className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      dockTab === tab.id
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="hidden items-center gap-3 text-xs text-slate-400 sm:flex">
                <span>{selectedPaint.name}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedWheel.name}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  ${(2450000 + selectedPaint.accentPrice + selectedWheel.priceDelta).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Dock Active Tab Body */}
            <div className="pt-3">
              {dockTab === 'finish' && (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {PAINT_OPTIONS.map((paint) => {
                      const active = paint.id === selectedPaint.id;
                      return (
                        <button
                          key={paint.id}
                          type="button"
                          onClick={() => onSelectPaint(paint)}
                          className={`flex min-h-[40px] items-center gap-2.5 rounded-md border px-3 py-1.5 text-xs transition-colors whitespace-nowrap ${
                            active
                              ? 'border-[#38BDF8] bg-white/10 text-white'
                              : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25'
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: paint.hex }}
                          />
                          <span>{paint.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Calipers:</span>
                    {CALIPER_OPTIONS.map((cal) => (
                      <button
                        key={cal.id}
                        type="button"
                        onClick={() => onSelectCaliper(cal)}
                        title={cal.name}
                        aria-label={`Select ${cal.name} brake calipers`}
                        className={`h-7 w-7 rounded-full border transition-transform ${
                          selectedCaliper.id === cal.id
                            ? 'scale-110 border-white ring-2 ring-[#38BDF8]/60'
                            : 'border-white/25 hover:scale-105'
                        }`}
                        style={{ backgroundColor: cal.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {dockTab === 'wheels' && (
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {WHEEL_OPTIONS.map((w) => {
                    const active = w.id === selectedWheel.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => onSelectWheel(w)}
                        className={`flex flex-col items-start rounded-md border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#38BDF8] bg-white/10'
                            : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-xs font-medium text-white">{w.name}</span>
                          <span className="font-mono text-[11px] text-[#38BDF8] tabular-nums">
                            {w.weightDelta}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] text-slate-400">{w.spec}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {dockTab === 'lighting' && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {LIGHTING_PRESETS.map((lp) => {
                      const active = lp.id === lightingPreset.id;
                      return (
                        <button
                          key={lp.id}
                          type="button"
                          onClick={() => setLightingPreset(lp)}
                          className={`inline-flex min-h-[40px] items-center gap-2 rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'border-[#38BDF8] bg-white/10 text-white'
                              : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25'
                          }`}
                        >
                          <Sun className="h-3.5 w-3.5 text-[#38BDF8]" />
                          <span>{lp.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-400">
                    Drag viewport to orbit 360° · Scroll to zoom
                  </p>
                </div>
              )}

              {dockTab === 'camera' && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'hero', label: '3/4 Hero' },
                        { id: 'profile', label: 'Side Profile' },
                        { id: 'top', label: 'Plan View' },
                        { id: 'rear', label: 'Rear Diffuser' },
                      ] as const
                    ).map((cam) => (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => applyCameraPreset(cam.id)}
                        className="min-h-[36px] rounded border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#38BDF8] whitespace-nowrap"
                      >
                        {cam.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2 text-xs text-slate-300">
                      <Layers className="h-3.5 w-3.5 text-[#38BDF8]" />
                      <span className="whitespace-nowrap">Explode</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={explodeAmount}
                        onChange={(e) => setExplodeAmount(Number(e.target.value))}
                        aria-label="Exploded chassis separation"
                        className="h-1.5 w-24 accent-[#2563EB]"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => setWingDeployed((prev) => !prev)}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                        wingDeployed
                          ? 'border-[#38BDF8] bg-[#2563EB]/25 text-white'
                          : 'border-white/15 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <Wind className="h-3.5 w-3.5" />
                      <span>{wingDeployed ? 'Aero Wing: Track' : 'Aero Wing: Cruise'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoRotate((prev) => !prev)}
                      disabled={reducedMotion}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium whitespace-nowrap disabled:opacity-40 ${
                        autoRotate
                          ? 'border-[#38BDF8] bg-[#2563EB]/25 text-white'
                          : 'border-white/15 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{autoRotate ? 'Turntable: On' : 'Turntable: Off'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
