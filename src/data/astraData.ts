export interface PaintOption {
  id: string;
  name: string;
  code: string;
  hex: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  accentPrice: number;
  description: string;
}

export interface WheelOption {
  id: 'turbine' | 'forged' | 'carbonlock';
  name: string;
  spec: string;
  weightDelta: string;
  priceDelta: number;
}

export interface CaliperOption {
  id: string;
  name: string;
  hex: string;
}

export interface LightingPreset {
  id: 'obsidian' | 'twilight' | 'windtunnel';
  name: string;
  bgHex: string;
  keyColor: string;
  keyIntensity: number;
  rimColor: string;
  rimIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  floorGlowHex: string;
}

export interface HotspotItem {
  id: string;
  title: string;
  subsystem: string;
  metric: string;
  summary: string;
  anchor: [number, number, number];
  cameraOrbit: number;
  cameraElevation: number;
  cameraDistance: number;
  target: [number, number, number];
}

export interface JourneyChapter {
  id: string;
  index: string;
  title: string;
  sceneLabel: string;
  headline: string;
  copy: string;
  telemetryLabel: string;
  telemetryValue: string;
  theatreTime: number;
  hotspotId?: string;
}

export interface InteriorTrim {
  id: string;
  name: string;
  swatchPrimary: string;
  swatchSecondary: string;
  material: string;
  stitching: string;
  description: string;
  priceDelta: number;
}

export interface GalleryPlate {
  id: string;
  title: string;
  category: string;
  src: string;
  caption: string;
  focalSpec: string;
}

export const IMAGES = {
  arrival:
    '/assets/aistudio/aCuT2IefU86qgcSjfzi_BiG3gkCEOpArOn7VdY6t4sxOfTBjAa4G41CfGoCi9dsm-WpIe0hrzQdw73LbYUjoIY7Hx8CJv2wV8R0bY3kLIIP01vJIYAk_zafc0guLgKuxokvfuK1OR_1gguc-hDqEwa5utZ6R16faNH9j-w4cXgWSq96bVa1XtmEdpmvKLfOU_b344449f.jpg',
  dihedralDoors:
    '/assets/aistudio/FO0o3SKISKgibXgUGGprtziTDdUehv5gaXEd9PU7ETPdFc0n7nYmbBn0OJP9anuvPs67u8bAXS2axfXsRgt842_zkfH4eQ1goa4-njl6DkGnnlqgCgh12N9iosPauZbiIP6BaywGTHaFU_znw9oZhgDezdgK4pkChVmCKnsanIHSoQAkbxhqsMW20fGkHyn0_f05e51cf.jpg',
  pavilion: '/src/assets/images/aurora_astra_arrival_1795360198946.jpg',
  aeroProfile: '/src/assets/images/aurora_astra_aero_profile_1795360198193.jpg',
  engineering: '/src/assets/images/aurora_astra_engineering_1795360198499.jpg',
  interior: '/src/assets/images/aurora_astra_interior_1795360198809.jpg',
  chargingTech: '/src/assets/images/aurora_astra_charging_tech_1795360198680.jpg',
};

export const PAINT_OPTIONS: PaintOption[] = [
  {
    id: 'liquid-silver',
    name: 'Liquid Silver',
    code: 'AA-01',
    hex: '#B8C2CC',
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 1.0,
    accentPrice: 0,
    description: 'Quad-coat vapor-deposited aluminum flake over obsidian primer.',
  },
  {
    id: 'obsidian-carbon',
    name: 'Obsidian Carbon',
    code: 'AA-02',
    hex: '#141820',
    metalness: 0.55,
    roughness: 0.24,
    clearcoat: 0.95,
    accentPrice: 18000,
    description: 'Tinted clearcoat revealing directional T1100G autoclave carbon weave.',
  },
  {
    id: 'astra-blue',
    name: 'Astra Electric',
    code: 'AA-03',
    hex: '#1D4ED8',
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 1.0,
    accentPrice: 14500,
    description: 'Deep cobalt metallic formulation calibrated for twilight reflections.',
  },
  {
    id: 'glacier-titanium',
    name: 'Glacier Titanium',
    code: 'AA-04',
    hex: '#7F8C99',
    metalness: 0.85,
    roughness: 0.28,
    clearcoat: 0.65,
    accentPrice: 12000,
    description: 'Satin-finish aerospace titanium pigment with low-sheen ceramic seal.',
  },
  {
    id: 'midnight-sapphire',
    name: 'Midnight Sapphire',
    code: 'AA-05',
    hex: '#0F1E36',
    metalness: 0.82,
    roughness: 0.19,
    clearcoat: 1.0,
    accentPrice: 16000,
    description: 'High-depth mineral lacquer shifting from obsidian to deep marine blue.',
  },
];

