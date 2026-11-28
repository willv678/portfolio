// Open-Attorney: a toy courtroom acting out one cross-examination. The witness
// testifies (a speech bubble, ticking along). The visitor's character, at the
// defense bench, slams the desk and points; a callout burst pops; a piece of
// evidence flies across to the stand and the witness's story falls apart. The
// judge brings the gavel down, and the defense celebrates.

import { BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, SphereGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, seg, ease, easeIn, bump, passed } from './kit';
import { makeAvatar } from './avatar';
import { load, DEFAULT, type Avatar } from '../scripts/avatar';
import { sfx } from '../scripts/sound';

const backOut = (x: number) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const C = {
  floor: '#ead9bd', carpet: '#b9c5e8', wood: '#b07a52', dark: '#8c5c3e', top: '#6f4630',
  gold: '#e9b949', paper: '#fbf3dc', ink: '#2b2838', red: '#d8344a', blue: '#3a63b8',
};

export const create = () => createStage((kit) => {
  const { scene, toon, blob } = kit;

  // the courtroom floor, with a runner of carpet down the middle
  const floor = new Mesh(new RoundedBoxGeometry(4.3, 0.08, 2.15, 2, 0.04), toon(C.floor)); floor.position.set(0, -0.04, -0.33);
  const carpet = new Mesh(new BoxGeometry(1.1, 0.012, 1.1), toon(C.carpet)); carpet.position.set(0, 0.004, 0.1);
  scene.add(floor, carpet);

  // ---------- the judge's bench (back, center), the judge, and the gavel ----------
  const wood = toon(C.wood), dark = toon(C.dark), topMat = toon(C.top), gold = toon(C.gold);
  const dais = new Mesh(new RoundedBoxGeometry(1.8, 0.5, 0.7, 2, 0.04), dark); dais.position.set(0, 0.25, -1.02);
  const bench = new Group(); bench.position.set(0, 0, -0.6); scene.add(dais, bench);
  const front = new Mesh(new RoundedBoxGeometry(1.6, 0.86, 0.3, 2, 0.04), wood); front.position.y = 0.43;
  const slab = new Mesh(new RoundedBoxGeometry(1.72, 0.06, 0.5, 2, 0.02), topMat); slab.position.set(0, 0.88, -0.04);
  const panel = new Mesh(new RoundedBoxGeometry(1.2, 0.5, 0.04, 2, 0.02), dark); panel.position.set(0, 0.42, 0.15);
  const seal = new Mesh(new CylinderGeometry(0.15, 0.15, 0.04, 28), gold); seal.rotation.x = Math.PI / 2; seal.position.set(0, 0.43, 0.18);
  bench.add(front, slab, panel, seal);
  const judge = makeAvatar(kit, { ...DEFAULT, skin: 3, head: 1, hair: 7, hairColor: 6, eyes: 1, glasses: 1, shirt: 5, height: 2, build: 3 });
  judge.g.position.set(0, 0.5, -0.92); scene.add(judge.g);
  // the gavel lives in the judge's right hand, held out to the side so it reads
  // in silhouette: the handle carries on from the arm, and the arm does the swing
  judge.right.rotation.y = -0.4;
  const handle = new Mesh(new CylinderGeometry(0.02, 0.02, 0.24, 10), topMat); handle.position.y = -0.38;
  const headGeo = new CylinderGeometry(0.06, 0.06, 0.17, 16); headGeo.rotateZ(Math.PI / 2);
  const headG = new Mesh(headGeo, wood); headG.position.y = -0.5;
  const bandGeo = new CylinderGeometry(0.065, 0.065, 0.04, 16); bandGeo.rotateZ(Math.PI / 2);
  const band = new Mesh(bandGeo, gold); band.position.y = -0.5;
  judge.right.add(handle, headG, band);
  const block = new Mesh(new CylinderGeometry(0.1, 0.11, 0.04, 20), topMat); block.position.set(0.69, 0.93, -0.71);
  scene.add(block);

  // ---------- the defense bench (left), with you behind it ----------
  const defense = new Group(); defense.position.set(-1.38, 0, 0.02); defense.rotation.y = 0.42; scene.add(defense);
  const desk = new Group(); desk.position.z = 0.3; defense.add(desk);
  const deskBody = new Mesh(new RoundedBoxGeometry(0.92, 0.34, 0.3, 2, 0.04), wood); deskBody.position.y = 0.17;
  const deskTop = new Mesh(new RoundedBoxGeometry(1.0, 0.05, 0.4, 2, 0.02), topMat); deskTop.position.y = 0.36;
  desk.add(deskBody, deskTop);
  const seat = new Group(); defense.add(seat);
  let me = makeAvatar(kit, load() ?? DEFAULT);
  seat.add(me.g);
  addEventListener('avatar-change', (e) => {
    seat.clear();
    me = makeAvatar(kit, (e as CustomEvent<Avatar | null>).detail ?? DEFAULT);
    seat.add(me.g);
  });
  const sh1 = blob(1.5, 1.1); sh1.position.set(-1.33, 0.006, 0.17); scene.add(sh1);

  // ---------- the witness stand (right) ----------
  const stand = new Group(); stand.position.set(1.38, 0, 0.02); stand.rotation.y = -0.42; scene.add(stand);
  const box = new Mesh(new RoundedBoxGeometry(0.74, 0.46, 0.1, 2, 0.03), wood); box.position.set(0, 0.23, 0.3);
  const rail = new Mesh(new RoundedBoxGeometry(0.84, 0.05, 0.18, 2, 0.02), topMat); rail.position.set(0, 0.48, 0.3);
  stand.add(box, rail);
  for (const x of [-0.37, 0.37]) {
    const side = new Mesh(new RoundedBoxGeometry(0.1, 0.46, 0.5, 2, 0.03), wood); side.position.set(x, 0.23, 0.05); stand.add(side);
  }
  const witness = makeAvatar(kit, { ...DEFAULT, skin: 0, head: 2, hair: 2, hairColor: 0, eyes: 3, glasses: 2, shirt: 4, height: 1, build: 2 });
  stand.add(witness.g);
  const sh2 = blob(1.4, 1.1); sh2.position.set(1.33, 0.006, 0.17); scene.add(sh2);

  // the witness's speech bubble: three dots that tick along while they testify
  const bubble = new Group(); bubble.position.set(1.25, 1.5, 0.2); scene.add(bubble);
  bubble.add(new Mesh(new RoundedBoxGeometry(0.52, 0.3, 0.05, 3, 0.1), toon('#ffffff')));
  const tail = new Mesh(new ConeGeometry(0.06, 0.14, 4), toon('#ffffff')); tail.position.set(0.1, -0.19, 0); tail.rotation.z = Math.PI + 0.3; bubble.add(tail);
  const dotMat = new MeshBasicMaterial({ color: C.ink });
  const dots = [-0.13, 0, 0.13].map((x) => { const d = new Mesh(new SphereGeometry(0.035, 10, 8), dotMat); d.position.set(x, 0, 0.03); bubble.add(d); return d; });

  // ---------- the callout burst (flat, facing the viewer) ----------
  const star = (r: number, color: string, z: number) => {
    const s = new Shape(), n = 13;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 + 0.2;
      const rr = i % 2 ? r * 0.62 : r * (0.9 + 0.22 * Math.sin(i * 2.3));     // uneven spikes, like a shout
      i ? s.lineTo(Math.cos(a) * rr * 1.25, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr * 1.25, Math.sin(a) * rr);
    }
    const m = new Mesh(new ShapeGeometry(s), new MeshBasicMaterial({ color })); m.position.z = z;
    return m;
  };
  const burst = new Group(); burst.position.set(-0.5, 1.22, 0.7); burst.visible = false; scene.add(burst);
  burst.add(star(0.62, C.ink, -0.02), star(0.55, C.red, -0.01), star(0.42, '#ffffff', 0));
  const bang = new Shape(); bang.moveTo(-0.055, 0.2); bang.lineTo(0.055, 0.2); bang.lineTo(0.03, -0.06); bang.lineTo(-0.03, -0.06); bang.closePath();
  const redMat = new MeshBasicMaterial({ color: C.red });
  const bar = new Mesh(new ShapeGeometry(bang), redMat); bar.position.z = 0.01; bar.rotation.z = -0.14;
  const dot = new Mesh(new CircleGeometry(0.042, 16), redMat); dot.position.set(-0.022, -0.15, 0.01);
  burst.add(bar, dot);

  // ---------- the evidence: a page that starts on your desk ----------
  const page = new Group(); scene.add(page);
  page.add(new Mesh(new RoundedBoxGeometry(0.24, 0.3, 0.02, 2, 0.008), toon(C.paper)));
  const head = new Mesh(new BoxGeometry(0.18, 0.045, 0.004), new MeshBasicMaterial({ color: C.blue })); head.position.set(0, 0.09, 0.012); page.add(head);
  const lineMat = new MeshBasicMaterial({ color: '#b9b2a0' });
  for (const [y, w] of [[0.02, 0.18], [-0.03, 0.18], [-0.08, 0.11]]) {
    const l = new Mesh(new BoxGeometry(w, 0.018, 0.004), lineMat); l.position.set((w - 0.18) / 2, y, 0.012); page.add(l);
  }
  const mark = new Mesh(new CircleGeometry(0.03, 14), redMat); mark.position.set(0.06, -0.085, 0.013); page.add(mark);
  const DESK = new Vector3(0.22, 0.4, 0.3).applyAxisAngle(new Vector3(0, 1, 0), defense.rotation.y).add(defense.position);
  const SHOW = new Vector3(0.8, 1.12, 0.6);

  const sweat = kit.sparkles(5), cheer = kit.sparkles(7);
  const HEAD = new Vector3(1.35, 1.05, 0.15), RAP = new Vector3(0.69, 1.0, -0.7);

  const L = 7.2;
  // the beats
  const SLAM = 1.3, CALL = 1.75, THROW = 2.2, HIT = 2.95, LIFT = 4.2, RAPPED = 4.85, DONE = 6.4;

  return (t, prev) => {
    const u = t % L;
    const reset = 1 - ease(seg(u, DONE, L - 0.1));           // everything settles back before the loop

    // --- the witness: smug, then rattled, then slumped ---
    const talk = u < HIT ? 1 : 0;
    const rattle = u >= HIT ? Math.exp(-(u - HIT) * 1.5) : 0;
    const slump = ease(seg(u, RAPPED, RAPPED + 0.4)) * reset;
    witness.g.position.y = talk * Math.abs(Math.sin(t * 5)) * 0.015 + bump(u, HIT, HIT + 0.35) * 0.16;
    witness.g.rotation.z = Math.sin((u - HIT) * 19) * 0.24 * rattle;
    witness.g.rotation.x = slump * 0.14;
    witness.head.rotation.x = slump * 0.2;
    witness.head.rotation.y = talk * Math.sin(t * 1.3) * 0.2;
    const flail = seg(u, HIT, HIT + 0.12) * (1 - ease(seg(u, RAPPED - 0.4, RAPPED)));
    witness.left.rotation.z = -0.18 - flail * (2.3 + Math.sin(t * 22) * 0.25);
    witness.right.rotation.z = 0.18 + flail * (2.3 - Math.sin(t * 22) * 0.25) + talk * bump(u % 1.3, 0.2, 0.9) * 0.5 * seg(u, 0.2, 0.5);
    witness.blink(t);
    const bub = backOut(seg(u, 0.15, 0.45)) * (1 - seg(u, HIT, HIT + 0.12));
    bubble.visible = bub > 0.01;
    bubble.scale.setScalar(Math.max(0.001, bub));
    bubble.position.y = 1.5 + Math.sin(t * 2.2) * 0.02;
    bubble.rotation.z = u > CALL ? Math.sin(t * 40) * 0.05 * seg(u, CALL, CALL + 0.1) : 0;
    dots.forEach((d, i) => { d.position.y = Math.max(0, Math.sin(t * 6 - i * 0.9)) * 0.035; });

    // --- you: wait, slam the desk, point, and later celebrate ---
    const slam = ease(seg(u, SLAM - 0.12, SLAM)) * (1 - ease(seg(u, RAPPED, RAPPED + 0.25)));
    const point = ease(seg(u, CALL - 0.1, CALL + 0.1)) * (1 - ease(seg(u, LIFT + 0.1, LIFT + 0.5)));
    const yay = ease(seg(u, RAPPED + 0.1, RAPPED + 0.35)) * reset;
    const hop = bump(u, SLAM, SLAM + 0.3) * 0.05 + (yay > 0 ? Math.abs(Math.sin((u - RAPPED) * 6.5)) * 0.1 * yay : 0);
    me.g.position.y = hop;
    me.g.rotation.x = slam * 0.12 * (1 - point * 0.5);
    me.g.rotation.y = point * 0.25 - yay * 0.42;                // turn to the witness; face the viewer to celebrate
    me.left.rotation.x = -0.78 * slam * (1 - yay);
    me.left.rotation.z = -0.18 - yay * (2.4 + Math.sin(t * 13) * 0.15);
    me.right.rotation.x = -0.78 * slam * (1 - point) - point * 0.25;
    me.right.rotation.z = 0.18 + point * (1.32 + Math.sin(t * 30) * 0.03 * (1 - seg(u, CALL, CALL + 0.5))) * (1 - yay) + yay * (2.4 - Math.sin(t * 13) * 0.15);
    me.head.rotation.y = (1 - seg(u, SLAM - 0.3, SLAM)) * 0.3 + (1 - reset) * 0.3;
    me.blink(t);
    desk.position.y = -bump(u, SLAM, SLAM + 0.18) * 0.025;

    // --- the callout ---
    const pop = backOut(seg(u, CALL, CALL + 0.22)) * (1 - easeIn(seg(u, HIT - 0.25, HIT - 0.05)));
    burst.visible = pop > 0.01;
    burst.scale.setScalar(Math.max(0.001, pop));
    burst.rotation.z = Math.sin(t * 38) * 0.05 * (1 - seg(u, CALL, CALL + 0.6));

    // --- the evidence: desk → held up in front of the witness → gone ---
    const fly = u > DONE ? 0 : ease(seg(u, THROW, HIT));
    page.position.lerpVectors(DESK, SHOW, fly);
    page.position.y += Math.sin(Math.PI * fly) * 0.45 + (fly === 1 ? Math.sin(t * 2.6) * 0.02 : 0);
    page.rotation.set(-Math.PI / 2 * (1 - fly), 0, fly < 1 ? fly * Math.PI * 4 + 0.4 * (1 - fly) : 0);
    page.scale.setScalar(Math.max(0.001, (1 + fly * 0.7 + bump(u, HIT, HIT + 0.25) * 0.25) * (1 - ease(seg(u, LIFT + 0.3, RAPPED - 0.1))) + backOut(seg(u, DONE + 0.2, L - 0.2)) * (u > DONE ? 1 : 0)));

    // --- the judge: follows the argument, then rules ---
    const lift = ease(seg(u, LIFT, RAPPED - 0.15)) * (1 - easeIn(seg(u, RAPPED - 0.15, RAPPED)));
    judge.right.rotation.z = 1.5 + 0.95 * lift + bump(u, RAPPED + 0.02, RAPPED + 0.22) * 0.12;
    judge.head.rotation.y = 0.45 - 0.95 * ease(seg(u, CALL, CALL + 0.3)) + 0.95 * ease(seg(u, HIT, HIT + 0.4))
      - 0.45 * ease(seg(u, LIFT, LIFT + 0.4)) + 0.45 * (1 - reset);
    judge.g.position.y = 0.5 + bump(u, RAPPED, RAPPED + 0.2) * 0.02;
    judge.blink(t);
    bench.position.y = -bump(u, RAPPED, RAPPED + 0.15) * 0.015;

    // --- sparkles and sound ---
    if (passed(prev, t, HIT + 0.02, L)) sweat.burst(t, HEAD, ['#9fd0ff', '#d6ecff', '#ffffff']);
    if (passed(prev, t, RAPPED, L)) cheer.burst(t, RAP, ['#f5b70a', '#ffd34d', C.red]);
    sweat.update(t); cheer.update(t);
    if (passed(prev, t, SLAM, L)) kit.sfx(sfx.clunk);
    if (passed(prev, t, CALL, L)) kit.sfx(sfx.pop);
    if (passed(prev, t, HIT, L)) kit.sfx(sfx.nuhuh);
    if (passed(prev, t, RAPPED, L)) { kit.sfx(sfx.clunk); kit.sfx(sfx.ding); }
  };
}, { lookAt: new Vector3(0, 0.74, 0), minSpan: 5.5, minHeight: 2.75, outline: 0.012 });
