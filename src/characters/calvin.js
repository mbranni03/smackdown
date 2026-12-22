// Calvin (Calvin and Hobbes), drawn after Watterson, three-quarters on, measured off his standing and walking panels: a huge round
// head (about as tall as it's wide and as tall as the rest of him, twice as wide as his body, no neck showing) with thin yellow
// spikes up off the crown (a few pointing forward at the front, back at the back) covering the top and back of his head down to the
// big C of his ear, his forehead bare; two tall oval eyes in the front third, a little round nose bumping out past his face, a pink
// cheek and a small smile (or a huge yelling mouth); a tiny boxy red tee with thin black stripes, thin arms, very short black
// trousers and big round white sneakers.
// pose fields (all optional), written facing right and mirrored for face = -1 (Snoopy's, snoopy.js):
//   x, y offsets · sx, sy stretch (from the floor) · rot radians (+ = lean forward, around the middle) · blink 0 (open) … 1 (shut)
//   arm = px (negative = up), or [back, front] · legs = Claw'd's four [dx, dy] foot offsets, back to front: the outer two move his feet
//   swing = radians the arms swing about the shoulders (+ = tip toward facing), or [back, front] · reach = px an arm stretches
//           forward (the front one), or [back, front] (negative = backward) · nod = radians the head tips (+ = chin down)
//   happy = 0 … 1 eyes closed in happy arcs · open = 0 … 1 mouth open (a yell) · squint = eyes shut tight · dizzy = a spiral
//           for each eye · mad = 0 … 1 brows down in a scowl · fist = [back, front] hands balled up (else open, a thumb out)
const CALVIN_SKIN = '#fde3cc', CALVIN_BLUSH = 'rgba(240,120,120,0.4)', CALVIN_HAIR = '#f8d53a', CALVIN_SHIRT = '#d8322c',
  CALVIN_PANTS = '#26232a', CALVIN_SHOE = '#fdfcf7', CALVIN_K = 1; // CALVIN_K: all of him, drawn a size down to fit his box

// his head about the neck (0, 0 = the middle of his collar), facing right, smoothed through like Snoopy's (snoopyHeadPath): a big
// ball, wider than tall, full at the back, the face round down the front to a small chin that sits down over the collar
const CALVIN_HEAD = [[-6, 1], [-12.5, -3], [-16.5, -9], [-17.5, -16], [-16.5, -23.5], [-12.5, -30], [-6, -34], [1.5, -35.5], [9, -34],
  [14.5, -29.5], [17.5, -23], [18.5, -16], [18.3, -9.5], [16.5, -3.5], [12.5, 1], [7, 3], [1, 2.5]];
// the hair: a few tall thin spikes sprouting off his scalp, from above his ear back and up round the crown (leaning back), then up
// and forward at the front; back along the hairline over his temple
const CALVIN_HAIR_PTS = [[-17.3, -15], [-24, -19], [-17.5, -22], [-26, -29], [-15.5, -28], [-20, -38], [-10, -32.5], [-11, -46],
  [-5, -34.5], [-2, -49], [1, -35.5], [7, -47], [7.5, -35], [15, -42], [13, -31], [23, -33], [16.5, -27], [22, -24], [15.8, -23.5],
  [9, -26], [2, -27], [-5, -25.5], [-10.5, -22], [-14, -17]];

