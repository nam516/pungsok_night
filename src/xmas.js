// 연말 파티 장식. 트리와 선물, 색전구, 금색 가랜드, 현수막, 삼각 깃발, 풍선, 바닥 색종이, 눈
// 가게(world.js) 위에 덧붙이기만 한다. 트리는 지나가지 못하게 W.obstacles 에 넣는다
import * as THREE from 'three';
import { Particles } from './particles.js';
import { mergeStatic } from './merge.js';
import { ROOM } from './world.js';

const HX = ROOM.w / 2;
const HZ = ROOM.d / 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const col = new THREE.Color();
const one = new THREE.Vector3(1, 1, 1);

// 전구 색. 빨강, 초록, 금색, 파랑, 흰색
const BULB_COLS = [0xff3040, 0x30e060, 0xffc040, 0x4080ff, 0xfff4e0];
export const TREE = { x: 7.2, z: -5.3 };

// 현수막 글씨
function bannerTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#9e1020';
  g.fillRect(0, 0, 1024, 160);
  // 위아래 금색 띠
  g.fillStyle = '#e8b84a';
  g.fillRect(0, 8, 1024, 6);
  g.fillRect(0, 146, 1024, 6);
  g.fillStyle = '#fff3d6';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 62px "Gowun Dodum", sans-serif';
  g.fillText('Merry Christmas & Happy New Year 2027', 512, 82);
  // 양끝 별
  g.fillStyle = '#ffd86a';
  for (const x of [34, 990]) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 11 : 26;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      g.lineTo(x + Math.cos(a) * r, 80 + Math.sin(a) * r);
    }
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// 별 모양 판
function starGeometry(r, depth) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
  g.center();
  return g;
}