export const WHEEL_OPTIONS: WheelOption[] = [
  {
    id: 'turbine',
    name: 'Turbine Aero 21"',
    spec: '20" Front / 21" Rear · Directional Carbon Vanes',
    weightDelta: '-4.2 kg unsprung',
    priceDelta: 0,
  },
  {
    id: 'forged',
    name: 'Forged Y-Spoke',
    spec: 'Machined Grade-5 Titanium · Center-Lock',
    weightDelta: '-6.8 kg unsprung',
    priceDelta: 22000,
  },
  {
    id: 'carbonlock',
    name: 'Carbon-Lock Track',
    spec: 'Full Monocoque Carbon Rim · Aero Disc',
    weightDelta: '-9.4 kg unsprung',
    priceDelta: 34000,
  },
];

export const CALIPER_OPTIONS: CaliperOption[] = [
  { id: 'electric-blue', name: 'Electric Blue', hex: '#2563EB' },
  { id: 'anodized-silver', name: 'Anodized Silver', hex: '#CBD5E1' },
  { id: 'ceramic-gold', name: 'Ceramic Gold', hex: '#D97706' },
];

export const LIGHTING_PRESETS: LightingPreset[] = [
  {
    id: 'obsidian',
    name: 'Obsidian Studio',
    bgHex: '#07080B',
    keyColor: '#FFF5EB',
    keyIntensity: 2.6,
    rimColor: '#38BDF8',
    rimIntensity: 2.8,
    hemiSky: '#B8D4F5',
    hemiGround: '#0A0D14',
    hemiIntensity: 0.85,
    floorGlowHex: '#1D4ED8',
  },
  {
    id: 'twilight',
    name: 'Twilight Horizon',
    bgHex: '#090D16',
    keyColor: '#DCEBFF',
    keyIntensity: 2.2,
    rimColor: '#60A5FA',
    rimIntensity: 3.2,
    hemiSky: '#93C5FD',
    hemiGround: '#111827',
    hemiIntensity: 1.05,
    floorGlowHex: '#2563EB',
  },
  {
    id: 'windtunnel',
    name: 'Wind Tunnel',
    bgHex: '#0B0E12',
    keyColor: '#FFFFFF',
    keyIntensity: 3.1,
    rimColor: '#94A3B8',
    rimIntensity: 2.4,
    hemiSky: '#E2E8F0',
    hemiGround: '#0F172A',
    hemiIntensity: 1.15,
    floorGlowHex: '#64748B',
  },
];