function drawCalvin(cx, bottom, pose = {}, face = 1) {
  ctx.save();
  ctx.translate(cx + (pose.x || 0) * face, bottom + (pose.y || 0)); ctx.scale(face * (pose.sx ?? 1) * CALVIN_K, (pose.sy ?? 1) * CALVIN_K);
  ctx.translate(0, -25); ctx.rotate(pose.rot || 0); ctx.translate(0, 25); // origin back at the feet
  ctx.strokeStyle = INK; ctx.lineCap = ctx.lineJoin = 'round';

  const both = v => Array.isArray(v) ? v : [v || 0, v || 0];
  const arm = both(pose.arm), swing = both(pose.swing), reach = Array.isArray(pose.reach) ? pose.reach : [0, pose.reach || 0];
  const fist = both(pose.fist), feet = [pose.legs?.[0] || [0, 0], pose.legs?.[3] || [0, 0]];
  // an arm: a striped short sleeve off the shoulder, then a thin bare arm hanging by his side, swinging about it; reaching swings it
  // out toward level and stretches it. A little hand on the end: open, a thumb out, or balled into a fist
  const drawArm = i => {
    const s = i ? 1 : -1, r = reach[i], t = Math.min(1, Math.abs(r) / 14), len = 13 + 0.6 * Math.abs(r);
    let dx = s * 0.1 * (1 - t) + Math.sign(r) * t, dy = 1 - 1.02 * t; const d = Math.hypot(dx, dy); dx /= d; dy /= d;
    ctx.save(); ctx.translate(i ? 6 : -6.5, -23 + arm[i]); ctx.rotate(-swing[i]);
    calvinLimb(0, 0, dx * len, dy * len, 1.8, CALVIN_SKIN, 1.7);
    ctx.save(); ctx.rotate(Math.atan2(dy, dx)); // the sleeve: a short striped tube, round at the cuff
    ctx.beginPath(); ctx.moveTo(-2.5, -4); ctx.lineTo(5.5, -3.5); ctx.quadraticCurveTo(7, 0, 5.5, 3.5); ctx.lineTo(-2.5, 4); ctx.closePath();
    calvinStripes(-4, -5, 14, 10); ctx.lineWidth = 1.8; ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(dx * (len + 1.5), dy * (len + 1.5)); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2); ctx.fillStyle = CALVIN_SKIN; ctx.lineWidth = 1.6;
    if (fist[i]) { ctx.beginPath(); ctx.ellipse(0, 0.5, 3.2, 3, 0, 0, 6.28); ctx.fill(); ctx.stroke(); line(-1.5, 1.5, 1.8, 1.5, 0.1, 1); }
    else { // a mitten of a hand, the thumb off its front
      ctx.beginPath(); ctx.ellipse(0, 1, 2.7, 3.5, 0, 0, 6.28); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-s * 2.5, -0.3, 1.1, 1.9, s * 0.5, 0, 6.28); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  };
  // a leg: a short black trouser leg down from the hip to a big round sneaker, toes forward
  const drawLeg = i => {
    const hx = i ? 3.5 : -3.5, [fx, fy] = feet[i], ax = hx + fx, ay = -4.5 + fy;
    calvinLimb(hx, -8, ax, ay, 3.5, CALVIN_PANTS, 1.8);
    ctx.save(); ctx.translate(ax, ay); // the sneaker: high round toe, a flat sole, a couple of laces
    ctx.fillStyle = CALVIN_SHOE; ctx.beginPath(); ctx.moveTo(-4.5, 4.5); ctx.lineTo(-4.8, -1); ctx.quadraticCurveTo(-4.5, -4, -1, -4);
    ctx.quadraticCurveTo(3, -3.8, 6, -1.8); ctx.bezierCurveTo(10, 0, 10.5, 4.5, 8, 4.5); ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.8; ctx.stroke();
    ctx.lineWidth = 1.2; line(-4.5, 2.8, 9.6, 2.8, 0.15, 1); // the sole
    line(0.5, -3.2, 3.2, -1.8, 0.15, 1); line(2.4, -3.2, 1.6, -1.2, 0.1, 1); // laces
    ctx.restore();
  };

  drawArm(0); // the back arm, behind him
  drawLeg(0); drawLeg(1);
  // trousers up under his tee, the tee over them: boxy from round shoulders, straight down to its hem
  ctx.fillStyle = CALVIN_PANTS; ctx.beginPath(); ctx.roundRect(-8, -13, 16, 6, 3); ctx.fill(); ctx.lineWidth = 1.8; ctx.stroke();
  const shirt = () => { ctx.beginPath(); ctx.moveTo(-5, -28); ctx.quadraticCurveTo(-9, -28, -9.3, -24); ctx.lineTo(-9.8, -10);
    ctx.quadraticCurveTo(0, -8.8, 9.8, -10); ctx.lineTo(9.3, -24); ctx.quadraticCurveTo(9, -28, 5, -28); ctx.closePath(); };
  shirt(); calvinStripes(-11, -29, 22, 20); ctx.lineWidth = 2.2; shirt(); ctx.stroke();

  const up = Math.abs(swing[1]) > 1.1; // the front arm: over his tee, his chin over its shoulder; raised, over his head
  if (!up) drawArm(1);
  ctx.save(); ctx.translate(0.5, -28); ctx.rotate(pose.nod || 0); // no neck: his chin sits down over the collar
  calvinHead(pose);
  ctx.restore();
  if (up) drawArm(1);
  ctx.restore();
}

// a limb from x0, y0 to x1, y1, r thick, round at both ends, filled col
function calvinLimb(x0, y0, x1, y1, r, col, lw) {
  const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); ctx.arc(l, 0, r, -Math.PI / 2, Math.PI / 2); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = lw; ctx.stroke();
  ctx.restore();
}
// fill the current path red, thin black stripes across it (x, y, w, h: a box round it, in the current frame)
function calvinStripes(x, y, w, h) {
  ctx.save(); ctx.fillStyle = CALVIN_SHIRT; ctx.fill(); ctx.clip();
  ctx.fillStyle = INK; for (let sy = y + 2; sy < y + h; sy += 4.2) ctx.fillRect(x, sy, w, 1.5);
  ctx.restore();
}

