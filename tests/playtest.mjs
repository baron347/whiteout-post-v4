// Headless full-flow playtest: runs the game's inline script in a stubbed
// canvas/DOM, then flies checklist -> stages -> radio -> rescue -> debrief ->
// hangar -> next sortie, and checks every headline count. Static imports only.
import { readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'game/index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
assert.ok(!/https?:\/\//.test(script), 'game script must load nothing over the network');

const gradient = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => (k === 'createLinearGradient' || k === 'createRadialGradient')
    ? () => gradient : (typeof t[k] !== 'undefined' ? t[k] : () => {}),
  set: () => true,
});
const canvasStub = {
  width: 1280, height: 720, style: {},
  getContext: () => ctxStub,
  addEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
};
const sandbox = {
  console, URLSearchParams,
  document: { getElementById: () => canvasStub },
  location: { search: '' },
  innerWidth: 1280, innerHeight: 720,
  addEventListener() {},
  requestAnimationFrame() {},
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(script, sandbox);
const api = sandbox.__WP__;
assert.ok(api, 'game exposes its playtest API');

/* headline numbers are real */
assert.equal(api.SORTIES.length, 12, '12 sorties');
assert.equal(api.STAGES.length, 36, '36 stages');
assert.equal(api.FRONTS.length, 5, '5 storm fronts');
assert.equal(api.REFITS.length, 24, '24 refits');
assert.equal(api.FEATS.length, 28, '28 feats');
assert.equal(api.STATIONS.length, 10, '10 stations');
for (const s of api.STAGES) {
  assert.ok(s.name && s.weather && s.cargo && s.dist > 0 && s.kg > 0, 'stage fields: ' + s.name);
}

/* render every screen without error */
for (const draw of [api.drawChase, api.drawCockpit, api.drawHangar, api.drawDebrief]) draw(3.25);

/* full flow: checklist -> fly -> radio -> rescue -> stages -> debrief */
api.resetSortie(0);
assert.equal(api.S.phase, 'checklist');
for (let i = 0; i < api.CHECKLIST.length; i++) api.press('Space');
assert.equal(api.S.phase, 'flying', 'checklist complete -> flying');
api.S.throttle = 0.95;
for (let i = 0; i < 600; i++) api.tick(1 / 60);
assert.ok(api.S.fuel < 100, 'fuel burns');
assert.ok(api.S.distLeft < api.STAGES[0].dist, 'distance closes');
api.openRadio();
assert.equal(api.S.phase, 'radio');
const trustBefore = api.STATIONS[1].trust;
api.chooseRadio(0);
assert.equal(api.S.phase, 'flying');
assert.ok(api.STATIONS[1].trust >= trustBefore, 'pressing on earns trust');
api.startRescue('hoist');
for (let i = 0; i < 8 && api.S.phase === 'rescue'; i++) api.press('Space');
assert.equal(api.S.phase, 'flying', 'hoist rescue completes');
api.S.ice = 60; api.deIce();
assert.ok(api.S.ice < 60, 'de-ice sheds ice');
api.finishStage();                       /* -> radio for stage 2 */
if (api.S.phase === 'radio') api.chooseRadio(1);
api.finishStage();                       /* -> radio for stage 3 */
if (api.S.phase === 'radio') api.chooseRadio(2);
api.finishStage();                       /* -> debrief */
assert.equal(api.S.phase, 'debrief');
assert.ok(['S', 'A', 'B', 'C', 'D'].includes(api.S.grade), 'grade awarded: ' + api.S.grade);
assert.ok(api.S.log.length >= 5, 'flight recorder logbook has entries');

/* hangar: buy a refit, repair, fly the next sortie */
api.S.screen = 'hangar'; api.drawHangar(5);
api.S.credits = 2000;
const creditsBefore = api.S.credits;
assert.equal(api.buyRefit(0), true, 'refit purchase works');
assert.ok(api.REFITS[0].owned && api.S.credits < creditsBefore, 'credits spent');
api.S.damage.wing = 40; api.repairAll();
assert.equal(api.S.damage.wing, 0, 'repair clears damage');
api.nextSortie();
assert.equal(api.S.sortie, 1, 'advanced to sortie 2');
assert.equal(api.S.phase, 'checklist');

/* demo presets render all four screenshot screens */
for (let n = 1; n <= 4; n++) {
  api.demoSetup(n);
  [api.drawChase, api.drawCockpit, api.drawHangar, api.drawDebrief][n - 1](7.5);
}

/* screenshots: real JPEGs, 1280x720, <= 256 KiB */
for (let n = 1; n <= 4; n++) {
  const p = join(root, 'screenshots', n + '.jpg');
  const b = readFileSync(p);
  assert.equal(b[0], 0xff); assert.equal(b[1], 0xd8);
  assert.ok(statSync(p).size <= 262144, n + '.jpg <= 256 KiB');
  let w = 0, h = 0;
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xff) break;
    const marker = b[i + 1], len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) { h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break; }
    i += 2 + len;
  }
  assert.equal(w, 1280, n + '.jpg width'); assert.equal(h, 720, n + '.jpg height');
}
console.log('PLAYTEST PASS — 12 sorties/36 stages/5 fronts/24 refits/28 feats/10 stations, ' +
  'full flow 0 errors, score ' + api.S.score + ', grade ' + api.S.grade);
