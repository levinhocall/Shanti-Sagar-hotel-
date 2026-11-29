import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const [path, provenancePath] = process.argv.slice(2);
if (!path) {
  console.error('Usage: node scripts/validate-puppet-glb.mjs character.glb [provenance.json]');
  process.exit(2);
}
const bytes = await readFile(path);
if (bytes.length < 20 || bytes.toString('ascii', 0, 4) !== 'glTF' ||
  bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.length) {
  throw new Error('Expected a complete glTF 2.0 binary container.');
}
let asset;
let binary;
for (let offset = 12; offset < bytes.length;) {
  if (offset + 8 > bytes.length) throw new Error('Truncated GLB chunk header.');
  const length = bytes.readUInt32LE(offset);
  const kind = bytes.toString('ascii', offset + 4, offset + 8);
  const end = offset + 8 + length;
  if (length % 4 || end > bytes.length) throw new Error('Invalid GLB chunk length.');
  const data = bytes.subarray(offset + 8, end);
  if (!asset) {
    if (kind !== 'JSON') throw new Error('Expected an initial JSON chunk.');
    asset = JSON.parse(data.toString('utf8'));
  } else if (kind === 'BIN\0') binary = data;
  offset = end;
}
if (asset?.asset?.version !== '2.0') throw new Error('Invalid glTF asset version.');

const nodes = asset.nodes ?? [];
const expected = ['Spine', 'Neck', 'Head'];
const chains = [['Spine', 'Neck', 'Head']];
for (const side of ['L', 'R']) {
  const arm = ['Shoulder', 'UpperArm', 'Forearm', 'Wrist', 'Palm'].map(name => name + '_' + side);
  expected.push(...arm);
  chains.push(arm);
  for (const finger of ['Thumb', 'Index', 'Middle', 'Ring', 'Little']) {
    const bones = [1, 2, 3].map(segment => finger + segment + '_' + side);
    expected.push(...bones);
    chains.push([arm.at(-1), ...bones]);
  }
}

// Inspect a single skin bound to a weighted mesh. A union of unrelated armatures
// or helper nodes with matching names would not drive a renderable character.
function hasWeights(primitive) {
  const joints = asset.accessors?.[primitive.attributes?.JOINTS_0];
  const weights = asset.accessors?.[primitive.attributes?.WEIGHTS_0];
  return joints?.type === 'VEC4' && weights?.type === 'VEC4' &&
    [5121, 5123].includes(joints.componentType) && [5121, 5123, 5126].includes(weights.componentType) &&
    joints.count > 0 && joints.count === weights.count;
}
const boundSkins = new Set(nodes.filter(node => Number.isInteger(node.skin) &&
  asset.meshes?.[node.mesh]?.primitives?.some(hasWeights)
).map(node => node.skin));
const candidates = [...boundSkins].map(index => {
  const byName = new Map();
  const duplicates = [];
  for (const joint of asset.skins?.[index]?.joints ?? []) {
    const name = nodes[joint]?.name;
    if (!name) continue;
    if (byName.has(name)) duplicates.push(name);
    byName.set(name, joint);
  }
  return { index, byName, duplicates, missing: expected.filter(name => !byName.has(name)) };
}).sort((a, b) => a.missing.length - b.missing.length);
const skin = candidates[0];
const byName = skin?.byName ?? new Map();
const brokenChains = chains.flatMap(chain => chain.slice(1).flatMap((name, i) => {
  const parent = nodes[byName.get(chain[i])];
  if (!parent || !byName.has(name) || parent.children?.includes(byName.get(name))) return [];
  return [chain[i] + ' → ' + name];
}));