// his head in the collar's frame: the face, the ear, the hair over the top of it
function calvinHead(pose) {
  ctx.fillStyle = CALVIN_SKIN; snoopyHeadPath(false, CALVIN_HEAD); ctx.fill(); ctx.lineWidth = 2.3; ctx.stroke();
  ctx.fillStyle = CALVIN_BLUSH; ctx.beginPath(); ctx.ellipse(13, -5.5, 3.4, 2.3, 0, 0, 6.28); ctx.fill(); // his cheek
  // the nose: a little round bump out past the front of his face
  ctx.fillStyle = CALVIN_SKIN; ctx.beginPath(); ctx.ellipse(18.4, -10.5, 2.4, 2.2, 0, 0, 6.28); ctx.fill(); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.arc(18.4, -10.5, 2.4, -1.7, 1.9); ctx.stroke();
  // the ear: a big C out past the back of his head, a curl inside it
  ctx.beginPath(); ctx.ellipse(-16.5, -11, 4, 5.4, -0.1, 0, 6.28); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
  ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(-16, -11, 2.3, -1.3, 1.9); ctx.stroke();
  // eyes: two tall ovals, a line when blinking, happy arcs, squeezed shut, or dizzy spirals
  ctx.lineWidth = 1.6;
  for (const [ex, k] of [[8.6, 0.85], [14.3, 1]]) { // (the far one a touch smaller, turned away)
    if (pose.dizzy != null) {
      ctx.lineWidth = 1.1; ctx.beginPath();
      for (let a = 0; a <= 4 * Math.PI; a += 0.4) { const r = 2.8 * a / (4 * Math.PI), q = a + pose.dizzy * 6.28; ctx.lineTo(ex + Math.cos(q) * r, -13 + Math.sin(q) * r); }
      ctx.stroke();
    } else if (pose.squint) { ctx.beginPath(); ctx.moveTo(ex - 2, -15.2); ctx.lineTo(ex + 1, -13); ctx.lineTo(ex - 2, -11); ctx.stroke(); }
    else if (pose.happy > 0.5) { ctx.beginPath(); ctx.arc(ex, -11.8, 2.2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex, -13, 1.6 * k, Math.max(0.4, 3 * k * (1 - (pose.blink || 0))), 0, 0, 6.28); ctx.fill(); }
  }
  if (pose.mad > 0.05) { ctx.lineWidth = 1.8; const m = pose.mad * 2; line(5, -19 + m * 0.2, 10, -17.5 + m, 0.1, 1); line(17.2, -19 + m * 0.2, 12.2, -17.5 + m, 0.1, 1); } // brows down
  // the mouth: a small smile under his nose, or dropped open into a big yelling D, his tongue in the bottom of it
  const open = pose.open || 0;
  if (open > 0.05) {
    const mouth = () => { ctx.beginPath(); ctx.moveTo(6.5, -6); ctx.quadraticCurveTo(12, -7, 17.5, -6); ctx.quadraticCurveTo(18, 1 + 2 * open, 13, -1 + 6 * open); ctx.quadraticCurveTo(7.5, -1 + 5 * open, 6.5, -6); };
    ctx.fillStyle = '#4a1f22'; mouth(); ctx.fill();
    ctx.save(); mouth(); ctx.clip(); ctx.fillStyle = '#e8737a'; ctx.beginPath(); ctx.ellipse(12, 0 + 5 * open, 4.5, 2.8, 0, 0, 6.28); ctx.fill(); ctx.restore();
    ctx.lineWidth = 1.8; mouth(); ctx.stroke();
  } else {
    const h = pose.happy || 0; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(9, -4.6); ctx.quadraticCurveTo(12.5, -2.2 - h, 16, -4.6); ctx.stroke();
  }
  // the hair, over the top: yellow, a few ink strokes up along the spikes
  ctx.fillStyle = CALVIN_HAIR; path(CALVIN_HAIR_PTS); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
  ctx.lineWidth = 1; for (const [x0, y0, x1, y1] of [[-1.5, -33, -1.8, -43], [4.5, -32, 6, -41], [-7, -31, -9.5, -40], [12, -29, 14.5, -36], [-14, -24, -21, -27.5], [-13, -28, -17, -34]]) line(x0, y0, x1, y1, 0.15, 1);
}

// his select screen logo, in a 28 x 28 box: his head on a shirt-red disc
function calvinLogo() {
  ctx.fillStyle = CALVIN_SHIRT; ctx.beginPath(); ctx.arc(14, 14, 14, 0, 6.28); ctx.fill();
  ctx.save(); ctx.translate(14.7, 24.1); ctx.scale(0.44, 0.44); ctx.strokeStyle = INK; ctx.lineCap = ctx.lineJoin = 'round';
  calvinHead({});
  ctx.restore();
}
