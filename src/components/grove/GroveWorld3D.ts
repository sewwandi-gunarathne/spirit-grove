import * as THREE from "three";
import { TimeOfDay, Weather } from "@/types";
import { Spirit } from "@/types/spirit";

interface GroveWorld3DProps {
  timeOfDay: TimeOfDay;
  weather: Weather;
  spirits: Spirit[];
}

interface GroveWorld3D {
  scene: THREE.Scene;
  update: (time: number) => void;
  dispose: () => void;
}

const TREE_PLACES: [number, number][] = [
  [-10, -6], [-8.8, -2], [-7.5, -8], [-6.1, -3.5], [-4.4, -10],
  [-2.2, -4.3], [0.3, -11], [2.5, -4.2], [4.7, -9.5], [6.6, -3.6],
  [8.6, -1.8], [10.1, -6], [-11, 3], [-9.2, 5.1], [-7.1, 1.2],
  [-5.4, -12], [-3.2, 4.3], [-1.1, -13], [1.3, -13.5], [3.3, 4.1],
  [5.7, -11.7], [7.8, 1.1], [9.8, 5], [11, 2.8],
];

const SPIRIT_PLACES: Record<string, THREE.Vector3> = {
  "lighthouse-keeper": new THREE.Vector3(-5.5, 1.95, 0.6),
  "forest-child": new THREE.Vector3(0, 2.2, -2),
  "old-sailor": new THREE.Vector3(5.5, 1.95, 0.6),
};

const SPIRIT_COLORS: Record<string, string> = {
  "lighthouse-keeper": "#79d9ff",
  "forest-child": "#a8f2ae",
  "old-sailor": "#ffd17e",
};

const MOOD = {
  dawn: {
    sky: "#493852",
    fog: "#967989",
    canopy: ["#526d62", "#647d69", "#826d7b"],
    sun: "#ffc28c",
    ambient: "#f4c5a1",
    ground: "#273d37",
  },
  day: {
    sky: "#355c61",
    fog: "#75988a",
    canopy: ["#355a4c", "#42694d", "#527357"],
    sun: "#ffe2a0",
    ambient: "#d5e9c6",
    ground: "#263e35",
  },
  dusk: {
    sky: "#493044",
    fog: "#8a6273",
    canopy: ["#403b52", "#574257", "#695063"],
    sun: "#ffb078",
    ambient: "#dfb5ce",
    ground: "#252834",
  },
  night: {
    sky: "#151b31",
    fog: "#343752",
    canopy: ["#202b3e", "#29354c", "#374258"],
    sun: "#d5d7ff",
    ambient: "#aeb6e4",
    ground: "#171f2d",
  },
} as const;

function material(
  color: THREE.ColorRepresentation,
  options: {
    roughness?: number;
    emissive?: THREE.ColorRepresentation;
    emissiveIntensity?: number;
    transparent?: boolean;
    opacity?: number;
    metalness?: number;
    toneMapped?: boolean;
  } = {},
) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...options });
}

function addTree(
  scene: THREE.Scene,
  x: number,
  z: number,
  index: number,
  palette: (typeof MOOD)[TimeOfDay],
  animatedTrees: THREE.Group[],
) {
  const group = new THREE.Group();
  const height = 0.8 + (index % 4) * 0.12;
  const width = 0.85 + (index % 3) * 0.09;
  group.position.set(x, 0, z);
  group.scale.setScalar(width);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.23, height * 1.65, 7),
    material("#55463f"),
  );
  trunk.position.y = height * 0.74;
  trunk.castShadow = true;
  group.add(trunk);

  const tiers = [
    { y: 1.88, radius: 0.92, height: 1.42 },
    { y: 2.47, radius: 0.68, height: 1.2 },
    { y: 2.98, radius: 0.42, height: 0.92 },
  ];

  tiers.forEach((tier, tierIndex) => {
    const foliage = new THREE.Mesh(
      new THREE.ConeGeometry(height * tier.radius, height * tier.height, 7),
      material(palette.canopy[(index + tierIndex) % palette.canopy.length]),
    );
    foliage.position.y = height * tier.y;
    foliage.castShadow = true;
    group.add(foliage);
  });

  group.userData.sway = index * 2.3;
  animatedTrees.push(group);
  scene.add(group);
}

