// 숲 콘셉트 주점 실내. 바닥, 잎 벽, 바, 테이블, 조명, 반딧불
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Particles } from './particles.js';
import { mergeStatic } from './merge.js';

export const ROOM = { w: 20, d: 14, h: 4.6 };
const HX = ROOM.w / 2;
const HZ = ROOM.d / 2;
export const TABLE_H = 0.58;
const SEAT_H = 0.35;

const rnd = (a, b) => a + Math.random() * (b - a);

function std(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
}

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.anisotropy = 8;
  return t;
}

// 원목 바닥
function floorTexture() {
  return canvasTex(1024, 1024, (g, w, h) => {
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -Math.random() * 300;
      while (x < w) {
        const len = rnd(220, 420);
        const l = rnd(22, 27);
        g.fillStyle = `hsl(${rnd(28, 32)}, ${rnd(26, 32)}%, ${l}%)`;
        g.fillRect(x, r * rh, len, rh);
        // 나뭇결
        g.strokeStyle = `rgba(30,15,5,${rnd(0.08, 0.18)})`;
        g.lineWidth = 1;
        for (let k = 0; k < 7; k++) {
          const y = r * rh + rnd(4, rh - 4);
          g.beginPath();
          g.moveTo(x, y);
          g.bezierCurveTo(x + len * 0.3, y + rnd(-5, 5), x + len * 0.7, y + rnd(-5, 5), x + len, y);
          g.stroke();
        }
        g.fillStyle = 'rgba(10,5,2,0.55)';
        g.fillRect(x, r * rh, 2, rh);
        x += len;
      }
      g.fillStyle = 'rgba(10,5,2,0.6)';
      g.fillRect(0, r * rh, w, 2);
    }
  }, [7, 5]);
}

// 잎 한 장. 흰색으로 그리고 인스턴스 색으로 물들인다
function leafTexture() {
  return canvasTex(128, 128, (g) => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(64, 6);
    g.bezierCurveTo(118, 40, 108, 100, 64, 122);
    g.bezierCurveTo(20, 100, 10, 40, 64, 6);
    g.fill();
    g.strokeStyle = 'rgba(120,140,110,0.9)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(64, 14);
    g.lineTo(64, 118);
    g.stroke();
    g.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const y = 34 + i * 16;
      g.beginPath();
      g.moveTo(64, y + 8);
      g.lineTo(40, y - 4);
      g.moveTo(64, y + 8);
      g.lineTo(88, y - 4);
      g.stroke();
    }
  });
}

// 간판 글자
function signTexture() {
  return canvasTex(1024, 320, (g, w, h) => {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '150px "Nanum Pen Script", "Gaegu", cursive';
    g.shadowColor = '#ff9d5c';
    g.shadowBlur = 30;
    g.fillStyle = '#ffe1b8';
    g.fillText('풍속의 밤', w / 2 + 40, h / 2 - 20);
    g.shadowBlur = 0;
    // 초승달
    g.fillStyle = '#ffe1b8';
    g.beginPath();
    g.arc(190, 120, 52, 0, Math.PI * 2);
    g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(214, 104, 48, 0, Math.PI * 2);
    g.fill();
    g.globalCompositeOperation = 'source-over';
    g.font = '600 34px "Gowun Dodum", sans-serif';
    g.fillStyle = '#ffd3a1';
    g.fillText('P U N G S O K   N I G H T', w / 2 + 40, h - 52);
  });
}

// 글자 표지판. 어두운 나무판에 밝은 글씨
function boardTexture(text, w = 256, h = 96, size = 40) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = '#2a1c12';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c49a62';
    g.lineWidth = 4;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#ffe1b8';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${size}px "Gowun Dodum", sans-serif`;
    g.fillText(text, w / 2, h / 2 + 2);
  });
}

// 테니스 네트 무늬
function netTexture() {
  return canvasTex(256, 32, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(240,240,240,0.85)';
    g.lineWidth = 1.5;
    for (let x = 0; x <= w; x += 6) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
    for (let y = 0; y <= h; y += 6) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
  }, [6, 1]);
}

// 화장실 문 위 표지판
function wcSignTexture() {
  return canvasTex(256, 96, (g, w, h) => {
    g.fillStyle = '#2a1c12';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c49a62';
    g.lineWidth = 4;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#ffe1b8';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 40px "Gowun Dodum", sans-serif';
    g.fillText('화장실 WC', w / 2, h / 2 + 2);
  });
}

function blobTexture() {
  return canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
}

