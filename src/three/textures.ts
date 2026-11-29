import * as THREE from 'three';

export function createCarbonFiberTextures(maxAnisotropy: number) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = '#0d1016';
  ctx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const alt = ((x / cell) + (y / cell)) % 2 === 0;
      const grad = ctx.createLinearGradient(x, y, x + cell, y + cell);
      if (alt) {
        grad.addColorStop(0, '#161b24');
        grad.addColorStop(0.5, '#262f3e');
        grad.addColorStop(1, '#11151d');
      } else {
        grad.addColorStop(0, '#0c0f15');
        grad.addColorStop(0.5, '#1d2431');
        grad.addColorStop(1, '#090b10');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, cell - 1, cell - 1);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(16, 16);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  // Roughness variation map (linear NoColorSpace)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#4a4a4a';
  rCtx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const alt = ((x / cell) + (y / cell)) % 2 === 0;
      rCtx.fillStyle = alt ? '#666666' : '#3a3a3a';
      rCtx.fillRect(x, y, cell - 1, cell - 1);
    }
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(16, 16);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

export function createStudioFloorTexture(maxAnisotropy: number, glowHex = '#1D4ED8') {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#07090d';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  // Subtle architectural radial studio ring
  const radial = ctx.createRadialGradient(cx, cy, 40, cx, cy, 460);
  radial.addColorStop(0, 'rgba(37, 99, 235, 0.14)');
  radial.addColorStop(0.42, 'rgba(148, 163, 184, 0.05)');
  radial.addColorStop(1, 'rgba(7, 9, 13, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, size, size);

  // Precision concentric turntable rings
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 290, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = glowHex;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 265, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Subtle degree tick marks on turntable perimeter
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2;
    const inner = i % 6 === 0 ? 276 : 284;
    const outer = 290;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(0.55, 1.0);
  const grad = ctx.createRadialGradient(0, 0, 30, 0, 0, 220);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