export const HOTSPOTS: HotspotItem[] = [
  {
    id: 'splitter',
    title: 'Active Venturi Splitter',
    subsystem: 'Front Aerodynamics',
    metric: '420 kg Front Downforce',
    summary:
      'Dual motorized carbon flaps channel boundary-layer airflow beneath the flat floor while cooling the front axial-flux inverter bay.',
    anchor: [0, 0.36, 2.22],
    cameraOrbit: 0.48,
    cameraElevation: 0.24,
    cameraDistance: 4.1,
    target: [0, 0.42, 1.35],
  },
  {
    id: 'canopy',
    title: 'Electrochromic Canopy',
    subsystem: 'Structural Glazing',
    metric: '0.21 Cd Drag Coefficient',
    summary:
      'Teardrop laminated gorilla-sapphire glass smoothly blends into the rear spine, with instant electronic tint control from 5% to 70%.',
    anchor: [0, 1.06, 0.15],
    cameraOrbit: 0.95,
    cameraElevation: 0.46,
    cameraDistance: 3.9,
    target: [0, 0.88, 0.1],
  },
  {
    id: 'brakes',
    title: 'Carbon-Ceramic Matrix',
    subsystem: 'Braking & Unsprung Mass',
    metric: '420 mm · 10-Piston Monoblock',
    summary:
      'Blended kinetic regeneration recovers up to 920 kW under braking before engaging six-piston forged titanium rear and ten-piston front calipers.',
    anchor: [0.96, 0.37, 1.42],
    cameraOrbit: 1.48,
    cameraElevation: 0.16,
    cameraDistance: 3.3,
    target: [0.75, 0.36, 1.42],
  },
  {
    id: 'wing',
    title: 'Hydraulic Airbrake Wing',
    subsystem: 'Active Rear Aero',
    metric: '1,180 kg Peak Load @ 320 km/h',
    summary:
      'Twin titanium swan-neck actuators adjust angle of attack in 45 milliseconds between Low-Drag Cruise, Track Downforce, and Full Airbrake.',
    anchor: [0, 1.02, -2.02],
    cameraOrbit: 2.65,
    cameraElevation: 0.34,
    cameraDistance: 4.2,
    target: [0, 0.82, -1.5],
  },
  {
    id: 'charge',
    title: '900V Cryo-Cooled Port',
    subsystem: 'Solid-State Energy',
    metric: '480 kW · 10–80% in 11.5 min',
    summary:
      'Liquid-dielectric busbars cool the 120 kWh structural solid-state pack directly during ultra-fast charging without thermal derating.',
    anchor: [-0.94, 0.68, -0.95],
    cameraOrbit: -2.1,
    cameraElevation: 0.32,
    cameraDistance: 3.7,
    target: [-0.65, 0.65, -0.9],
  },
];

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    id: 'arrival',
    index: '01',
    title: 'Arrival Silhouette',
    sceneLabel: 'Scene 01 · Arrival',
    headline: 'Sculpted around air, not tradition.',
    copy: 'Every crease on the 4,760 mm carbon body relieves wheel-arch pressure while drawing cooling flow directly into the mid-floor battery radiators.',
    telemetryLabel: 'Drag Coefficient',
    telemetryValue: '0.21 Cd',
    theatreTime: 0,
    hotspotId: 'splitter',
  },
  {
    id: 'aero',
    index: '02',
    title: 'Active Venturi Aero',
    sceneLabel: 'Scene 02 · Design',
    headline: 'Downforce that exceeds curb mass.',
    copy: 'Full-length underbody Venturi tunnels and the hydraulic swan-neck rear wing generate 1,180 kg of balanced downforce at 320 km/h.',
    telemetryLabel: 'Peak Aero Load',
    telemetryValue: '1,180 kg',
    theatreTime: 1,
    hotspotId: 'wing',
  },
  {
    id: 'monocoque',
    index: '03',
    title: 'Exploded Chassis Architecture',
    sceneLabel: 'Scene 03 · Engineering',
    headline: 'A 72 kg carbon-titanium spine.',
    copy: 'Integrating the 120 kWh solid-state cell matrix directly into the monocoque achieves 68,000 Nm/deg torsional rigidity with zero wasted volume.',
    telemetryLabel: 'Curb Mass',
    telemetryValue: '1,640 kg',
    theatreTime: 2,
    hotspotId: 'brakes',
  },
  {
    id: 'cockpit',
    index: '04',
    title: 'Sapphire Cockpit',
    sceneLabel: 'Scene 04 · Interior',
    headline: 'Tactile titanium meets silent telemetry.',
    copy: 'A single curved sapphire instrument blade and milled aluminum switches keep eyes on the apex without multi-screen clutter.',
    telemetryLabel: 'Acoustic Floor',
    telemetryValue: '58 dBA @ 130 km/h',
    theatreTime: 3,
    hotspotId: 'canopy',
  },
  {
    id: 'powertrain',
    index: '05',
    title: '900V Quad Axial-Flux',
    sceneLabel: 'Scene 05 · Technology',
    headline: '1,980 hp metered at 2,000 Hz.',
    copy: 'Four independent axial-flux motors sample wheel slip every half-millisecond, enabling predictive torque vectoring through every corner.',
    telemetryLabel: '0–100 km/h',
    telemetryValue: '1.68 s',
    theatreTime: 4,
    hotspotId: 'charge',
  },
  {
    id: 'finale',
    index: '06',
    title: 'Final Atelier Specification',
    sceneLabel: 'Scene 06 · Reveal',
    headline: 'Limited to 75 numbered chassis.',
    copy: 'Each Aurora Astra is commissioned directly with our Zurich and Munich engineering ateliers and tuned to its owner’s driving telemetry.',
    telemetryLabel: 'Base Commission',
    telemetryValue: '$2,450,000',
    theatreTime: 5,
  },
];

export const ENGINEERING_PILLARS = [
  {
    index: '01',
    title: 'Autoclave Carbon-Titanium Tub',
    metric: '72 kg · 68,000 Nm/deg',
    description:
      'Co-cured T1100G carbon prepreg with braided titanium honeycomb crash structures cuts 110 kg over conventional aluminum-carbon hybrids.',
  },
  {
    index: '02',
    title: 'Structural Solid-State Pack',
    metric: '120 kWh · 410 Wh/kg',
    description:
      'Ceramic separator cells housed inside the structural floorpan drop the center of gravity to 318 mm above asphalt.',
  },
  {
    index: '03',
    title: 'Quad Axial-Flux Propulsion',
    metric: '1,980 hp · 2,340 Nm',
    description:
      'Dual front and dual rear oil-cooled axial-flux motors weigh 24 kg each and vector torque independently in 0.5 milliseconds.',
  },
  {
    index: '04',
    title: 'Active Pushrod Suspension',
    metric: '48V Electro-Hydraulic',
    description:
      'Inboard billet titanium rockers actively counter pitch, dive, and body roll without sacrificing grand-touring compliance.',
  },
];