export function buildWorld(scene) {
  const W = { tables: [], seats: [], obstacles: [], pickables: [], pots: [], bulbs: [], lights: [] };

  scene.background = new THREE.Color(0x070b08);
  scene.fog = new THREE.FogExp2(0x0a0f0b, 0.028);

  scene.add(new THREE.HemisphereLight(0xffd7a8, 0x1a2a1c, 0.55));
  const moon = new THREE.DirectionalLight(0x9fb8ff, 0.25);
  moon.position.set(-6, 10, 8);
  scene.add(moon);

  // 바닥
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.d), std(0xffffff, { map: floorTexture(), roughness: 0.75 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.userData.floor = true;
  scene.add(floor);
  W.floor = floor;

  // 입구 밖 돌바닥과 디딤돌
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w + 10, 8), std(0x1d1b16, { roughness: 1 }));
  outside.rotation.x = -Math.PI / 2;
  outside.position.set(0, -0.002, HZ + 4);
  scene.add(outside);
  const stoneM = std(0x8a8274, { roughness: 0.95 });
  for (let i = 0; i < 5; i++) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(rnd(0.32, 0.4), rnd(0.34, 0.42), 0.04, 9), stoneM);
    st.position.set(rnd(-0.25, 0.25), 0.02, HZ + 0.5 + i * 0.85);
    st.rotation.y = Math.random() * 3;
    scene.add(st);
  }

  // 벽. 아래는 나무 판, 위는 잎으로 덮는다
  const wallM = std(0x16251a);
  const woodDark = std(0x3a2416, { roughness: 0.7 });
  const walls = [
    { w: ROOM.w, pos: [0, ROOM.h / 2, -HZ], ry: 0 },
    { w: ROOM.d, pos: [-HX, ROOM.h / 2, 0], ry: Math.PI / 2 },
    { w: ROOM.d, pos: [HX, ROOM.h / 2, 0], ry: -Math.PI / 2 },
  ];
  for (const w of walls) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w.w, ROOM.h), wallM);
    m.position.set(...w.pos);
    m.rotation.y = w.ry;
    scene.add(m);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(w.w, 1.1, 0.06), woodDark);
    panel.position.set(w.pos[0], 0.55, w.pos[2]);
    panel.rotation.y = w.ry;
    panel.translateZ(0.03);
    scene.add(panel);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w.w, 0.06, 0.12), std(0x5a3a22));
    rail.position.set(w.pos[0], 1.12, w.pos[2]);
    rail.rotation.y = w.ry;
    rail.translateZ(0.06);
    scene.add(rail);
  }

  // 잎 벽과 늘어진 덩굴
  const leafTex = leafTexture();
  const leafGeo = new THREE.PlaneGeometry(0.34, 0.42);
  const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.65 });
  const leaves = [];
  const addLeaf = (x, y, z, nx, nz, s = 1) => leaves.push({ x, y, z, nx, nz, s });

  // 바 뒤 선반과 간판 자리는 비운다
  const inShelf = (x, y) => Math.abs(x) < 3.7 && y > 1.15 && y < 2.4;
  const inSign = (x, y) => Math.abs(x) < 2.3 && y > 2.35 && y < 3.7;
  for (let i = 0; i < 2600; i++) {
    const y = 1.1 + Math.pow(Math.random(), 0.8) * (ROOM.h - 1.0);
    const x = rnd(-HX, HX);
    if (inShelf(x, y) || inSign(x, y)) continue;
    addLeaf(x, y, -HZ + rnd(0.04, 0.22), 0, 1);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 1500; i++) {
      const y = 1.1 + Math.pow(Math.random(), 0.8) * (ROOM.h - 1.0);
      addLeaf(side * (HX - rnd(0.04, 0.22)), y, rnd(-HZ, HZ), -side, 0);
    }
  }
  // 벽 위에서 늘어진 덩굴
  const vine = (x0, z0, nx, nz) => {
    const len = rnd(0.6, 2.4);
    for (let y = ROOM.h; y > ROOM.h - len; y -= rnd(0.1, 0.16)) {
      addLeaf(x0 + rnd(-0.08, 0.08) + nx * 0.25, y, z0 + rnd(-0.08, 0.08) + nz * 0.25, nx, nz, 0.75);
    }
  };
  for (let i = 0; i < 46; i++) {
    const x = rnd(-HX + 0.3, HX - 0.3);
    if (Math.abs(x) < 2.6) continue;
    vine(x, -HZ, 0, 1);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 26; i++) vine(side * HX, rnd(-HZ, HZ), -side, 0);

  // 앞쪽 낮은 화단. 가운데는 입구로 비운다
  const boxM = std(0x4a2e1c, { roughness: 0.8 });
  for (const side of [-1, 1]) {
    const len = HX - 1.3;
    const cx = side * (1.3 + len / 2);
    const box = new THREE.Mesh(new THREE.BoxGeometry(len, 0.55, 0.5), boxM);
    box.position.set(cx, 0.275, HZ - 0.25);
    scene.add(box);
    for (let i = 0; i < 520; i++) {
      const x = cx + rnd(-len / 2, len / 2);
      addLeaf(x, 0.55 + Math.pow(Math.random(), 1.5) * 0.7, HZ - 0.25 + rnd(-0.3, 0.3), rnd(-1, 1), rnd(-1, 1), 1.1);
    }
  }
  W.obstacles.push({ x0: -HX, x1: -1.3 + 0.25, z0: HZ - 0.8, z1: HZ + 1 }, { x0: 1.3 - 0.25, x1: HX, z0: HZ - 0.8, z1: HZ + 1 });

  const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, leaves.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const col = new THREE.Color();
  leaves.forEach((l, i) => {
    const yaw = Math.atan2(l.nx, l.nz);
    e.set(rnd(-0.6, 0.6), yaw + rnd(-0.5, 0.5), rnd(-Math.PI, Math.PI), 'YXZ');
    q.setFromEuler(e);
    const s = l.s * rnd(0.7, 1.3);
    m4.compose(new THREE.Vector3(l.x, l.y, l.z), q, new THREE.Vector3(s, s, s));
    leafMesh.setMatrixAt(i, m4);
    col.setHSL(rnd(0.24, 0.36), rnd(0.35, 0.6), rnd(0.16, 0.34));
    leafMesh.setColorAt(i, col);
  });
  scene.add(leafMesh);

  // 잎 사이 작은 꽃
  const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe8d0, emissiveIntensity: 0.25 }), 260);
  for (let i = 0; i < 260; i++) {
    const l = leaves[(Math.random() * leaves.length) | 0];
    m4.makeTranslation(l.x + l.nx * 0.08, l.y, l.z + l.nz * 0.08);
    flowers.setMatrixAt(i, m4);
    col.setHSL(rnd(0.0, 0.12), rnd(0.3, 0.7), rnd(0.75, 0.9));
    flowers.setColorAt(i, col);
  }
  scene.add(flowers);

  // 바 카운터
  const wood = std(0x7a4f2e, { roughness: 0.55 });
  const woodLight = std(0xa8763f, { roughness: 0.45 });
  const counter = new THREE.Mesh(new RoundedBoxGeometry(7.2, 1.05, 0.75, 3, 0.06), wood);
  counter.position.set(0, 0.525, -5.75);
  counter.castShadow = counter.receiveShadow = true;
  scene.add(counter);
  const counterTop = new THREE.Mesh(new RoundedBoxGeometry(7.5, 0.08, 0.95, 3, 0.03), woodLight);
  counterTop.position.set(0, 1.09, -5.75);
  scene.add(counterTop);
  // 카운터 앞 이끼 띠
  const moss = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 0.05), std(0x3f6b34, { roughness: 1 }));
  moss.position.set(0, 0.88, -5.36);
  scene.add(moss);
  W.obstacles.push({ x0: -3.75 - 0.3, x1: 3.75 + 0.3, z0: -HZ, z1: -5.75 + 0.48 + 0.3 });

  // 선반과 술병
  const ledM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb766).multiplyScalar(3) });
  const bottleGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.26, 10);
  const neckGeo = new THREE.CylinderGeometry(0.022, 0.03, 0.1, 8);
  const bottleCols = [0x2f8a4a, 0x2f8a4a, 0x2f8a4a, 0x7a4a1c, 0xd8e8e0];
  const bottleCount = 54;
  const bottles = new THREE.InstancedMesh(bottleGeo, new THREE.MeshStandardMaterial({ roughness: 0.35, transparent: true, opacity: 0.85 }), bottleCount);
  const necks = new THREE.InstancedMesh(neckGeo, new THREE.MeshStandardMaterial({ roughness: 0.35, transparent: true, opacity: 0.85 }), bottleCount);
  let bi = 0;
  for (const y of [1.3, 1.95]) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.05, 0.35), woodLight);
    board.position.set(0, y, -HZ + 0.18);
    scene.add(board);
    const led = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.015, 0.02), ledM);
    led.position.set(0, y - 0.035, -HZ + 0.33);
    scene.add(led);
    for (let k = 0; k < 27; k++) {
      const x = -3.2 + k * 0.245 + rnd(-0.02, 0.02);
      col.set(bottleCols[(Math.random() * bottleCols.length) | 0]);
      m4.makeTranslation(x, y + 0.155, -HZ + 0.18);
      bottles.setMatrixAt(bi, m4);
      bottles.setColorAt(bi, col);
      m4.makeTranslation(x, y + 0.335, -HZ + 0.18);
      necks.setMatrixAt(bi, m4);
      necks.setColorAt(bi, col);
      bi++;
    }
  }
  scene.add(bottles, necks);
  const barLight = new THREE.PointLight(0xffa860, 4, 7, 1.6);
  barLight.position.set(0, 2.2, -5.6);
  scene.add(barLight);

  // 간판
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 1.25),
    new THREE.MeshBasicMaterial({ map: signTexture(), transparent: true, color: new THREE.Color(1, 1, 1).multiplyScalar(1.35), depthWrite: false })
  );
  sign.position.set(0, 3.0, -HZ + 0.06);
  scene.add(sign);
  W.sign = sign;
  W.redrawSign = () => {
    sign.material.map.dispose();
    sign.material.map = signTexture();
  };

  // 테이블
  const blob = blobTexture();
  const blobMat = new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false });
  W.blobMat = blobMat;
  const tableTop = new RoundedBoxGeometry(2.0, 0.08, 1.1, 3, 0.03);
  const legGeo = new THREE.CylinderGeometry(0.04, 0.04, TABLE_H - 0.04, 8);
  const stoolTop = new THREE.CylinderGeometry(0.19, 0.19, 0.06, 20);
  const stoolLeg = new THREE.CylinderGeometry(0.05, 0.08, SEAT_H - 0.06, 10);
  const cushion = std(0x3d5a3a, { roughness: 0.95 });
  const seatPickGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.8, 10);
  const shadeGeo = new THREE.ConeGeometry(0.26, 0.24, 20, 1, true);
  const shadeM = new THREE.MeshLambertMaterial({ color: 0xc49a62, side: THREE.DoubleSide, emissive: 0x7a4a1a, emissiveIntensity: 0.4 });
  const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc27a).multiplyScalar(4) });
  const cordM = new THREE.MeshBasicMaterial({ color: 0x1a1410 });
  // 어묵탕 통 재료
  const troughM = std(0xb8b8b8, { metalness: 0.6, roughness: 0.4 });
  const brothM = std(0xa8642a, { roughness: 0.4, emissive: 0x2a1000 });
  const fishM = std(0xe8b06a, { roughness: 0.8 });
  const fishDarkM = std(0xc98a46, { roughness: 0.85 });
  const stickM = std(0xd9c49a, { roughness: 0.9 });
  const radishM = std(0xf1e2c0, { roughness: 0.7 });
  const skewerGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.34, 5);
  const fishBallGeo = new THREE.SphereGeometry(0.035, 10, 8);
  const fishTubeGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.12, 10);
  const fishFlatGeo = new THREE.BoxGeometry(0.09, 0.12, 0.025);
  const radishGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14);

  const layout = [
    [-6, -1.6], [0, -1.6], [6, -1.6],
    [-6, 3.4], [0, 3.4], [6, 3.4],
  ];
  layout.forEach(([tx, tz], ti) => {
    const T = { id: ti, x: tx, z: tz, dishes: [], seats: [] };
    const tg = new THREE.Group();
    const top = new THREE.Mesh(tableTop, woodLight);
    top.position.set(tx, TABLE_H - 0.04, tz);
    top.castShadow = top.receiveShadow = true;
    tg.add(top);
    for (const [lx, lz] of [[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]]) {
      const leg = new THREE.Mesh(legGeo, wood);
      leg.position.set(tx + lx, (TABLE_H - 0.04) / 2, tz + lz);
      tg.add(leg);
    }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.1), blobMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(tx, 0.005, tz);
    tg.add(sh);

    // 의자 4개. 앞뒤로 둘씩, 테이블을 본다
    for (const side of [-1, 1]) {
      for (const ox of [-0.5, 0.5]) {
        const sx = tx + ox;
        const sz = tz + side * 0.86;
        const st = new THREE.Group();
        const s1 = new THREE.Mesh(stoolTop, cushion);
        s1.position.y = SEAT_H - 0.03;
        const s2 = new THREE.Mesh(stoolLeg, wood);
        s2.position.y = (SEAT_H - 0.06) / 2;
        st.add(s1, s2);
        st.position.set(sx, 0, sz);
        tg.add(st);
        const seat = { x: sx, z: sz, yaw: side < 0 ? 0 : Math.PI, table: T, occupant: null };
        const pick = new THREE.Mesh(seatPickGeo, new THREE.MeshBasicMaterial());
        pick.visible = false;
        pick.position.set(sx, 0.4, sz);
        pick.userData.seat = seat;
        scene.add(pick);
        W.pickables.push(pick);
        T.seats.push(seat);
        W.seats.push(seat);
      }
    }

    W.obstacles.push({ x0: tx - 1.0 - 0.28, x1: tx + 1.0 + 0.28, z0: tz - 0.55 - 0.28, z1: tz + 0.55 + 0.28 });

    // 가운데 박힌 어묵탕 통. 칸막이 세 칸에 꼬치가 비스듬히 꽂혀 있다
    {
      const y = TABLE_H;
      const rims = [[0, -0.16, 1.06, 0.03], [0, 0.16, 1.06, 0.03], [-0.515, 0, 0.03, 0.35], [0.515, 0, 0.03, 0.35], [-0.17, 0, 0.02, 0.3], [0.17, 0, 0.02, 0.3]];
      for (const [rx, rz, w, d] of rims) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), troughM);
        r.position.set(tx + rx, y + 0.015, tz + rz);
        tg.add(r);
      }
      const broth = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.3), brothM);
      broth.rotation.x = -Math.PI / 2;
      broth.position.set(tx, y + 0.025, tz);
      tg.add(broth);
      for (let i = 0; i < 12; i++) {
        const cx = -0.34 + (i % 3) * 0.34 + rnd(-0.07, 0.07);
        const cz = (((i / 3) | 0) - 1.5) * 0.065;
        const lean = (i % 2 ? 1 : -1) * rnd(0.25, 0.45);
        const st = new THREE.Group();
        const stick = new THREE.Mesh(skewerGeo, stickM);
        stick.position.y = 0.17;
        const kind = i % 4;
        const cake = new THREE.Mesh(kind === 0 ? fishBallGeo : kind === 1 ? fishTubeGeo : fishFlatGeo, kind === 2 ? fishDarkM : fishM);
        cake.position.y = 0.05;
        st.add(stick, cake);
        st.position.set(tx + cx, y + 0.01, tz + cz);
        st.rotation.set(lean * 0.5, rnd(0, 6), lean);
        tg.add(st);
      }
      // 무 한 조각씩
      for (const rx of [-0.36, 0.02, 0.38]) {
        const radish = new THREE.Mesh(radishGeo, radishM);
        radish.position.set(tx + rx, y + 0.03, tz + rnd(-0.06, 0.06));
        tg.add(radish);
      }
      const pick = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 0.42), new THREE.MeshBasicMaterial());
      pick.position.set(tx, y + 0.18, tz);
      pick.visible = false;
      pick.userData.eomukTable = T;
      scene.add(pick);
      W.pickables.push(pick);
      T.pot = { x: tx, y: y + 0.08, z: tz, acc: Math.random() * 0.14, boost: 0 };
      W.pots.push(T.pot);
    }

    // 펜던트 조명
    const lamp = new THREE.Group();
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.9, 4), cordM);
    cord.position.y = 0.95 + 0.12;
    const shade = new THREE.Mesh(shadeGeo, shadeM);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), bulbM);
    bulb.position.y = -0.12;
    lamp.add(cord, shade, bulb);
    lamp.position.set(tx, 2.55, tz);
    tg.add(lamp);
    const pl = new THREE.PointLight(0xffa458, 5.5, 6.5, 1.4);
    pl.position.set(tx, 2.25, tz);
    scene.add(pl);
    W.lights.push({ light: pl, base: 5.5, ph: Math.random() * 10 });

    scene.add(mergeStatic(tg));
    W.tables.push(T);
  });

  // 천장을 가로지르는 전구 줄
  const bulbGeo = new THREE.SphereGeometry(0.036, 8, 6);
  const strBulbM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const strands = [];
  for (const z of [-3.9, 1.0]) strands.push([new THREE.Vector3(-HX, 4.3, z), new THREE.Vector3(HX, 4.3, z + rnd(-0.6, 0.6)), 0.6]);
  strands.push([new THREE.Vector3(-HX, 3.7, -HZ + 0.4), new THREE.Vector3(-HX + 0.4, 3.7, HZ), 0.5]);
  strands.push([new THREE.Vector3(HX, 3.7, -HZ + 0.4), new THREE.Vector3(HX - 0.4, 3.7, HZ), 0.5]);
  const strandPts = [];
  for (const [a, b, sag] of strands) {
    const n = Math.round(a.distanceTo(b) / 0.42);
    const line = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = a.clone().lerp(b, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      line.push(p);
      if (i % 1 === 0) strandPts.push(p);
    }
    const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(line), new THREE.LineBasicMaterial({ color: 0x2a1f16 }));
    scene.add(wire);
  }
  const strandMesh = new THREE.InstancedMesh(bulbGeo, strBulbM, strandPts.length);
  strandPts.forEach((p, i) => {
    m4.makeTranslation(p.x, p.y - 0.04, p.z);
    strandMesh.setMatrixAt(i, m4);
    strandMesh.setColorAt(i, col.set(0xffc47a).multiplyScalar(rnd(1.8, 3.0)));
  });
  scene.add(strandMesh);
  W.strands = { mesh: strandMesh, n: strandPts.length, ph: strandPts.map(() => Math.random() * 10) };

  // 화장실. 왼쪽 벽에 붙은 작은 칸이고 문은 가게 쪽(+x)으로 열린다
  // 지붕이 있어서 위에서 내려다보면 안이 보이지 않는다
  {
    const X0 = -HX, X1 = -8.5, Z0 = 0, Z1 = 1.9, H = 2.3, DOOR_W = 0.8, DOOR_H = 1.9;
    const DZ0 = (Z0 + Z1) / 2 - DOOR_W / 2;
    const boothM = std(0x4a3020, { roughness: 0.8 });
    const trimM = std(0x7a4f2e, { roughness: 0.6 });
    const box = (w, h, d, x, y, z, m = boothM) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      mesh.position.set(x, y, z);
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };
    const cx = (X0 + X1) / 2;
    box(X1 - X0, H, 0.08, cx, H / 2, Z0);
    box(X1 - X0, H, 0.08, cx, H / 2, Z1);
    box(0.08, H, DZ0 - Z0, X1, H / 2, (Z0 + DZ0) / 2);
    box(0.08, H, Z1 - DZ0 - DOOR_W, X1, H / 2, (DZ0 + DOOR_W + Z1) / 2);
    box(0.08, H - DOOR_H, DOOR_W, X1, (H + DOOR_H) / 2, DZ0 + DOOR_W / 2);
    box(X1 - X0 + 0.2, 0.1, Z1 - Z0 + 0.2, cx + 0.1, H + 0.05, (Z0 + Z1) / 2, trimM);
    // 안의 변기
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.4, 16), std(0xf4f1ea, { roughness: 0.4 }));
    bowl.position.set(X0 + 0.35, 0.2, (Z0 + Z1) / 2);
    scene.add(bowl);

    // 문. 경첩을 축으로 돈다
    const hinge = new THREE.Group();
    hinge.position.set(X1, 0, DZ0);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.05, DOOR_H, DOOR_W), trimM);
    door.position.set(0, DOOR_H / 2, DOOR_W / 2);
    door.castShadow = true;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), std(0xd9a93a, { metalness: 0.6, roughness: 0.4 }));
    knob.position.set(0.05, 1.0, DOOR_W - 0.12);
    hinge.add(door, knob);
    scene.add(hinge);

    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.28), new THREE.MeshBasicMaterial({ map: wcSignTexture() }));
    sign.position.set(X1 + 0.05, H - 0.2, (Z0 + Z1) / 2);
    sign.rotation.y = Math.PI / 2;
    scene.add(sign);
    // 사용 중 표시등. 비면 초록, 쓰는 중이면 빨강
    const lampMat = new THREE.MeshBasicMaterial({ color: 0x55ff88 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), lampMat);
    lamp.position.set(X1 + 0.06, H - 0.2, (Z0 + Z1) / 2 + 0.48);
    scene.add(lamp);

    W.obstacles.push({ x0: X0, x1: X1 + 0.25, z0: Z0 - 0.25, z1: Z1 + 0.25 });
    W.wc = {
      front: { x: X1 + 0.55, z: (Z0 + Z1) / 2 },
      inside: { x: X0 + 0.75, z: (Z0 + Z1) / 2 },
      top: new THREE.Vector3(cx, H + 0.2, (Z0 + Z1) / 2),
      user: null,
      open: 0,
      openTarget: 0,
      rattle: 0,
      setBusy(b) {
        lampMat.color.set(b ? 0xff4444 : 0x55ff88).multiplyScalar(2);
      },
    };
    W.wc.setBusy(false);
    W.wc.update = (dt, t) => {
      const c = W.wc;
      c.open += (c.openTarget - c.open) * (1 - Math.exp(-dt * 8));
      // 안에서 힘주거나 토하면 문이 덜컹거린다
      const shake = c.rattle > 0 ? Math.sin(t * 40) * 0.03 : 0;
      c.rattle = Math.max(0, c.rattle - dt);
      hinge.rotation.y = c.open * 1.4 + shake;
    };
  }

  // 테니스장. 가게와 멀리 떨어진 곳(안개에 가려 보이지 않는 거리)에 있다
  {
    const C = new THREE.Vector3(0, 0, 80);
    const HWc = 3, HLc = 6;
    const group = new THREE.Group();
    group.position.copy(C);
    scene.add(group);
    const plane = (w, d, color, y = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std(color, { roughness: 0.95 }));
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      m.receiveShadow = true;
      group.add(m);
      return m;
    };
    plane(20, 26, 0x2f5a3c, -0.01);
    plane(HWc * 2 + 1.6, HLc * 2 + 2.4, 0x2f5d8a, 0);
    const lineM = new THREE.MeshBasicMaterial({ color: 0xf2f2f2 });
    const line = (x0, z0, x1, z1) => {
      const w = Math.max(0.06, Math.abs(x1 - x0));
      const d = Math.max(0.06, Math.abs(z1 - z0));
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineM);
      m.rotation.x = -Math.PI / 2;
      m.position.set((x0 + x1) / 2, 0.005, (z0 + z1) / 2);
      group.add(m);
    };
    line(-HWc, -HLc, HWc, -HLc);
    line(-HWc, HLc, HWc, HLc);
    line(-HWc, -HLc, -HWc, HLc);
    line(HWc, -HLc, HWc, HLc);
    line(-HWc, -3.3, HWc, -3.3);
    line(-HWc, 3.3, HWc, 3.3);
    line(0, -3.3, 0, 3.3);
    // 네트
    const postM = std(0x222222, { roughness: 0.5 });
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8), postM);
      post.position.set(sx * (HWc + 0.35), 0.31, 0);
      group.add(post);
    }
    const net = new THREE.Mesh(new THREE.PlaneGeometry(HWc * 2 + 0.7, 0.5), new THREE.MeshBasicMaterial({ map: netTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    net.position.y = 0.3;
    group.add(net);
    const band = new THREE.Mesh(new THREE.BoxGeometry(HWc * 2 + 0.7, 0.06, 0.02), lineM);
    band.position.y = 0.56;
    group.add(band);
    // 철망 울타리
    const fenceM = new THREE.LineBasicMaterial({ color: 0x3a4a3a });
    const pts = [];
    const FX = 6.5, FZ = 10;
    for (let x = -FX; x <= FX; x += 0.8) pts.push(x, 0, -FZ, x, 2.6, -FZ, x, 0, FZ, x, 2.6, FZ);
    for (let z = -FZ; z <= FZ; z += 0.8) pts.push(-FX, 0, z, -FX, 2.6, z, FX, 0, z, FX, 2.6, z);
    for (const y of [0.9, 1.8, 2.6]) pts.push(-FX, y, -FZ, FX, y, -FZ, -FX, y, FZ, FX, y, FZ, -FX, y, -FZ, -FX, y, FZ, FX, y, -FZ, FX, y, FZ);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    group.add(new THREE.LineSegments(fg, fenceM));
    // 조명탑
    const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff2d0).multiplyScalar(3) });
    for (const [x, z] of [[-FX, -FZ * 0.5], [FX, -FZ * 0.5], [-FX, FZ * 0.5], [FX, FZ * 0.5]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6, 8), postM);
      pole.position.set(x, 3, z);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.3), lampM);
      head.position.set(x * 0.95, 6, z);
      group.add(pole, head);
      const pl = new THREE.PointLight(0xfff0d8, 30, 40, 1.2);
      pl.position.set(x * 0.8, 5.5, z);
      group.add(pl);
    }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: boardTexture('풍속 테니스장', 400, 100, 44) }));
    sign.position.set(0, 2.1, -FZ + 0.05);
    group.add(sign);
    W.court = { c: C, hw: HWc, hl: HLc };
  }

  // 구석 화분
  const potM = std(0x8a5a3a, { roughness: 0.9 });
  const bigLeaf = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 });
  const potSpots = [[-9.1, 6.1, 1.4], [9.1, 6.1, 1.4], [-9.2, -5.6, 1.1], [9.2, -5.6, 1.1], [-3, 6.4, 0.8], [3, 6.4, 0.8]];
  const plantLeaves = [];
  for (const [px, pz, s] of potSpots) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * s, 0.24 * s, 0.5 * s, 16), potM);
    pot.position.set(px, 0.25 * s, pz);
    pot.castShadow = true;
    scene.add(pot);
    const n = Math.round(22 * s);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-0.3, 0.3);
      const r = rnd(0.1, 0.45) * s;
      const h = 0.5 * s + rnd(0.2, 1.3) * s;
      plantLeaves.push({ x: px + Math.cos(a) * r, y: h, z: pz + Math.sin(a) * r, a, s: s * rnd(1.6, 2.6) });
    }
    W.obstacles.push({ x0: px - 0.45 * s, x1: px + 0.45 * s, z0: pz - 0.45 * s, z1: pz + 0.45 * s });
  }
  const plantMesh = new THREE.InstancedMesh(leafGeo, bigLeaf, plantLeaves.length);
  plantLeaves.forEach((l, i) => {
    e.set(rnd(-1.2, -0.3), -l.a + Math.PI / 2, rnd(-0.4, 0.4), 'YXZ');
    q.setFromEuler(e);
    m4.compose(new THREE.Vector3(l.x, l.y, l.z), q, new THREE.Vector3(l.s, l.s, l.s));
    plantMesh.setMatrixAt(i, m4);
    plantMesh.setColorAt(i, col.setHSL(rnd(0.27, 0.34), rnd(0.4, 0.6), rnd(0.2, 0.3)));
  });
  plantMesh.castShadow = true;
  scene.add(plantMesh);

  // 반딧불
  const FN = 140;
  const fireflies = new Particles(FN, { additive: true });
  scene.add(fireflies.points);
  const ff = [];
  for (let i = 0; i < FN; i++) {
    ff.push({ x: rnd(-HX + 0.5, HX - 0.5), y: rnd(0.6, 3.6), z: rnd(-HZ + 0.4, HZ - 0.4), ph: Math.random() * 100, sp: rnd(0.15, 0.4) });
    fireflies.set(i, ff[i].x, ff[i].y, ff[i].z, rnd(5, 9), 0.8, 1.0, 0.9, 0.45);
  }

  // 김, 반짝임
  const steam = new Particles(260, { additive: false });
  scene.add(steam.points);
  const sparks = new Particles(320, { additive: true, gravity: -2.2 });
  scene.add(sparks.points);
  W.sparkle = (p) => {
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = rnd(0.6, 1.6);
      sparks.emit(p.x, p.y, p.z, Math.cos(a) * v * 0.6, rnd(1.0, 2.2), Math.sin(a) * v * 0.6, rnd(0.6, 1.0), rnd(5, 10), 1.0, rnd(0.75, 0.95), rnd(0.4, 0.6), 1.0);
    }
  };

  // 알록달록 꽃가루
  const cc = new THREE.Color();
  W.confetti = (p) => {
    for (let i = 0; i < 36; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = rnd(0.5, 1.4);
      cc.setHSL(Math.random(), 0.85, 0.6);
      sparks.emit(p.x, p.y, p.z, Math.cos(a) * v, rnd(1.6, 2.8), Math.sin(a) * v, rnd(1.0, 1.6), rnd(6, 10), cc.r, cc.g, cc.b, 1.0);
    }
  };

  // 화장실 냄새. 초록빛 김이 지붕 위로 피어오른다
  const stinks = [];
  W.stink = (p, dur) => stinks.push({ x: p.x, y: p.y, z: p.z, left: dur, acc: 0 });

  W.update = (dt, t) => {
    W.wc.update(dt, t);
    for (let i = stinks.length - 1; i >= 0; i--) {
      const st = stinks[i];
      st.left -= dt;
      st.acc += dt;
      if (st.acc > 0.12) {
        st.acc = 0;
        steam.emit(st.x + rnd(-0.6, 0.6), st.y, st.z + rnd(-0.8, 0.8), rnd(-0.1, 0.25), rnd(0.2, 0.4), rnd(-0.1, 0.1), rnd(1.8, 2.6), rnd(18, 28), 0.55, 0.78, 0.25, 0.32);
      }
      if (st.left <= 0) stinks.splice(i, 1);
    }
    for (let i = 0; i < FN; i++) {
      const f = ff[i];
      const x = f.x + Math.sin(t * f.sp + f.ph) * 0.8;
      const y = f.y + Math.sin(t * f.sp * 1.7 + f.ph * 2) * 0.35;
      const z = f.z + Math.cos(t * f.sp * 1.3 + f.ph) * 0.8;
      const a = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 1.6 + f.ph * 3)), 3);
      fireflies.setPos(i, x, y, z);
      fireflies.setAlpha(i, a);
    }
    fireflies.flush();

    for (const pot of W.pots) {
      pot.acc += dt;
      // 리필하면 잠깐 김이 확 오른다
      if (pot.boost > 0) pot.boost -= dt;
      if (pot.acc > (pot.boost > 0 ? 0.03 : 0.14)) {
        pot.acc = 0;
        steam.emit(pot.x + rnd(-0.1, 0.1), pot.y, pot.z + rnd(-0.1, 0.1), rnd(-0.05, 0.05), rnd(0.25, 0.45), rnd(-0.05, 0.05), rnd(1.4, 2.2), rnd(10, 17), 1, 1, 1, 0.07);
      }
    }
    steam.update(dt, true);
    sparks.update(dt, false);

    for (const L of W.lights) L.light.intensity = L.base * (0.92 + 0.08 * Math.sin(t * 7 + L.ph) * Math.sin(t * 3.1 + L.ph));
    const s = W.strands;
    for (let i = 0; i < s.n; i += 3) {
      // 연말 장식(xmas.js)이 색을 정해 두면 그 색으로 깜빡인다
      s.mesh.setColorAt(i, col.set(s.cols ? s.cols[i] : 0xffc47a).multiplyScalar(1.8 + 1.0 * (0.5 + 0.5 * Math.sin(t * 1.2 + s.ph[i]))));
    }
    s.mesh.instanceColor.needsUpdate = true;
  };

  W.setPixelScale = (v) => {
    fireflies.setScale(v);
    steam.setScale(v);
    sparks.setScale(v);
  };

  W.bounds = { x0: -HX + 0.5, x1: HX - 0.5, z0: -HZ + 0.6, z1: HZ - 0.4 };
  return W;
}
