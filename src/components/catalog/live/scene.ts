// src/components/catalog/live/scene.ts — a room with a niche as wide and as high as the customer's place,
// and cabinets of the catalogue in it: lit by the sun, turned with a finger, opened with a tap. It
// knows nothing of React: it is told what should stand there and brings the picture to it.
import {
  AgXToneMapping,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MirroredRepeatWrapping,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  RepeatWrapping,
  Scene,
  SpotLight,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
  type Texture,
} from "three";
import oak from "@/assets/live/oak.webp";
import wenge from "@/assets/live/wenge.webp";
import type { Pigment } from "@/data/furnitureTypes";
import { buildCabinet, maps, type Batch, type CabinetParts } from "./model";

const MM = 0.001;
/** The face of the wall is a little behind the doors: they open to the side. */
const BEHIND_DOORS = 24;
const BEHIND_BACK = 12;
const FOV = 27;
/** How far the room turns: to the sides, and up. */
const TURN = 0.72;
const TILT = [-0.02, 0.45] as const;
const REST = { turn: -0.27, tilt: 0.045 };
/** Not quite a right angle: the doors of two neighbours do not meet. */
const DOOR_ANGLE = 1.5;
const DRAWER_WAY = 300;
/** A cabinet that is chosen comes forward, mm. */
const STEP_FORWARD = 46;

/** The colours of a room: lime on the wall, the floor, and paper of its tone on the shelves. */
const ROOMS: Partial<Record<Pigment, { wall: string; floor: string; paper: [string, string, string]; dark: string }>> = {
  rust: { wall: "#b25a40", floor: "#a1503a", paper: ["#c98e74", "#5b2a1c", "#efe4d6"], dark: "#5a3226" },
  olive: { wall: "#8a895d", floor: "#7d7c53", paper: ["#b4b285", "#3e3d24", "#eeebda"], dark: "#45452c" },
  sky: { wall: "#8ab1c4", floor: "#7ea3b6", paper: ["#a9c1cc", "#2c4653", "#eef0ee"], dark: "#3c5866" },
};

export interface LivePiece {
  /** Number of the picture of the model: "42-1". */
  id: string;
  /** The size it is made in, mm. */
  width: number;
  height: number;
}

export interface LivePlace {
  width: number;
  height: number;
  row: LivePiece[];
}

/** A flat piece of the room: its corner, two sides and where it looks. */
type Face = [corner: [number, number, number], a: [number, number, number], b: [number, number, number], out: [number, number, number]];
/** Around the niche five, its back, its two sides and its ceiling. */
const WALL_FACES = 9;

interface Callbacks {
  /** Where the two knobs are, px from the left top corner. */
  onPlace: (wide: [number, number], high: [number, number]) => void;
  /** A tap on a cabinet, or past all of them. */
  onTap: (index: number | null) => void;
}

interface Part {
  mesh: Mesh;
  batch: Batch;
}

interface Cabinet {
  piece: LivePiece;
  parts: CabinetParts;
  group: Group;
  meshes: Part[];
  moving: { group: Group; kind: "door" | "drawer"; hinge: number; front: number; side: number; at: number }[];
  dusk: Mesh[];
  index: number;
  leaving: boolean;
  /** As it is drawn now, mm; `grown` from 0 to 1 when it comes or goes. */
  now: { x: number; width: number; height: number; grown: number; forward: number };
  laid: string;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function canvas(size: number, draw: (g: CanvasRenderingContext2D, size: number) => void) {
  const element = Object.assign(document.createElement("canvas"), { width: size, height: size });
  const context = element.getContext("2d");
  if (context) draw(context, size);
  return new CanvasTexture(element);
}

/** Limewash: slow clouds on a matt wall. */
const clouds = () =>
  canvas(512, (g, size) => {
    g.fillStyle = "#e4e4e4";
    g.fillRect(0, 0, size, size);
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 240; i++) {
      const [x, y, r] = [random() * size, random() * size, 20 + random() * 110];
      const tone = random() > 0.5 ? "255,255,255" : "190,190,190";
      for (const [dx, dy] of [[0, 0], [size, 0], [-size, 0], [0, size], [0, -size]]) {
        const spot = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        spot.addColorStop(0, `rgba(${tone},.075)`);
        spot.addColorStop(1, `rgba(${tone},0)`);
        g.fillStyle = spot;
        g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
      }
    }
  });