export const SPEC_COMPARISON = [
  {
    metric: 'Peak Output',
    astra: '1,980 hp (1,476 kW)',
    evStandard: '1,020 hp (760 kW)',
    iceHypercar: '1,200 hp (V12 Hybrid)',
  },
  {
    metric: '0–100 km/h',
    astra: '1.68 s',
    evStandard: '2.10 s',
    iceHypercar: '2.50 s',
  },
  {
    metric: '0–300 km/h',
    astra: '8.40 s',
    evStandard: '14.80 s',
    iceHypercar: '11.90 s',
  },
  {
    metric: 'Curb Weight (DIN)',
    astra: '1,640 kg',
    evStandard: '2,190 kg',
    iceHypercar: '1,580 kg',
  },
  {
    metric: 'Peak Downforce @ 320 km/h',
    astra: '1,180 kg',
    evStandard: '340 kg',
    iceHypercar: '850 kg',
  },
  {
    metric: 'Architecture & Charging',
    astra: '900V · 480 kW (11.5 min)',
    evStandard: '400V · 250 kW (28 min)',
    iceHypercar: 'N/A (Fuel)',
  },
];

export const INTERIOR_TRIMS: InteriorTrim[] = [
  {
    id: 'obsidian-alcantara',
    name: 'Obsidian Alcantara & Silver Weave',
    swatchPrimary: '#13161D',
    swatchSecondary: '#94A3B8',
    material: 'Perforated Micro-Suede + Woven Silver Carbon',
    stitching: 'Electric Blue Contrast Seam',
    description:
      'High-grip track bolster Alcantara paired with silver-thread carbon shells and raw bead-blasted titanium controls.',
    priceDelta: 0,
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate Wool & Brushed Titanium',
    swatchPrimary: '#2A303B',
    swatchSecondary: '#CBD5E1',
    material: 'Kvadrat Technical Wool + Grade-5 Titanium',
    stitching: 'Platinum Tone-on-Tone',
    description:
      'Tailored breathable merino-technical weave designed for transcontinental grand touring in silent thermal balance.',
    priceDelta: 14000,
  },
  {
    id: 'cobalt-aniline',
    name: 'Cobalt Aniline & Forged Carbon',
    swatchPrimary: '#11223E',
    swatchSecondary: '#1E293B',
    material: 'Full-Grain Aniline Hide + Forged Carbon',
    stitching: 'Ice Silver Double Lockstitch',
    description:
      'Vegetable-tanned deep sapphire leather wrapped over ultralight sculpted bucket shells with forged carbon armrests.',
    priceDelta: 19500,
  },
];

export const GALLERY_PLATES: GalleryPlate[] = [
  {
    id: 'plate-01',
    title: 'Obsidian Light-Column Arrival',
    category: 'Studio Reveal',
    src: IMAGES.arrival,
    caption: 'Vertical electric-blue light columns framing the sculpted front splitter and razor LED blades.',
    focalSpec: '50 mm · f/2.0 · Obsidian Chamber',
  },
  {
    id: 'plate-02',
    title: 'Dihedral Door Architecture',
    category: 'Cabin Entry',
    src: IMAGES.dihedralDoors,
    caption: 'Carbon-framed dihedral butterfly doors with electric-blue sill illumination on dark metallic paint.',
    focalSpec: '45 mm · f/2.8 · Studio Elevation',
  },
  {
    id: 'plate-03',
    title: 'Concrete Pavilion Study',
    category: 'Exterior Study',
    src: IMAGES.pavilion,
    caption: 'Liquid Silver bodywork illuminated by the full-width 900-lumen laser light blade.',
    focalSpec: '50 mm · f/2.0 · Studio Twilight',
  },
  {
    id: 'plate-04',
    title: 'Venturi Side Profile',
    category: 'Aerodynamics',
    src: IMAGES.aeroProfile,
    caption: 'Deep side undercut channels turbulent front-wheel wake cleanly past the rear diffuser.',
    focalSpec: '35 mm · f/2.8 · Low-Angle Rig',
  },
  {
    id: 'plate-05',
    title: 'Monocoque & Structural Pack',
    category: 'Engineering',
    src: IMAGES.engineering,
    caption: '120 kWh solid-state cell array bonded directly inside the autoclave carbon tub.',
    focalSpec: '40 mm · f/4.0 · Zurich Lab',
  },
  {
    id: 'plate-06',
    title: 'Sapphire Cockpit Blade',
    category: 'Interior Atelier',
    src: IMAGES.interior,
    caption: 'Minimalist machined yoke and curved sapphire telemetry glass oriented around the driver.',
    focalSpec: '28 mm · f/2.0 · Alpine Dusk',
  },
  {
    id: 'plate-07',
    title: '900V Cryo-Cooled Interface',
    category: 'Charging Systems',
    src: IMAGES.chargingTech,
    caption: 'Precision milled aluminum charge port supporting continuous 480 kW solid-state intake.',
    focalSpec: '85 mm · f/2.8 · Macro Detail',
  },
];