function addTerrain(scene: THREE.Scene, color: string) {
  const geometry = new THREE.PlaneGeometry(44, 38, 54, 46);
  const positions = geometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getY(i);
    positions.setZ(
      i,
      Math.sin(x * 0.19 + z * 0.11) * 0.16 +
        Math.cos(x * 0.12 - z * 0.2) * 0.12,
    );
  }

  positions.needsUpdate = true;
  geometry.computeVertexNormals();

  const terrain = new THREE.Mesh(geometry, material(color, { roughness: 1 }));
  terrain.position.set(0, -0.19, -3);
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = true;
  scene.add(terrain);
}

function addPath(scene: THREE.Scene) {
  const clearing = new THREE.Mesh(
    new THREE.CircleGeometry(3.25, 48),
    material("#465044"),
  );
  clearing.position.set(0, -0.04, -0.5);
  clearing.rotation.x = -Math.PI / 2;
  scene.add(clearing);

  const clearingEdge = new THREE.Mesh(
    new THREE.RingGeometry(3.13, 3.25, 48),
    new THREE.MeshBasicMaterial({
      color: "#a49677",
      transparent: true,
      opacity: 0.45,
    }),
  );
  clearingEdge.position.set(0, -0.025, -0.5);
  clearingEdge.rotation.x = -Math.PI / 2;
  scene.add(clearingEdge);

  for (let index = 0; index < 11; index++) {
    const z = 7.8 - index * 0.91;
    const size = 0.18 + (index / 10) * 0.32;
    const x = Math.sin(index * 2.4) * (0.16 + index * 0.04);
    const stone = new THREE.Mesh(
      new THREE.CircleGeometry(size, 7),
      material(index % 3 === 0 ? "#746a68" : "#625e63", { roughness: 0.9 }),
    );
    stone.position.set(x, 0.02 + (index % 3) * 0.01, z);
    stone.rotation.set(-Math.PI / 2, 0, (index % 2) * 0.18);
    stone.scale.set(1.35, 0.74, 1);
    stone.receiveShadow = true;
    scene.add(stone);
  }
}

function addStars(scene: THREE.Scene) {
  const positions: number[] = [];
  let seed = 180;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 180; i++) {
    positions.push(
      (random() - 0.5) * 38,
      5 + random() * 13,
      -12 - random() * 16,
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  const stars = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: "#e8e2ff",
      size: 0.075,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    }),
  );
  scene.add(stars);
}

function addSun(scene: THREE.Scene, color: string, isDay: boolean, isFullMoon: boolean) {
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(isDay ? 0.85 : 0.62, 20, 20),
    new THREE.MeshBasicMaterial({ color, toneMapped: false }),
  );
  sun.position.set(7, 8.7, -15);
  if (isFullMoon) sun.scale.setScalar(1.2);
  scene.add(sun);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 16, 16),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
  );
  halo.position.copy(sun.position);
  halo.scale.setScalar(isFullMoon ? 2.8 : 2.1);
  scene.add(halo);
}

function addFireflies(scene: THREE.Scene, groups: THREE.Group[]) {
  const colors = ["#c6b4ff", "#9eead7", "#ffe0a1"];

  for (let index = 0; index < 28; index++) {
    const group = new THREE.Group();
    const x = Math.sin(index * 2.15) * (3.2 + (index % 4));
    const y = 0.42 + (index % 5) * 0.38;
    const z = -1 + Math.cos(index * 1.71) * 4;
    const color = colors[index % colors.length];
    group.position.set(x, y, z);
    group.userData = { index, origin: new THREE.Vector3(x, y, z) };

    const light = new THREE.Mesh(
      new THREE.SphereGeometry(0.045 + (index % 3) * 0.012, 8, 8),
      new THREE.MeshBasicMaterial({ color, toneMapped: false }),
    );
    group.add(light);

    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 8, 8),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
      }),
    );
    group.add(glow);
    groups.push(group);
    scene.add(group);
  }
}

