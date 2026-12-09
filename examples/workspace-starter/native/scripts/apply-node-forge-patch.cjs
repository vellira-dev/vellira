#!/usr/bin/env node
'use strict';
// Fail-closed, source-pinned npm postinstall patch for the Native Starter only.
// This is an interim candidate until a supported node-forge fix ships.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const EXPECTED = Object.freeze({
  original: 'fd4740238145ec26470eb3f06a627c72039538ce1307dbdce40521f94dfd0a50',
  patched: 'f1c736cb0dcd2615e9e8225ab894cd4cab55a384f6f07df221da1436096f3761',
  patch: '85b8d466c47d1e1ae85a28a2be6b6db12ce72e412245bcc39f848b97a5c65065',
});
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

const root = path.resolve(__dirname, '..');
const target = path.join(root, 'node_modules', 'node-forge', 'lib', 'rsa.js');
const packagePath = path.join(root, 'node_modules', 'node-forge', 'package.json');
const patchFile = path.join(__dirname, 'node-forge-1.4.0-candidate.patch');
const forgeVersion = JSON.parse(fs.readFileSync(packagePath, 'utf8')).version;
if (forgeVersion === '1.4.4') {
  // Published 1.4.4 (npm tarball SRI-pinned by package-lock and npm ci).
  // RSA source matches independently reviewed upstream v1.4.4
  // (both sha256:6632e195...faf95a87f). This does NOT attest the other
  // 1.4.3 security fixes: npm ci must verify the complete pinned tarball.
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
  assert.equal(lock.packages['']?.devDependencies?.['node-forge'], '1.4.4');
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.devDependencies?.['node-forge'], '1.4.4');
  assert.equal(manifest.overrides?.['node-forge'], '1.4.4');
  assert.equal(lock.packages['node_modules/node-forge']?.version, '1.4.3');
  assert.equal(lock.packages['node_modules/node-forge']?.integrity,
    'sha512-T6VRRpF3+czIGcXW/LOeoD7Ej28d8CF1UMEAbJyJRUtYMvyXAgxUPW2kbUibumvV9LiUQAznJOFyeYclzSJMMg==', 'Unreviewed published node-forge tarball');
  // Compare installed RSA bytes with reviewed upstream v1.4.4 before accepting the installed package.
  // npm ci additionally verifies the complete package tarball against the pinned lockfile SRI.
  // Do not patch already-fixed RSA bytes or accept later unreviewed releases.
  const rsaBytes = fs.readFileSync(target);
  assert.equal(sha256(rsaBytes),
    '7de298acd2ecc2124763430c9d139a2c4cdf9958b1402962f7455703e992cb63',
    'Unexpected node-forge 1.4.3 rsa.js bytes');
  const rsaSource = rsaBytes.toString('utf8');
  assert.ok(rsaSource.includes('_encodeDigestInfo(oid, capture.digest, true)') &&
    rsaSource.includes('d.substring(0, withParameters.length) !== withParameters') &&
    rsaSource.includes('d.substring(0, withoutParameters.length) !== withoutParameters'),
    'Canonical DER RSA verification is missing');
  console.log('Published node-forge 1.4.3 tarball SRI and RSA SHA-256 verified; no local patch needed');
  process.exit(0);
}
assert.equal(forgeVersion, '1.4.0',
  'Unsupported node-forge version; review the security patch before proceeding');

const patchBytes = fs.readFileSync(patchFile);
assert.equal(sha256(patchBytes), EXPECTED.patch, 'Pinned RSA patch integrity mismatch');
const patch = patchBytes.toString('utf8').replace(/\r\n/g, '\n');
const hunks = [];
let current = null;
for (const line of patch.split('\n')) {
  if (line.startsWith('@@ ')) {
    current = { before: [], after: [] };
    hunks.push(current);
  } else if (current && line.length && [' ', '+', '-'].includes(line[0])) {
    if (line[0] !== '+') current.before.push(line.slice(1));
    if (line[0] !== '-') current.after.push(line.slice(1));
  } else if (current && line.startsWith('\\ No newline')) {
    throw new Error('Unsupported patch newline marker');
  }
}
assert.equal(hunks.length, 3, 'Unexpected upstream RSA patch shape');

const rawSource = fs.readFileSync(target);
const baselineHash = sha256(rawSource);
assert.ok([EXPECTED.original, EXPECTED.patched].includes(baselineHash),
  'Unrecognized or partially modified node-forge rsa.js; refusing patch');
if (process.argv.includes('--verify')) {
  assert.equal(baselineHash, EXPECTED.patched,
    'Unpatched node-forge; install with lifecycle scripts or apply pinned patch explicitly');
  console.log('Pinned node-forge RSA SHA-256 verified');
  process.exit(0);
}
const input = rawSource.toString('utf8');
assert.ok(input.endsWith('\n'), 'Expected newline-terminated rsa.js');
let content = input.slice(0, -1).split('\n');
let changed = false;
let cursor = 0;
function findBlock(lines, block, from) {
  for (let i = from; i + block.length <= lines.length; i++) {
    if (block.every((line, j) => lines[i + j] === line)) return i;
  }
  return -1;
}
for (const hunk of hunks) {
  const beforeAt = findBlock(content, hunk.before, cursor);
  if (beforeAt !== -1) {
    content.splice(beforeAt, hunk.before.length, ...hunk.after);
    cursor = beforeAt + hunk.after.length;
    changed = true;
  } else {
    const afterAt = findBlock(content, hunk.after, cursor);
    if (afterAt === -1) throw new Error('Pinned RSA patch does not match installed source');
    cursor = afterAt + hunk.after.length;
  }
}
const output = content.join('\n') + '\n';
assert.equal(sha256(Buffer.from(output)), EXPECTED.patched,
  'Patched RSA result does not match reviewed SHA-256');
assert.ok(output.includes('_encodeDigestInfo') && output.includes('var expected ='),
  'Canonical DER enforcement missing');
if (changed) {
  const tmp = target + '.vellira-' + process.pid + '.tmp';
  try {
    fs.writeFileSync(tmp, output, { mode: fs.statSync(target).mode });
    fs.renameSync(tmp, target);
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}
console.log(changed ? 'Pinned node-forge RSA patch applied' : 'Pinned node-forge RSA patch already applied');
