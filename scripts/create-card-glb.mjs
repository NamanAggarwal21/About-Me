import { writeFile } from "node:fs/promises";
import {
  BoxGeometry,
  Color,
  Mesh,
  MeshPhysicalMaterial,
  Scene,
} from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

globalThis.FileReader = class FileReader {
  result = null;
  onloadend = null;

  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }
};

const scene = new Scene();

const materials = {
  card: new MeshPhysicalMaterial({
    color: new Color("#07110a"),
    clearcoat: 0.9,
    clearcoatRoughness: 0.18,
    metalness: 0.18,
    roughness: 0.34,
  }),
};

function addBox(name, args, position, material) {
  const mesh = new Mesh(new BoxGeometry(...args), material);
  mesh.name = name;
  mesh.position.set(...position);
  scene.add(mesh);
}

addBox("card", [3.05, 4.28, 0.12], [0, 0, 0], materials.card);

const exporter = new GLTFExporter();
const glb = await exporter.parseAsync(scene, { binary: true });

await writeFile(new URL("../apps/web/public/assets/naman-card.glb", import.meta.url), Buffer.from(glb));
