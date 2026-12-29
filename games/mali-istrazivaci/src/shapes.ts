import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

let seed = 173;
export function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

export function shape(geometry: T.BufferGeometry, color: number, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ color }));
  mesh.position.set(x, y, z);
  return mesh;
}
export function pebble(color: number, x: number, y: number, z: number, detail = 0) {
  const rock = shape(new T.IcosahedronGeometry(1, detail), color);
  rock.scale.set(x, y, z);
  return rock;
}

// Bake the small, rigid parts into one draw call. Each part belongs to this batch.
export function batch(parts: T.Group, material: T.Material = new T.MeshLambertMaterial({ vertexColors: true })) {
  const pieces: T.BufferGeometry[] = [];
  parts.updateMatrixWorld();
  parts.traverse((part) => {
    if (!(part instanceof T.Mesh)) return;
    const geometry: T.BufferGeometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
    geometry.applyMatrix4(part.matrixWorld);
    geometry.deleteAttribute("uv");
    const count = geometry.getAttribute("position").count;
    const colors = new T.Uint8BufferAttribute(count * 3, 3, true);
    const color: T.Color = part.material.color;
    for (let i = 0; i < count; i++) colors.setXYZ(i, color.r, color.g, color.b);
    geometry.setAttribute("color", colors);
    pieces.push(geometry);
    part.material.dispose();
    part.geometry.dispose();
  });
  const result = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return new T.Mesh(result, material);
}