/** The light of a window with four panes, its edges are soft. */
const PANES = { left: 0.431, top: 0.272, right: 0.811, bottom: 0.735, bar: 0.0152 };
const windowLight = () =>
  canvas(1024, (g, size) => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, size, size);
    const { left, top, right, bottom, bar } = PANES;
    const [w, h] = [(right - left) / 2, (bottom - top) / 2];
    // Strips of growing light instead of a blur: not every browser can blur on a canvas.
    for (let k = 0; k <= 8; k++) {
      const edge = ((4 - k) * 1.6) / size;
      g.fillStyle = `rgba(255,255,255,${k === 8 ? 1 : 0.16 + k * 0.06})`;
      for (const i of [0, 1])
        for (const j of [0, 1])
          g.fillRect(
            (left + i * w + bar / 2 - edge) * size,
            (top + j * h + bar / 2 - edge) * size,
            (w - bar + 2 * edge) * size,
            (h - bar + 2 * edge) * size
          );
    }
  });

/** Where light does not reach: the depth of a niche, the floor under a cabinet. */
const dusk = () =>
  canvas(256, (g, size) => {
    const sides: [number, number, number, number, number][] = [
      [0, 0, 0, 0.5, 0.95],
      [0, 1, 0, 0.72, 0.5],
      [0, 0, 0.3, 0, 0.7],
      [1, 0, 0.7, 0, 0.7],
    ];
    for (const [x0, y0, x1, y1, dark] of sides) {
      const fade = g.createLinearGradient(x0 * size, y0 * size, x1 * size, y1 * size);
      fade.addColorStop(0, `rgba(0,0,0,${dark})`);
      fade.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = fade;
      g.fillRect(0, 0, size, size);
    }
  });
const contact = () =>
  canvas(256, (g, size) => {
    const fade = g.createLinearGradient(0, 0, 0, size);
    fade.addColorStop(0, "rgba(0,0,0,.72)");
    fade.addColorStop(0.35, "rgba(0,0,0,.3)");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = fade;
    g.fillRect(0, 0, size, size);
  });

