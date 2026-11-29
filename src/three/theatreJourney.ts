import { getProject, types, type ISheet } from '@theatre/core';

export interface JourneyCameraState {
  cameraOrbit: number;
  cameraElevation: number;
  cameraDistance: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  wingDeploy: number;
  chassisExplode: number;
}

const DEFAULT_STATE: JourneyCameraState = {
  cameraOrbit: 0.72,
  cameraElevation: 0.24,
  cameraDistance: 5.5,
  targetX: 0,
  targetY: 0.56,
  targetZ: 0,
  wingDeploy: 0.25,
  chassisExplode: 0,
};

// Theatre.js project state defining exact keyframe tracks across the 6-second sequence (1s per chapter)
const THEATRE_PROJECT_STATE = {
  sheetsById: {
    CinematicProductJourney: {
      staticOverrides: {
        byObject: {},
      },
      sequence: {
        subUnitsPerUnit: 30,
        length: 5,
        type: 'PositionalSequence',
        tracksByObject: {
          HypercarRig: {
            trackData: {
              cameraOrbit: {
                type: 'BasicKeyframedTrack',
                __debugName: 'HypercarRig:["cameraOrbit"]',
                keyframes: [
                  { id: 'o0', position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.72 },
                  { id: 'o1', position: 1, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 2.38 },
                  { id: 'o2', position: 2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 1.15 },
                  { id: 'o3', position: 3, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: -0.62 },
                  { id: 'o4', position: 4, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: -2.25 },
                  { id: 'o5', position: 5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.68 },
                ],
              },
              cameraElevation: {
                type: 'BasicKeyframedTrack',
                __debugName: 'HypercarRig:["cameraElevation"]',
                keyframes: [
                  { id: 'e0', position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.22 },
                  { id: 'e1', position: 1, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.34 },
                  { id: 'e2', position: 2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.62 },
                  { id: 'e3', position: 3, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.48 },
                  { id: 'e4', position: 4, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.24 },
                  { id: 'e5', position: 5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.26 },
                ],
              },
              cameraDistance: {
                type: 'BasicKeyframedTrack',
                __debugName: 'HypercarRig:["cameraDistance"]',
                keyframes: [
                  { id: 'd0', position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 5.5 },
                  { id: 'd1', position: 1, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 4.5 },
                  { id: 'd2', position: 2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 5.2 },
                  { id: 'd3', position: 3, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 3.9 },
                  { id: 'd4', position: 4, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 4.3 },
                  { id: 'd5', position: 5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 5.6 },
                ],
              },
              targetX: {
                type: 'BasicKeyframedTrack',
                __debugName: 'HypercarRig:["targetX"]',
                keyframes: [
                  { id: 'tx0', position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: 'tx1', position: 1, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: 'tx2', position: 2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: 'tx3', position: 3, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: 'tx4', position: 4, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: -0.2 },
                  { id: 'tx5', position: 5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                ],
              },
              targetY: {
                type: 'BasicKeyframedTrack',
                __debugName: 'HypercarRig:["targetY"]',
                keyframes: [
                  { id: 'ty0', position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.52 },
                  { id: 'ty1', position: 1, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.72 },
                  { id: 'ty2', position: 2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.65 },
                  { id: 'ty3', position: 3, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.85 },
                  { id: 'ty4', position: 4, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.58 },
                  { id: 'ty5', position: 5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.55 },
                ],
              },
              targetZ: {
                type: 'BasicKeyframedTrack',
                __debugName: 'HypercarRig:["targetZ"]',
                keyframes: [
                  { id: 'tz0', position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.1 },
                  { id: 'tz1', position: 1, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: -1.1 },
                  { id: 'tz2', position: 2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: 'tz3', position: 3, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.15 },
                  { id: 'tz4', position: 4, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: -0.75 },
                  { id: 'tz5', position: 5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                ],
              },
              wingDeploy: {
                type: 'BasicKeyframedTrack',
                __debugName: 'HypercarRig:["wingDeploy"]',
                keyframes: [
                  { id: 'w0', position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.2 },
                  { id: 'w1', position: 1, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 1.0 },
                  { id: 'w2', position: 2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.6 },
                  { id: 'w3', position: 3, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.2 },
                  { id: 'w4', position: 4, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.85 },
                  { id: 'w5', position: 5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.45 },
                ],
              },
              chassisExplode: {
                type: 'BasicKeyframedTrack',
                __debugName: 'HypercarRig:["chassisExplode"]',
                keyframes: [
                  { id: 'x0', position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: 'x1', position: 1, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: 'x2', position: 2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.72 },
                  { id: 'x3', position: 3, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: 'x4', position: 4, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.2 },
                  { id: 'x5', position: 5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                ],
              },
            },
            trackIdByPropPath: {
              '["cameraOrbit"]': 'cameraOrbit',
              '["cameraElevation"]': 'cameraElevation',
              '["cameraDistance"]': 'cameraDistance',
              '["targetX"]': 'targetX',
              '["targetY"]': 'targetY',
              '["targetZ"]': 'targetZ',
              '["wingDeploy"]': 'wingDeploy',
              '["chassisExplode"]': 'chassisExplode',
            },
          },
        },
      },
    },
  },
  definitionVersion: '0.4.0',
  revisionHistory: [],
};

function createHypercarRigObject(sheet: ISheet) {
  return sheet.object('HypercarRig', {
    cameraOrbit: types.number(DEFAULT_STATE.cameraOrbit, { range: [-Math.PI * 2, Math.PI * 2] }),
    cameraElevation: types.number(DEFAULT_STATE.cameraElevation, { range: [0.05, 1.4] }),
    cameraDistance: types.number(DEFAULT_STATE.cameraDistance, { range: [2.8, 9.5] }),
    targetX: types.number(DEFAULT_STATE.targetX, { range: [-2, 2] }),
    targetY: types.number(DEFAULT_STATE.targetY, { range: [0, 2] }),
    targetZ: types.number(DEFAULT_STATE.targetZ, { range: [-3, 3] }),
    wingDeploy: types.number(DEFAULT_STATE.wingDeploy, { range: [0, 1] }),
    chassisExplode: types.number(DEFAULT_STATE.chassisExplode, { range: [0, 1] }),
  });
}

let cachedSheet: ISheet | null = null;
let cachedObj: ReturnType<typeof createHypercarRigObject> | null = null;

export function createTheatreJourney(onUpdate: (state: JourneyCameraState) => void) {
  try {
    if (!cachedSheet) {
      const project = getProject('AuroraAstraJourney', {
        state: THEATRE_PROJECT_STATE as unknown as Record<string, unknown>,
      });
      cachedSheet = project.sheet('CinematicProductJourney');
      cachedObj = createHypercarRigObject(cachedSheet);
    }

    const sheet = cachedSheet;
    const obj = cachedObj!;
    const unsubscribe = obj.onValuesChange((values) => {
      onUpdate(values as JourneyCameraState);
    });

    const setSequenceTime = (position: number) => {
      sheet.sequence.position = Math.max(0, Math.min(5, position));
    };

    return {
      sheet,
      setSequenceTime,
      unsubscribe,
      defaultState: DEFAULT_STATE,
    };
  } catch {
    return {
      sheet: null,
      setSequenceTime: () => {},
      unsubscribe: () => {},
      defaultState: DEFAULT_STATE,
    };
  }
}