function textureSize(data) {
  if (!data || data.length < 12) return null;
  if (data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) && data.length >= 24) {
    return [data.readUInt32BE(16), data.readUInt32BE(20)];
  }
  if (data.subarray(0, 12).equals(Buffer.from('ab4b5458203230bb0d0a1a0a', 'hex')) && data.length >= 28) {
    return [data.readUInt32LE(20), data.readUInt32LE(24)];
  }
  if (data.toString('ascii', 8, 12) === 'WEBP' && data.length >= 30) {
    const kind = data.toString('ascii', 12, 16);
    if (kind === 'VP8X') return [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)];
    if (kind === 'VP8 ') return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
    if (kind === 'VP8L') return [1 + (data.readUInt16LE(21) & 0x3fff), 1 + ((data.readUIntLE(22, 3) >> 6) & 0x3fff)];
  }
  if (data.readUInt16BE(0) === 0xffd8) {
    for (let p = 2; p + 9 <= data.length && data[p] === 0xff;) {
      const marker = data[p + 1];
      if (marker === 0xda || marker === 0xd9) break;
      if ([0xc0, 0xc1, 0xc2, 0xc3].includes(marker)) return [data.readUInt16BE(p + 7), data.readUInt16BE(p + 5)];
      const size = data.readUInt16BE(p + 2);
      if (size < 2) break;
      p += size + 2;
    }
  }
  return null;
}

const textures = (asset.images ?? []).map((image, index) => {
  const view = asset.bufferViews?.[image.bufferView];
  const offset = view?.byteOffset ?? 0;
  const data = binary && view?.buffer === 0 && offset + view.byteLength <= binary.length
    ? binary.subarray(offset, offset + view.byteLength) : null;
  return { index, name: image.name, mime: image.mimeType, bytes: data?.length, dimensions: textureSize(data),
    external: Boolean(image.uri) };
});
const clips = (asset.animations ?? []).map((clip, index) => ({
  name: clip.name || 'Clip ' + (index + 1),
  channels: (clip.channels ?? []).map(channel => ({
    bone: nodes[channel.target?.node]?.name, path: channel.target?.path,
    validSampler: Boolean(clip.samplers?.[channel.sampler] &&
      asset.accessors?.[clip.samplers[channel.sampler].input] && asset.accessors?.[clip.samplers[channel.sampler].output]),
  })),
}));
const materials = (asset.materials ?? []).map(({ name, pbrMetallicRoughness, doubleSided }) => ({
  name, hasBaseColorMap: Boolean(pbrMetallicRoughness?.baseColorTexture), doubleSided: Boolean(doubleSided),
}));
const sha256 = createHash('sha256').update(bytes).digest('hex');
const provenance = provenancePath ? JSON.parse(await readFile(provenancePath, 'utf8')) : null;
const documented = ['author', 'source', 'license', 'rightsEvidence'].every(key =>
  typeof provenance?.[key] === 'string' && provenance[key].trim()) && provenance?.sha256 === sha256;
const missingSkinnedJoints = skin?.missing ?? expected;
const structural = Boolean(skin && !missingSkinnedJoints.length && !brokenChains.length && !skin.duplicates.length);
const review = [];
if (!documented) review.push('Provide authorship, source, license and rights evidence for this exact SHA-256.');
if (!materials.length) review.push('Inspect missing materials.');
if (!clips.length || clips.some(clip => !clip.channels.length || clip.channels.some(channel => !channel.validSampler))) review.push('Inspect animation clips and channels.');
if (textures.some(texture => !texture.dimensions)) review.push('Inspect externally referenced or unrecognized textures.');
if (textures.some(texture => texture.dimensions?.some(size => size > 2048))) review.push('Review texture sizes above 2048 px for mobile.');
console.log(JSON.stringify({ asset: path, sha256, sizeBytes: bytes.length, skin: skin?.index ?? null,
  valid: structural, missingSkinnedJoints, duplicateJointNames: skin?.duplicates ?? [], brokenChains,
  optionalEyeTracking: ['Eye_L', 'Eye_R'].every(name => byName.has(name)),
  faceMorphs: (asset.meshes ?? []).flatMap(mesh => mesh.extras?.targetNames ?? []),
  clips, materials, textures, compression: asset.extensionsUsed ?? [],
  provenance: documented ? 'Recorded for manual commercial-rights review' : 'Unverified',
  review }, null, 2));
if (!structural || (provenancePath && !documented)) process.exitCode = 1;