export class LiveRoom {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.4, 90);
  private readonly sun = new SpotLight("#ffd6a3", 9.5, 0, 0.21, 0, 0);
  private readonly wall: BufferGeometry;
  private readonly floor: BufferGeometry;
  private readonly shade: Mesh;
  private readonly cabinets: Cabinet[] = [];
  private readonly materials: Record<string, MeshStandardMaterial>;
  private readonly trash: (Texture | Material | BufferGeometry)[] = [];
  private readonly duskMaterial: MeshBasicMaterial;
  private readonly ray = new Raycaster();
  private readonly face = new Plane(new Vector3(0, 0, 1), 0);
  private readonly spot = new Vector3();

  private readonly want = { width: 1, height: 1, depth: 456, turn: REST.turn, tilt: REST.tilt };
  private readonly now = { width: 1, height: 1, depth: 456, turn: 0, tilt: 0.02, far: 0, middle: 0 };
  private row: LivePiece[] = [];
  private body = "wenge";
  private front = "oak";
  private opened = new Set<number>();
  private chosen: number | null = null;
  private size = { w: 1, h: 1 };
  /** The part of the picture the niche is drawn in, px. */
  private frame = { x: 0, y: 0, w: 1, h: 1 };
  private pulling = false;
  private raf = 0;
  private last = 0;
  private slow = 0;
  private ratio = Math.min(2, window.devicePixelRatio || 1);
  private grab: { x: number; y: number; turn: number; tilt: number; far: number } | null = null;
  private begun = false;
  private readonly stop = new AbortController();

  constructor(
    private readonly host: HTMLElement,
    private readonly models: Record<string, CabinetParts>,
    pigment: Pigment,
    private readonly calm: boolean,
    private readonly tell: Callbacks
  ) {
    const room = ROOMS[pigment] ?? ROOMS.rust!;
    this.renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = AgXToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.setPixelRatio(this.ratio);
    host.append(this.renderer.domElement);

    // ---------- the room ----------
    const lime = clouds();
    lime.wrapS = lime.wrapT = RepeatWrapping;
    lime.colorSpace = SRGBColorSpace;
    const plaster = new MeshStandardMaterial({ color: room.wall, map: lime, roughness: 0.92, shadowSide: DoubleSide });
    const ground = new MeshStandardMaterial({ color: room.floor, map: lime, roughness: 0.66 });
    this.wall = this.faces(WALL_FACES, plaster);
    this.floor = this.faces(1, ground);
    this.trash.push(lime, plaster, ground);

    const under = contact();
    const underMaterial = new MeshBasicMaterial({ map: under, color: "#000", transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
    this.shade = new Mesh(new PlaneGeometry(1, 1), underMaterial);
    this.shade.rotation.x = -Math.PI / 2;
    this.scene.add(this.shade);
    const deep = dusk();
    this.duskMaterial = new MeshBasicMaterial({ map: deep, color: "#000", transparent: true, opacity: 0.78, depthWrite: false, toneMapped: false });
    this.trash.push(under, underMaterial, this.shade.geometry, deep, this.duskMaterial);

    // ---------- light ----------
    const panes = windowLight();
    panes.colorSpace = SRGBColorSpace;
    this.trash.push(panes);
    this.sun.map = panes;
    this.sun.castShadow = true;
    const fine = host.clientWidth > 900 ? 4096 : 2048;
    this.sun.shadow.mapSize.set(fine, fine);
    this.sun.shadow.camera.near = 12;
    this.sun.shadow.camera.far = 46;
    this.sun.shadow.bias = -0.00018;
    this.sun.shadow.normalBias = 0.012;
    this.sun.shadow.radius = 3;
    this.scene.add(this.sun, this.sun.target);
    this.scene.add(new HemisphereLight("#f0e6e2", room.dark, 1.35));
    const fill = new DirectionalLight("#d8e6ff", 0.55);
    fill.position.set(-4, 3, 6);
    this.scene.add(fill);
    this.mirror(room.dark);

    // ---------- materials ----------
    const loader = new TextureLoader();
    const wood = (url: string) => {
      const map = loader.load(url, () => this.draw());
      map.colorSpace = SRGBColorSpace;
      map.wrapS = map.wrapT = MirroredRepeatWrapping;
      map.anisotropy = 8;
      this.trash.push(map);
      return new MeshStandardMaterial({ map, roughness: 0.5 });
    };
    const plain = (color: string, roughness: number, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness });
    this.materials = {
      oak: wood(oak),
      wenge: wood(wenge),
      white: plain("#eeefec", 0.42),
      stone: plain("#a8a39d", 0.5),
      anthra: plain("#3b4146", 0.46),
      smoke: plain("#22282b", 0.16),
      mirror: plain("#dfe5e6", 0.04, 1),
      steel: plain("#2a2e32", 0.36, 0.6),
      chrome: plain("#c4c9cc", 0.24, 1),
      foot: plain("#1b1e20", 0.6),
      teal: plain(room.paper[0], 0.75),
      ink: plain(room.paper[1], 0.75),
      paper: plain(room.paper[2], 0.8),
    };
    this.trash.push(...Object.values(this.materials));

    this.listen();
  }

  /** What glass and handles mirror: a dim room with a bright window. */
  private mirror(dark: string) {
    const world = new Scene();
    world.background = new Color(dark);
    const pane = (w: number, h: number, light: Color, at: [number, number, number]) => {
      const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: light, side: DoubleSide }));
      mesh.position.set(...at);
      mesh.lookAt(0, 1, 0);
      world.add(mesh);
      this.trash.push(mesh.geometry, mesh.material as Material);
    };
    pane(5, 4, new Color(6, 5, 4), [6, 3.5, 5]);
    pane(14, 5, new Color(0.9, 0.85, 0.8), [0, 7, 2]);
    const generator = new PMREMGenerator(this.renderer);
    const target = generator.fromScene(world, 0.04);
    this.scene.environment = target.texture;
    this.scene.environmentIntensity = 0.42;
    this.trash.push(target.texture);
    generator.dispose();
  }

  // ---------- what is asked for ----------
  /** The place and what stands in it. `frame`: the free part of the picture, px. */
  set({ width, height, row }: LivePlace, decor: [string, string], frame: { x: number; y: number; w: number; h: number }) {
    Object.assign(this.want, { width, height });
    this.want.depth = Math.max(300, ...row.map(({ id }) => this.models[id]?.s[1] ?? 0));
    this.frame = frame;
    if (this.body !== decor[0] || this.front !== decor[1]) {
      [this.body, this.front] = decor;
      for (const cabinet of this.cabinets) this.paint(cabinet);
    }
    this.row = row.filter(({ id }) => this.models[id]);
    for (const cabinet of this.cabinets) {
      if (cabinet.leaving) continue;
      const piece = this.row[cabinet.index];
      if (piece?.id === cabinet.piece.id) cabinet.piece = piece;
      else cabinet.leaving = true;
    }
    this.row.forEach((piece, index) => {
      if (this.cabinets.some((c) => !c.leaving && c.index === index)) return;
      this.cabinets.push(this.make(piece, index));
    });
    if (!this.begun) {
      this.begun = true;
      Object.assign(this.now, { width, height, depth: this.want.depth });
      if (this.calm) Object.assign(this.now, { turn: this.want.turn, tilt: this.want.tilt });
    }
    this.draw();
  }

  /** Doors of these cabinets are open; the chosen one stands a little forward. */
  open(opened: Iterable<number>, chosen: number | null) {
    this.opened = new Set(opened);
    this.chosen = chosen;
    this.draw();
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    this.size = { w, h };
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.draw();
  }

  /** While a knob is held the room does not come nearer or go away: the wall follows the finger. */
  hold(held: boolean) {
    this.pulling = held;
    this.draw();
  }

  /** Where a point of the screen is on the face of the wall, mm from the middle and from the floor. */
  at(clientX: number, clientY: number): [number, number] {
    this.aim(clientX, clientY);
    const hit = this.ray.ray.intersectPlane(this.face, this.spot);
    return hit ? [hit.x / MM, hit.y / MM] : [0, 0];
  }

  dispose() {
    this.stop.abort();
    cancelAnimationFrame(this.raf);
    for (const cabinet of this.cabinets) this.drop(cabinet);
    for (const thing of this.trash) thing.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  // ---------- cabinets ----------
  private material(name: string) {
    return this.materials[name === "B" ? this.body : name === "F" ? this.front : name] ?? this.materials.steel;
  }

  private paint({ meshes }: Cabinet) {
    for (const { mesh, batch } of meshes) mesh.material = this.material(batch.material);
  }

  private make(piece: LivePiece, index: number): Cabinet {
    const parts = this.models[piece.id];
    const group = new Group();
    const meshes: Part[] = [];
    const add = (batch: Batch, parent: Object3D) => {
      const geometry = new BufferGeometry();
      geometry.setAttribute("position", new BufferAttribute(batch.position, 3));
      geometry.setAttribute("normal", new BufferAttribute(batch.normal, 3));
      geometry.setAttribute("uv", new BufferAttribute(batch.uv, 2));
      geometry.setIndex(batch.index);
      const mesh = new Mesh(geometry, this.material(batch.material));
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      parent.add(mesh);
      meshes.push({ mesh, batch });
    };
    const { still, moving } = buildCabinet(piece.id, parts);
    for (const batch of still) add(batch, group);
    const movers = moving.map(({ kind, hinge, front, side, batches }) => {
      const mover = new Group();
      for (const batch of batches) add(batch, mover);
      group.add(mover);
      return { group: mover, kind, hinge, front, side, at: 0 };
    });
    const dark = parts.n.map(() => {
      const mesh = new Mesh(this.shade.geometry, this.duskMaterial);
      group.add(mesh);
      return mesh;
    });
    this.scene.add(group);
    const before = this.begun && !this.calm;
    return {
      piece,
      parts,
      group,
      meshes,
      moving: movers,
      dusk: dark,
      index,
      leaving: false,
      now: { x: this.left(index), width: piece.width, height: piece.height, grown: before || !this.calm ? 0 : 1, forward: 0 },
      laid: "",
    };
  }

  private drop(cabinet: Cabinet) {
    this.scene.remove(cabinet.group);
    for (const { mesh } of cabinet.meshes) mesh.geometry.dispose();
  }

  /** The left side of a cabinet of the row, mm from the middle of the place. */
  private left(index: number) {
    return -this.want.width / 2 + this.row.slice(0, index).reduce((sum, { width }) => sum + width, 0);
  }

  private lay(cabinet: Cabinet) {
    const { now, parts } = cabinet;
    const key = `${now.width.toFixed(1)}|${now.height.toFixed(1)}`;
    if (key === cabinet.laid) return;
    cabinet.laid = key;
    const [x, z] = maps(parts.s, now.width, now.height);
    for (const { mesh, batch } of cabinet.meshes) {
      for (const write of batch.writers) write(batch.position, batch.uv, x, z);
      mesh.geometry.attributes.position.needsUpdate = true;
      mesh.geometry.attributes.uv.needsUpdate = true;
      mesh.geometry.computeBoundingSphere();
    }
    cabinet.moving.forEach((m) => (m.group.position.x = x(m.hinge) * MM));
    parts.n.forEach(([x0, z0, x1, z1, depth], i) => {
      const [a, b, c, d] = [x(x0), x(x1), z(z0), z(z1)];
      cabinet.dusk[i].position.set(((a + b) / 2) * MM, ((c + d) / 2) * MM, (-depth / 10 + 1.5) * MM);
      cabinet.dusk[i].scale.set((b - a) * MM, (d - c) * MM, 1);
    });
  }

  // ---------- drawing ----------
  private faces(count: number, material: Material): BufferGeometry {
    const geometry = new BufferGeometry();
    for (const [name, size] of [["position", 3], ["normal", 3], ["uv", 2]] as const)
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(count * 6 * size), size));
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = count > 1;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.trash.push(geometry);
    return geometry;
  }

  private lay4(geometry: BufferGeometry, faces: Face[]) {
    const [position, normal, uv] = ["position", "normal", "uv"].map((name) => geometry.attributes[name] as BufferAttribute);
    let i = 0;
    for (const [corner, a, b, out] of faces) {
      // the corners go round so that the face looks where it should
      const across = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const [u, v] = across.reduce((sum, q, k) => sum + q * out[k], 0) > 0 ? [a, b] : [b, a];
      for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
        const [x, y, z] = corner.map((q, k) => q + s * u[k] + t * v[k]);
        position.setXYZ(i, x, y, z);
        normal.setXYZ(i, ...out);
        // the clouds of the lime lie in real metres: they stay where they are while the niche grows
        uv.setXY(i, (out[0] ? z : x) / 5.2, (out[1] ? z : y) / 4);
        i++;
      }
    }
    position.needsUpdate = normal.needsUpdate = uv.needsUpdate = true;
  }

  private walk(from: number, to: number, speed: number, near: number, dt: number): [value: number, moving: boolean] {
    const way = to - from;
    if (this.calm || Math.abs(way) < near) return [to, false];
    return [from + way * (1 - Math.exp(-dt * speed)), true];
  }

  private readonly tick = (time: number) => {
    this.raf = 0;
    const passed = this.last ? time - this.last : 16;
    this.last = time;
    const dt = clamp(passed / 1000, 0.001, 0.05);
    const { want, now } = this;
    let moving = false;
    const step = (from: number, to: number, speed: number, near: number) => {
      const [value, goes] = this.walk(from, to, speed, near, dt);
      moving ||= goes;
      return value;
    };
    const quick = this.pulling ? 26 : 9;
    now.width = step(now.width, want.width, quick, 0.4);
    now.height = step(now.height, want.height, quick, 0.4);
    now.depth = step(now.depth, want.depth, 9, 0.4);
    now.turn = step(now.turn, want.turn, 5, 0.0004);
    now.tilt = step(now.tilt, want.tilt, 5, 0.0004);

    for (const cabinet of [...this.cabinets]) {
      const { now: c, piece, index, leaving } = cabinet;
      c.grown = step(c.grown, leaving ? 0 : 1, leaving ? 14 : 7, 0.004);
      if (leaving && c.grown < 0.02) {
        this.cabinets.splice(this.cabinets.indexOf(cabinet), 1);
        this.drop(cabinet);
        continue;
      }
      if (!leaving) {
        c.x = step(c.x, this.left(index), quick, 0.3);
        c.width = step(c.width, piece.width, quick, 0.3);
        c.height = step(c.height, piece.height, quick, 0.3);
      }
      c.forward = step(c.forward, this.chosen === index && !leaving ? STEP_FORWARD : 0, 8, 0.3);
      this.lay(cabinet);
      // A cabinet that comes slides in from the front, one that goes sinks back.
      const grown = 1 - (1 - c.grown) ** 2;
      cabinet.group.position.set(c.x * MM, 0, (c.forward + (leaving ? -1 : 1) * (1 - grown) * 620) * MM);
      cabinet.group.scale.setScalar(leaving ? Math.max(0.001, grown) : 0.94 + 0.06 * grown);
      cabinet.group.visible = c.grown > 0.015;
      const open = this.opened.has(index) && !leaving;
      cabinet.moving.forEach((m, i) => {
        // drawers come out one a little further than the other
        m.at = step(m.at, open ? 1 : 0, 5 - (i % 3) * 0.6, 0.002);
        if (m.kind === "door") {
          m.group.rotation.y = m.side * m.at * DOOR_ANGLE;
          m.group.position.z = -m.front * MM;
        } else m.group.position.z = m.at * DRAWER_WAY * (1 - (i % 4) * 0.2) * MM;
      });
    }

    this.build();
    moving = this.look(dt) || moving;
    this.renderer.render(this.scene, this.camera);
    this.place();
    if (moving) {
      this.watch(passed);
      this.draw();
    } else this.last = 0;
  };

  /** The niche in the wall, as wide and as high as the place. */
  private build() {
    const [w, h, d] = [this.now.width * MM, this.now.height * MM, this.now.depth * MM];
    const face = -BEHIND_DOORS * MM;
    const deep = -(d + BEHIND_BACK * MM) - face;
    const [far, high] = [16, 9];
    const out: [number, number, number] = [0, 0, 1];
    this.lay4(this.wall, [
      // neighbours share their corners, otherwise light shows between them
      [[-far, 0, face], [far - w / 2, 0, 0], [0, h, 0], out],
      [[w / 2, 0, face], [far - w / 2, 0, 0], [0, h, 0], out],
      [[-far, h, face], [far - w / 2, 0, 0], [0, high - h, 0], out],
      [[-w / 2, h, face], [w, 0, 0], [0, high - h, 0], out],
      [[w / 2, h, face], [far - w / 2, 0, 0], [0, high - h, 0], out],
      [[-w / 2, 0, face + deep], [w, 0, 0], [0, h, 0], out],
      [[-w / 2, 0, face], [0, 0, deep], [0, h, 0], [1, 0, 0]],
      [[w / 2, 0, face], [0, 0, deep], [0, h, 0], [-1, 0, 0]],
      [[-w / 2, h, face], [w, 0, 0], [0, 0, deep], [0, -1, 0]],
    ]);
    this.lay4(this.floor, [[[-far, 0, face + deep], [2 * far, 0, 0], [0, 0, 16], [0, 1, 0]]]);
    this.face.constant = BEHIND_DOORS * MM;
    const taken = this.row.reduce((sum, { width }) => sum + width, 0) * MM;
    this.shade.visible = taken > 0;
    this.shade.scale.set(Math.max(0.001, taken + 0.06), 0.34, 1);
    this.shade.position.set(-w / 2 + taken / 2, 0.002, 0.13);
  }

  /** The camera: the niche fills its part of the picture, whatever its size. */
  private look(dt: number): boolean {
    const { now, size, frame } = this;
    const half = Math.tan((FOV * Math.PI) / 360);
    const [w, h] = [now.width * MM, now.height * MM];
    const wide = w * Math.cos(now.turn) + now.depth * MM * Math.abs(Math.sin(now.turn)) + 0.14;
    const perPixel = Math.max(wide / (frame.w * 0.94), (h + 0.16) / (frame.h * 0.94), 0.0024);
    const need = (perPixel * size.h) / (2 * half);
    let moving = false;
    if (!now.far) Object.assign(now, { far: this.calm ? need : need * 1.16, middle: h / 2 });
    if (!this.pulling) {
      const [far, comes] = this.walk(now.far, need, 4.5, 0.002, dt);
      const [middle, rises] = this.walk(now.middle, h / 2, 4.5, 0.0005, dt);
      Object.assign(now, { far, middle });
      moving = comes || rises;
    }

    const { far: distance, middle } = now;
    const scale = (2 * distance * half) / size.h;
    const level = Math.cos(now.tilt);
    this.camera.position.set(Math.sin(now.turn) * distance * level, middle + Math.sin(now.tilt) * distance, Math.cos(now.turn) * distance * level);
    this.camera.lookAt(0, middle, 0);
    const [cx, cy] = [frame.x + frame.w / 2, frame.y + frame.h / 2];
    this.camera.setViewOffset(size.w, size.h, size.w / 2 - cx, size.h / 2 - cy, size.w, size.h);
    this.camera.updateMatrixWorld();

    // The sun keeps to its place in the picture: past the words, on the cabinets.
    const phone = size.w < 700;
    const k = scale / 0.004;
    const left = ((phone ? 0.34 : 0.5) * size.w - cx) * scale;
    this.sun.angle = Math.atan(Math.tan(0.21) * k);
    this.sun.target.position.set(left + 1.05 * k, middle * 0.96, -0.2);
    this.sun.position.set(0.602, 0.502, 0.622).normalize().multiplyScalar(26).add(this.sun.target.position);
    this.sun.target.updateMatrixWorld();
    return moving;
  }

  private place() {
    const at = (x: number, y: number): [number, number] => {
      this.spot.set(x * MM, y * MM, -BEHIND_DOORS * MM).project(this.camera);
      return [((this.spot.x + 1) / 2) * this.size.w, ((1 - this.spot.y) / 2) * this.size.h];
    };
    this.tell.onPlace(at(this.now.width / 2, this.now.height * 0.46), at(-this.now.width * 0.25, this.now.height));
  }

  /** A weak phone gets a coarser picture rather than a slow one. */
  private watch(passed: number) {
    if (passed > 200) return;
    this.slow = this.slow * 0.9 + passed * 0.1;
    if (this.slow < 42 || this.ratio <= 1) return;
    this.ratio = Math.max(1, this.ratio - 0.5);
    this.slow = 16;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(this.size.w, this.size.h, false);
  }

  private draw() {
    // nothing to draw before it is known what stands where
    if (!this.raf && this.begun && !this.stop.signal.aborted) this.raf = requestAnimationFrame(this.tick);
  }

  // ---------- the hand ----------
  private aim(clientX: number, clientY: number) {
    const box = this.renderer.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2), this.camera);
  }

  private tapped(clientX: number, clientY: number): number | null {
    this.aim(clientX, clientY);
    const near = this.cabinets
      .filter((c) => !c.leaving)
      .flatMap((c) => this.ray.intersectObjects(c.meshes.map(({ mesh }) => mesh), false).slice(0, 1).map((hit) => ({ index: c.index, distance: hit.distance })))
      .sort((a, b) => a.distance - b.distance)[0];
    return near ? near.index : null;
  }

  private listen() {
    const element = this.renderer.domElement;
    const { signal } = this.stop;
    element.addEventListener("pointerdown", (e) => {
      element.setPointerCapture(e.pointerId);
      this.grab = { x: e.clientX, y: e.clientY, turn: this.want.turn, tilt: this.want.tilt, far: 0 };
    }, { signal });
    element.addEventListener("pointermove", (e) => {
      if (!this.grab) return;
      const [dx, dy] = [e.clientX - this.grab.x, e.clientY - this.grab.y];
      this.grab.far = Math.max(this.grab.far, Math.hypot(dx, dy));
      if (this.grab.far < 6) return;
      this.want.turn = clamp(this.grab.turn - dx * (this.size.w < 700 ? 0.006 : 0.0042), -TURN, TURN);
      // A finger that goes up or down scrolls the page.
      if (e.pointerType === "mouse") this.want.tilt = clamp(this.grab.tilt + dy * 0.0025, ...TILT);
      this.draw();
    }, { signal });
    element.addEventListener("pointerup", (e) => {
      if (this.grab && this.grab.far < 6) this.tell.onTap(this.tapped(e.clientX, e.clientY));
      this.grab = null;
    }, { signal });
    element.addEventListener("pointercancel", () => (this.grab = null), { signal });
  }
}