export function buildXmas(scene, W) {
  const updates = [];

  // ---------- 트리 ----------
  {
    const { x: tx, z: tz } = TREE;
    const g = new THREE.Group();
    const potM = std(0xa01828, { roughness: 0.5 });
    const goldM = std(0xd9a93a, { metalness: 0.7, roughness: 0.3 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.45, 20), potM);
    pot.position.set(tx, 0.225, tz);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 6, 28), goldM);
    band.rotation.x = Math.PI / 2;
    band.position.set(tx, 0.38, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.35, 10), std(0x5a3a22));
    trunk.position.set(tx, 0.55, tz);
    g.add(pot, band, trunk);
    // 원뿔 여러 겹. 아래가 넓다
    const leafM = std(0x1d5a2c, { roughness: 0.85, flatShading: true });
    const tiers = [
      [1.05, 0.95, 0.62],
      [0.88, 0.85, 1.05],
      [0.7, 0.78, 1.45],
      [0.52, 0.7, 1.82],
      [0.34, 0.6, 2.15],
    ];
    for (const [r, h, y] of tiers) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), leafM);
      c.position.set(tx, y + h / 2, tz);
      c.rotation.y = rnd(0, 1);
      g.add(c);
    }
    scene.add(mergeStatic(g));

    // 꼭대기 별. 천천히 돈다
    const star = new THREE.Mesh(starGeometry(0.22, 0.06), new THREE.MeshStandardMaterial({ color: 0xffd060, emissive: 0xffb020, emissiveIntensity: 1.2, metalness: 0.5, roughness: 0.3 }));
    star.position.set(tx, 2.98, tz);
    scene.add(star);
    updates.push((dt, t) => {
      star.rotation.y = t * 0.8;
      star.material.emissiveIntensity = 1.0 + 0.4 * Math.sin(t * 3);
    });

    // 겉면 위의 점. 겹(tier) 안에서 높이 k(0 아래 ~ 1 위), 각도 a
    const onTree = (k, a, out = 0.02) => {
      const ti = Math.min(tiers.length - 1, Math.floor(k * tiers.length));
      const [r, h, y] = tiers[ti];
      const kk = k * tiers.length - ti;
      const hh = 0.08 + kk * 0.75 * h;
      const rr = r * (1 - hh / h) + out;
      return new THREE.Vector3(tx + Math.cos(a) * rr, y + hh, tz + Math.sin(a) * rr);
    };

    // 장식 공. 빨강, 금, 은, 파랑
    const BALL_COLS = [0xd81830, 0xe8b030, 0xd8dce8, 0x2850c8];
    const NB = 46;
    const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshStandardMaterial({ metalness: 0.6, roughness: 0.25 }), NB);
    for (let i = 0; i < NB; i++) {
      const p = onTree(rnd(0.02, 0.95), rnd(0, Math.PI * 2), 0.03);
      m4.compose(p, q.identity(), one);
      balls.setMatrixAt(i, m4);
      balls.setColorAt(i, col.set(BALL_COLS[i % BALL_COLS.length]));
    }
    balls.castShadow = true;
    scene.add(balls);

    // 나선으로 감은 꼬마전구. 하나씩 깜빡인다
    const NL = 90;
    const lights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), NL);
    const ph = [];
    for (let i = 0; i < NL; i++) {
      const k = i / NL;
      const p = onTree(k * 0.97, k * Math.PI * 2 * 6, 0.035);
      m4.compose(p, q.identity(), one);
      lights.setMatrixAt(i, m4);
      lights.setColorAt(i, col.set(BULB_COLS[i % BULB_COLS.length]).multiplyScalar(2));
      ph.push(Math.random() * 10);
    }
    scene.add(lights);
    updates.push((dt, t) => {
      for (let i = 0; i < NL; i += 2) {
        const on = 0.6 + 0.5 * Math.max(0, Math.sin(t * 2.2 + ph[i]));
        lights.setColorAt(i, col.set(BULB_COLS[i % BULB_COLS.length]).multiplyScalar(on * 2.2));
      }
      lights.instanceColor.needsUpdate = true;
    });

    // 트리 불빛
    const glow = new THREE.PointLight(0xffb070, 2.2, 5.5, 1.6);
    glow.position.set(tx - 0.6, 1.6, tz + 0.9);
    scene.add(glow);

    // 선물 상자. 리본 십자와 매듭
    const gifts = new THREE.Group();
    const GIFT = [
      [-0.85, 0.55, 0.36, 0.3, 0.36, 0xc8102e, 0xf0d060],
      [-0.35, 0.95, 0.3, 0.24, 0.3, 0x2a7a3a, 0xf4f1ea],
      [0.3, 1.0, 0.42, 0.34, 0.34, 0x2850c8, 0xf0d060],
      [0.85, 0.6, 0.3, 0.26, 0.3, 0xf4f1ea, 0xc8102e],
      [0.95, 0.05, 0.28, 0.22, 0.28, 0xd9a93a, 0xc8102e],
      [-1.0, -0.1, 0.26, 0.3, 0.26, 0x8a3ae0, 0xf4f1ea],
      [0.05, 1.2, 0.24, 0.18, 0.24, 0xe05a8a, 0xf4f1ea],
    ];
    for (const [dx, dz, w, h, d, c, rc] of GIFT) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(c, { roughness: 0.55 }));
      box.position.set(tx + dx, h / 2, tz + dz);
      box.rotation.y = rnd(-0.4, 0.4);
      const rm = std(rc, { roughness: 0.4 });
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, h + 0.01, 0.05), rm);
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, h + 0.01, d + 0.01), rm);
      const knot = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.018, 6, 12), rm);
      knot.position.y = h / 2 + 0.03;
      const knot2 = knot.clone();
      knot2.rotation.y = Math.PI / 2;
      box.add(r1, r2, knot, knot2);
      gifts.add(box);
    }
    scene.add(mergeStatic(gifts));
    W.obstacles.push({ x0: tx - 1.25, x1: tx + 1.25, z0: tz - 1.1, z1: tz + 1.45 });
  }

  // ---------- 색전구 ----------
  // 천장 전구 줄을 빨강·초록·금·파랑·흰색으로 바꾼다
  if (W.strands) {
    const s = W.strands;
    s.cols = [];
    for (let i = 0; i < s.n; i++) {
      s.cols.push(BULB_COLS[(i * 7) % BULB_COLS.length]);
      s.mesh.setColorAt(i, col.set(s.cols[i]).multiplyScalar(2.2));
    }
    s.mesh.instanceColor.needsUpdate = true;
  }

  // ---------- 바 앞 금색 가랜드 ----------
  {
    const g = new THREE.Group();
    const tinselM = new THREE.MeshStandardMaterial({ color: 0xe8b84a, metalness: 0.8, roughness: 0.25, emissive: 0x5a3a08 });
    const bowM = std(0xc8102e, { roughness: 0.5 });
    const z = -5.33;
    const xs = [-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6];
    for (let i = 0; i < xs.length - 1; i++) {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        pts.push(new THREE.Vector3(xs[i] + (xs[i + 1] - xs[i]) * t, 1.0 - Math.sin(t * Math.PI) * 0.2, z));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.035, 6), tinselM));
    }
    // 이음매마다 빨간 리본
    for (const x of xs) {
      for (const sx of [-1, 1]) {
        const loop = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), bowM);
        loop.scale.set(1.4, 0.8, 0.5);
        loop.position.set(x + sx * 0.06, 1.0, z + 0.02);
        g.add(loop);
      }
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.01), bowM);
      tail.position.set(x, 0.92, z + 0.02);
      g.add(tail);
    }
    scene.add(mergeStatic(g));
  }

  // ---------- 현수막 ----------
  // 간판 바로 아래 윗칸 술병 앞에 건다(위에서 내려다보는 카메라에 간판과 겹치지 않게)
  {
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.56), new THREE.MeshBasicMaterial({ map: bannerTexture() }));
    banner.position.set(0, 2.08, -HZ + 0.4);
    scene.add(banner);
    W.redrawBanner = () => {
      banner.material.map.dispose();
      banner.material.map = bannerTexture();
    };
  }

  // ---------- 삼각 깃발 ----------
  // 가게를 가로질러 늘어진 줄에 빨강·초록·금·흰 깃발
  {
    const FLAG_COLS = [0xc8102e, 0x2a8a3a, 0xe8b84a, 0xf4f1ea];
    const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.13, 0, 0), new THREE.Vector3(0.13, 0, 0), new THREE.Vector3(0, -0.3, 0)]);
    tri.computeVertexNormals();
    const lines = [
      [new THREE.Vector3(-HX, 3.75, -1.2), new THREE.Vector3(HX, 3.75, -0.6), 0.45],
      [new THREE.Vector3(-HX, 3.75, 3.6), new THREE.Vector3(HX, 3.75, 4.2), 0.45],
    ];
    const flags = [];
    for (const [a, b, sag] of lines) {
      const n = Math.round(a.distanceTo(b) / 0.42);
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const p = a.clone().lerp(b, t);
        p.y -= Math.sin(t * Math.PI) * sag;
        pts.push(p);
        if (i > 0 && i < n) flags.push({ p, yaw: Math.atan2(b.z - a.z, b.x - a.x) });
      }
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x2a1f16 })));
    }
    const fm = new THREE.InstancedMesh(tri, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), flags.length);
    const ph = flags.map(() => Math.random() * 10);
    const place = (t) => {
      flags.forEach((f, i) => {
        // 바람에 살랑살랑
        e.set(Math.sin(t * 1.6 + ph[i]) * 0.18, -f.yaw, 0, 'YXZ');
        m4.compose(f.p, q.setFromEuler(e), one);
        fm.setMatrixAt(i, m4);
      });
      fm.instanceMatrix.needsUpdate = true;
    };
    flags.forEach((f, i) => fm.setColorAt(i, col.set(FLAG_COLS[i % FLAG_COLS.length])));
    place(0);
    scene.add(fm);
    let acc = 0;
    updates.push((dt, t) => {
      acc += dt;
      if (acc < 0.05) return;
      acc = 0;
      place(t);
    });
  }

  // ---------- 풍선 ----------
  // 벽 쪽과 입구 화단 위에 묶음으로. 천천히 흔들린다
  {
    const BAL_COLS = [0xd9a93a, 0xc8102e, 0xd8dce8, 0xd9a93a, 0x2a8a3a];
    const balGeo = new THREE.SphereGeometry(0.17, 16, 12);
    const balMats = BAL_COLS.map((c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.55, roughness: 0.2 }));
    const knotGeo = new THREE.ConeGeometry(0.03, 0.05, 8);
    const spots = [
      [-9.35, -2.8],
      [9.35, -2.6],
      [-9.35, 3.8],
      [9.35, 3.8],
      [-1.55, 6.55],
      [1.55, 6.55],
    ];
    const strM = new THREE.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.6 });
    for (const [bx, bz] of spots) {
      const g = new THREE.Group();
      g.position.set(bx, bz > 6 ? 0.6 : 0.05, bz);
      const n = 5;
      const tops = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd(-0.3, 0.3);
        const r = i === 0 ? 0 : rnd(0.16, 0.24);
        const y = (bz > 6 ? 1.4 : 1.9) + (i === 0 ? 0.3 : rnd(-0.05, 0.2));
        const b = new THREE.Mesh(balGeo, balMats[(i + Math.round(bx)) % balMats.length]);
        b.scale.set(1, 1.18, 1);
        b.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        b.castShadow = true;
        const k = new THREE.Mesh(knotGeo, b.material);
        k.position.y = -0.21;
        k.rotation.x = Math.PI;
        b.add(k);
        g.add(b);
        tops.push(new THREE.Vector3(b.position.x, y - 0.22, b.position.z));
      }
      // 끈은 바닥 추 하나로 모인다
      const pts = [];
      for (const t of tops) pts.push(new THREE.Vector3(0, 0, 0), t);
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), strM));
      const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 12), std(0xd9a93a, { metalness: 0.6, roughness: 0.3 }));
      weight.position.y = 0.04;
      g.add(weight);
      scene.add(g);
      // 벽 쪽 묶음은 추에 걸려 넘어지지 않게
      if (bz < 6) W.obstacles.push({ x0: bx - 0.25, x1: bx + 0.25, z0: bz - 0.25, z1: bz + 0.25 });
      const ph = Math.random() * 10;
      updates.push((dt, t) => {
        g.rotation.z = Math.sin(t * 0.7 + ph) * 0.035;
        g.rotation.x = Math.sin(t * 0.55 + ph * 2) * 0.03;
      });
    }
  }

  // ---------- 바닥 색종이 ----------
  {
    const N = 420;
    const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.03), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.3 }), N);
    const CONF_COLS = [0xe8b84a, 0xc8102e, 0x2a8a3a, 0xf4f1ea, 0x4080ff, 0xff5aa0];
    for (let i = 0; i < N; i++) {
      e.set(-Math.PI / 2, 0, rnd(0, Math.PI * 2), 'XYZ');
      m4.compose(new THREE.Vector3(rnd(-HX + 0.4, HX - 0.4), 0.004, rnd(-HZ + 1.6, HZ - 1)), q.setFromEuler(e), one);
      conf.setMatrixAt(i, m4);
      conf.setColorAt(i, col.set(CONF_COLS[i % CONF_COLS.length]));
    }
    scene.add(conf);
  }

  // ---------- 눈 ----------
  // 천장 아래에서 살살 내려와 바닥에서 사라지고 다시 위에서 내린다
  {
    const N = 260;
    const snow = new Particles(N, { additive: true });
    scene.add(snow.points);
    const fl = [];
    for (let i = 0; i < N; i++) {
      fl.push({ x: rnd(-HX + 0.3, HX - 0.3), y: rnd(0, 4.3), z: rnd(-HZ + 0.3, HZ + 0.5), v: rnd(0.25, 0.5), ph: Math.random() * 10 });
      snow.set(i, fl[i].x, fl[i].y, fl[i].z, rnd(5, 8), 1, 1, 1, 0.75);
    }
    // 화면 크기가 바뀌면 다른 입자처럼 크기를 맞춘다
    const prevScale = W.setPixelScale;
    W.setPixelScale = (v) => {
      prevScale(v);
      snow.setScale(v);
    };
    updates.push((dt, t) => {
      for (let i = 0; i < N; i++) {
        const f = fl[i];
        f.y -= f.v * dt;
        if (f.y < 0.02) {
          f.y = 4.3;
          f.x = rnd(-HX + 0.3, HX - 0.3);
          f.z = rnd(-HZ + 0.3, HZ + 0.5);
        }
        snow.setPos(i, f.x + Math.sin(t * 0.9 + f.ph) * 0.25, f.y, f.z + Math.cos(t * 0.7 + f.ph) * 0.2);
        // 바닥에 닿기 전에 옅어진다
        snow.setAlpha(i, Math.min(0.8, f.y * 1.5));
      }
      snow.flush();
    });
  }

  return {
    update(dt, t) {
      for (const u of updates) u(dt, t);
    },
  };
}
