import * as THREE from "three";

/**
 * Procedural textures, generated once on a canvas (no downloads).
 * Reference: AM AHA's real Matka Pulao is served in a dark, smoke-fired clay handi
 * resting on a sawn wooden log slab (see public/assets/food/matka-pulao-lid-lift.jpg).
 */
function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function toTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** Smoke-fired clay: charcoal-brown body, ashy grey bloom, warm earthy patches, faint throwing rings. */
export function createClayTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(1024, 1024);
  const grad = g.createLinearGradient(0, 1024, 0, 0);
  grad.addColorStop(0, "#1a1310");
  grad.addColorStop(0.4, "#2e231d");
  grad.addColorStop(0.85, "#3a2b22");
  grad.addColorStop(1, "#2a1f19");
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 1024);

  // large soft patches: ash bloom + terracotta showing through
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 40 + Math.random() * 140;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    const warm = Math.random() > 0.55;
    rg.addColorStop(0, warm ? "rgba(120,62,34,0.28)" : "rgba(150,140,130,0.12)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // grit
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = Math.random() > 0.5 ? "rgba(0,0,0,0.18)" : "rgba(200,170,140,0.07)";
    g.fillRect(Math.random() * 1024, Math.random() * 1024, 1.5, 1.5);
  }
  // throwing rings
  for (let y = 0; y < 1024; y += 4) {
    g.fillStyle = `rgba(${Math.random() > 0.5 ? "0,0,0" : "210,170,140"},${0.015 + Math.random() * 0.03})`;
    g.fillRect(0, y, 1024, 1 + Math.random() * 2);
  }
  return toTexture(c);
}

/** Bark for the slab's side. */
export function createBarkTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(1024, 256);
  g.fillStyle = "#3b2416";
  g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * 1024;
    g.strokeStyle = Math.random() > 0.5 ? "rgba(15,8,4,0.55)" : "rgba(140,90,55,0.35)";
    g.lineWidth = 1 + Math.random() * 4;
    g.beginPath();
    g.moveTo(x, 0);
    let px = x;
    for (let y = 0; y <= 256; y += 16) {
      px += (Math.random() - 0.5) * 8;
      g.lineTo(px, y);
    }
    g.stroke();
  }
  return toTexture(c);
}

/** Sawn top of the slab: growth rings from a warm heartwood centre. */
export function createRingsTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(512, 512);
  const rg = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  rg.addColorStop(0, "#b98455");
  rg.addColorStop(0.85, "#8a5a36");
  rg.addColorStop(0.93, "#5a361f");
  rg.addColorStop(1, "#2c190e");
  g.fillStyle = rg;
  g.fillRect(0, 0, 512, 512);
  for (let r = 6; r < 236; r += 5 + Math.random() * 7) {
    g.strokeStyle = `rgba(70,40,20,${0.15 + Math.random() * 0.25})`;
    g.lineWidth = 1 + Math.random() * 1.5;
    g.beginPath();
    g.ellipse(256 + (Math.random() - 0.5) * 4, 256 + (Math.random() - 0.5) * 4, r, r * 0.97, 0, 0, Math.PI * 2);
    g.stroke();
  }
  // radial checks (drying cracks)
  for (let i = 0; i < 7; i++) {
    const a = Math.random() * Math.PI * 2;
    g.strokeStyle = "rgba(30,15,8,0.6)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * 150, 256 + Math.sin(a) * 150);
    g.lineTo(256 + Math.cos(a) * 250, 256 + Math.sin(a) * 250);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Photographic clay (public/assets/brand/pot-texture.jpg — wheel-thrown terracotta with horizontal rings).
 * Lathe UVs run u = around the pot, v = up the profile, so the photo's rings wrap the pot horizontally.
 * Mirrored wrapping hides the seam where u wraps; the same image doubles as a bump map for grit and ridges.
 */
export function loadPhotoClay(): THREE.Texture {
  const t = new THREE.TextureLoader().load("/assets/brand/pot-texture.jpg");
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.MirroredRepeatWrapping;
  t.wrapT = THREE.MirroredRepeatWrapping;
  t.repeat.set(4, 1.6); // source is the sharp, in-focus crop of the photo (flattened lighting)
  t.anisotropy = 8;
  return t;
}