function addSpirit(
  scene: THREE.Scene,
  spirit: Spirit,
  position: THREE.Vector3,
  color: string,
  animatedSpirits: { group: THREE.Group; baseY: number; phase: number }[],
) {
  const group = new THREE.Group();
  group.position.copy(position);
  const glowColor = new THREE.Color(color);

  if (spirit.isCollected && !spirit.isHelped) {
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.43, 18, 18),
      material(color, {
        emissive: color,
        emissiveIntensity: 1.15,
        roughness: 0.3,
      }),
    );
    body.position.y = -0.04;
    group.add(body);

    const eyes = new THREE.MeshBasicMaterial({ color: "#18212d" });
    [-0.14, 0.14].forEach((x) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), eyes);
      eye.position.set(x, 0.06, 0.36);
      group.add(eye);
    });

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.018, 6, 40),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.65,
      }),
    );
    ring.position.y = 0.7;
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
    group.add(new THREE.PointLight(glowColor, 1.2, 4));
  } else {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(spirit.isHelped ? 0.19 : 0.12, 12, 12),
      new THREE.MeshBasicMaterial({
        color,
        toneMapped: false,
        transparent: true,
        opacity: spirit.isHelped ? 0.65 : 0.8,
      }),
    );
    group.add(orb);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spirit.isHelped ? 0.39 : 0.3, 0.012, 5, 32),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.48,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
    group.add(new THREE.PointLight(glowColor, 0.55, 2.8));
  }

  animatedSpirits.push({
    group,
    baseY: position.y,
    phase: position.x + position.z,
  });
  scene.add(group);
}

export function createGroveWorld({
  timeOfDay,
  weather,
  spirits,
}: GroveWorld3DProps): GroveWorld3D {
  const palette = MOOD[timeOfDay];
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.sky);
  scene.fog = new THREE.Fog(palette.fog, 17, 42);

  scene.add(new THREE.AmbientLight(palette.ambient, timeOfDay === "night" ? 0.72 : 1.15));
  scene.add(new THREE.HemisphereLight(palette.ambient, palette.ground, 0.8));

  const sunlight = new THREE.DirectionalLight(
    palette.sun,
    timeOfDay === "night" ? 1.25 : 2.1,
  );
  sunlight.position.set(-5, 10, 4);
  scene.add(sunlight);

  const moonlight = new THREE.PointLight(
    weather === "fullMoon" || timeOfDay === "night" ? "#adbaff" : "#ffd29a",
    timeOfDay === "night" ? 2.8 : 1.7,
    30,
  );
  moonlight.position.set(7, 8, -10);
  scene.add(moonlight);

  const isNight = timeOfDay === "night" || timeOfDay === "dusk";
  if (isNight) addStars(scene);
  addSun(scene, palette.sun, timeOfDay === "day", weather === "fullMoon");
  addTerrain(scene, palette.ground);
  addPath(scene);

  const animatedTrees: THREE.Group[] = [];
  TREE_PLACES.forEach(([x, z], index) =>
    addTree(scene, x, z, index, palette, animatedTrees),
  );

  const animatedSpirits: {
    group: THREE.Group;
    baseY: number;
    phase: number;
  }[] = [];
  spirits.forEach((spirit) => {
    const position = SPIRIT_PLACES[spirit.id];
    if (!position) return;

    addSpirit(
      scene,
      spirit,
      position,
      SPIRIT_COLORS[spirit.id] ?? "#c7b4ff",
      animatedSpirits,
    );
  });

  const fireflies: THREE.Group[] = [];
  addFireflies(scene, fireflies);

  return {
    scene,
    update: (time) => {
      animatedTrees.forEach((tree) => {
        tree.rotation.z = Math.sin(time * 0.36 + tree.userData.sway) * 0.012;
      });
      animatedSpirits.forEach(({ group, baseY, phase }) => {
        group.position.y = baseY + Math.sin(time * 1.1 + phase) * 0.11;
      });
      fireflies.forEach((group) => {
        const { index, origin } = group.userData as {
          index: number;
          origin: THREE.Vector3;
        };
        group.position.set(
          origin.x + Math.sin(time * 0.35 + index) * 0.16,
          origin.y + Math.sin(time * 0.8 + index * 1.7) * 0.18,
          origin.z,
        );
      });
    },
    dispose: () => {
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points)) {
          return;
        }
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((item) => item.dispose());
      });
    },
  };
}
