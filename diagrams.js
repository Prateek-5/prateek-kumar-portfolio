(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function pal() {
    return { ink: css('--ink'), accent: css('--accent'), mark: css('--mark'), ship: css('--ship'), design: css('--design'),
      card: css('--card'), accentSoft: css('--accent-soft'), shipBg: css('--ship-bg'), designBg: css('--design-bg'), muted: css('--muted') };
  }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Hand-drawn strokes through rough.js when it loads, plain SVG shapes if it does not.
  function Canvas(svg, p) {
    svg.textContent = '';
    var rc = window.rough ? window.rough.svg(svg) : null;
    var seed = 11;
    var c = {};
    c.line = function (x1, y1, x2, y2, o) {
      o = o || {};
      if (rc) svg.appendChild(rc.line(x1, y1, x2, y2, { stroke: o.stroke || p.ink, strokeWidth: o.sw || 1.8, roughness: 1.2, bowing: 1, seed: seed++, strokeLineDash: o.dash }));
      else el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: o.stroke || p.ink, 'stroke-width': o.sw || 1.8, 'stroke-dasharray': o.dash ? o.dash.join(' ') : '' }, svg);
    };
    c.path = function (d, o) {
      o = o || {};
      if (rc) svg.appendChild(rc.path(d, { stroke: o.stroke || p.ink, strokeWidth: o.sw || 1.8, roughness: 1.1, bowing: 1, seed: seed++, strokeLineDash: o.dash, fill: 'none' }));
      else el('path', { d: d, fill: 'none', stroke: o.stroke || p.ink, 'stroke-width': o.sw || 1.8, 'stroke-dasharray': o.dash ? o.dash.join(' ') : '' }, svg);
    };
    c.head = function (x, y, ang, o) {
      var L = 12, a = 0.5;
      c.line(x, y, x - L * Math.cos(ang - a), y - L * Math.sin(ang - a), o);
      c.line(x, y, x - L * Math.cos(ang + a), y - L * Math.sin(ang + a), o);
    };
    c.arrow = function (x1, y1, x2, y2, o) {
      c.line(x1, y1, x2, y2, o);
      c.head(x2, y2, Math.atan2(y2 - y1, x2 - x1), o);
    };
    c.text = function (s, x, y, size, color, anchor, weight) {
      var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'middle', 'font-size': size, fill: color || p.ink }, svg);
      t.style.fontFamily = 'var(--font-sketch)';
      if (weight) t.style.fontWeight = weight;
      t.textContent = s;
    };
    c.bar = function (x, y, w, h, color) {
      el('rect', { x: x, y: y, width: w, height: h, fill: color, 'fill-opacity': 0.25 }, svg);
      if (rc) svg.appendChild(rc.rectangle(x, y, w, h, { stroke: color, strokeWidth: 1.8, roughness: 1.2, bowing: 1, seed: seed++, fill: 'none' }));
      else el('rect', { x: x, y: y, width: w, height: h, fill: 'none', stroke: color, 'stroke-width': 1.8 }, svg);
    };
    c.box = function (x, y, w, h, title, sub, kind) {
      var bg = p.card, st = p.ink, sw = 1.8;
      if (kind === 'undo') { bg = p.accentSoft; st = p.accent; }
      if (kind === 'pivot') { bg = p.designBg; st = p.design; sw = 2.4; }
      if (kind === 'go') { bg = p.shipBg; st = p.ship; }
      if (kind === 'bad') { bg = 'none'; st = p.mark; sw = 2.2; }
      el('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: bg }, svg);
      if (rc) svg.appendChild(rc.rectangle(x, y, w, h, { stroke: st, strokeWidth: sw, roughness: 1.5, bowing: 1.3, seed: seed++, fill: 'none' }));
      else el('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: 'none', stroke: st, 'stroke-width': sw }, svg);
      var tc = kind === 'bad' ? p.mark : p.ink;
      if (sub) { c.text(title, x + w / 2, y + h / 2 - 2, 18, tc, 'middle', 700); c.text(sub, x + w / 2, y + h / 2 + 17, 13.5, p.muted); }
      else c.text(title, x + w / 2, y + h / 2 + 6, 18, tc, 'middle', 700);
    };
    return c;
  }

  function saga(svg, p) {
    var c = Canvas(svg, p), y = 90, h = 60;
    c.box(8, y, 108, h, '1 Validate', 'basket, rate');
    c.box(144, y, 100, h, '2 Coins', 'undo: reverse', 'undo');
    c.box(272, y, 112, h, '3 Gift card', 'undo: cancel', 'undo');
    c.box(412, y, 100, h, '4 Gold', 'undo: refund', 'undo');
    c.box(540, 84, 124, 72, '5 Gateway', 'the pivot', 'pivot');
    c.box(692, y, 84, h, '6 Place', 'retry', 'go');
    c.box(804, y, 84, h, '7 Notify', 'retry', 'go');
    [[116, 144], [244, 272], [384, 412], [512, 540], [664, 692], [776, 804]].forEach(function (s) { c.arrow(s[0] + 3, 120, s[1] - 4, 120); });
    c.path('M602 162 C 602 238, 194 238, 194 158', { stroke: p.mark, dash: [7, 6] });
    c.head(194, 158, -Math.PI / 2, { stroke: p.mark });
    c.text('gateway fails: undo 4, 3, 2 in reverse', 398, 262, 16, p.mark);
    c.text('reversible, cheapest first', 328, 40, 16, p.accent);
    c.line(144, 54, 512, 54, { stroke: p.accent, sw: 1.5 }); c.line(144, 48, 144, 60, { stroke: p.accent, sw: 1.5 }); c.line(512, 48, 512, 60, { stroke: p.accent, sw: 1.5 });
    c.text('forward only', 790, 40, 16, p.ship);
    c.line(692, 54, 888, 54, { stroke: p.ship, sw: 1.5 }); c.line(692, 48, 692, 60, { stroke: p.ship, sw: 1.5 }); c.line(888, 48, 888, 60, { stroke: p.ship, sw: 1.5 });
  }

  function unknown(svg, p) {
    var c = Canvas(svg, p);
    c.box(8, 84, 150, 60, 'Call provider', 'same reference');
    c.box(196, 84, 170, 60, 'Timeout', 'result unknown', 'pivot');
    c.box(404, 84, 190, 60, 'Ask for status', 'by our reference');
    c.box(650, 22, 242, 64, 'It happened', 'mark done, continue', 'go');
    c.box(650, 142, 242, 64, 'Never saw it', 'retry, same reference', 'undo');
    c.arrow(162, 114, 192, 114); c.arrow(370, 114, 400, 114);
    c.arrow(598, 100, 646, 62); c.arrow(598, 128, 646, 170);
    c.text('never: assume it failed', 281, 178, 16, p.mark);
    c.line(206, 188, 356, 188, { stroke: p.mark, sw: 1.4 });
  }

  function flag(svg, p) {
    var c = Canvas(svg, p);
    c.box(8, 104, 120, 60, 'App', 'sends flag');
    c.box(196, 12, 160, 50, 'Server flag', 'stage variable');
    c.box(196, 96, 160, 76, 'Flag gate', 'do both agree?', 'pivot');
    c.arrow(132, 134, 192, 134); c.arrow(276, 66, 276, 92);
    c.box(470, 20, 190, 54, 'Existing provider', 'flags agree: off');
    c.box(470, 108, 190, 54, 'New provider', 'flags agree: on', 'go');
    c.box(470, 196, 190, 54, 'HTTP 410', 'flags disagree', 'bad');
    c.arrow(360, 116, 466, 52); c.arrow(360, 134, 466, 134); c.arrow(360, 152, 466, 220);
    c.box(704, 108, 188, 54, 'Provider API', 'signed, encrypted', 'go');
    c.arrow(664, 135, 700, 135);
    c.text('old builds send no header and pass through', 8, 232, 15, p.muted, 'start');
  }

  function herd(svg, p) {
    var c = Canvas(svg, p);
    c.box(8, 14, 130, 54, 'Request A', 'token expired');
    c.box(8, 98, 130, 54, 'Request B', 'token expired');
    c.box(8, 182, 130, 54, 'Request C', 'token expired');
    c.box(196, 84, 180, 84, 'Per-user lock', 'conditional write + TTL', 'pivot');
    c.arrow(142, 41, 192, 104); c.arrow(142, 125, 192, 126); c.arrow(142, 209, 192, 150);
    c.box(450, 14, 200, 58, 'Winner', 'refreshes once', 'go');
    c.box(450, 178, 200, 58, 'Everyone else', 'short retry, re-read', 'undo');
    c.arrow(380, 108, 446, 52); c.arrow(380, 144, 446, 198);
    c.box(704, 14, 188, 58, 'Identity provider', 'one call, not N');
    c.box(704, 96, 188, 58, 'Token store', 'new token written');
    c.arrow(654, 43, 700, 43); c.arrow(600, 76, 720, 94);
    c.arrow(654, 206, 760, 158);
    c.text('re-read', 735, 192, 15, p.muted);
  }

  function dreamlist(svg, p) {
    var c = Canvas(svg, p);
    c.box(8, 30, 90, 56, 'App');
    c.box(130, 30, 130, 56, 'API Lambda', 'controller, service');
    c.box(300, 30, 190, 56, 'Repository', 'adapter interface');
    c.box(540, 30, 200, 56, 'Aurora Postgres', 'via RDS Proxy', 'go');
    c.box(770, 30, 122, 56, 'DynamoDB', 'membership cache');
    c.arrow(102, 58, 126, 58); c.arrow(264, 58, 296, 58); c.arrow(494, 58, 536, 58);
    c.path('M195 30 C 195 6, 830 6, 830 26', { dash: [6, 5], stroke: p.muted, sw: 1.4 });
    c.head(830, 28, Math.PI / 2, { stroke: p.muted, sw: 1.4 });
    c.box(130, 140, 130, 56, 'SQS', 'likes, views', 'undo');
    c.box(300, 140, 190, 56, 'Batch consumer', 'grouped by action', 'undo');
    c.arrow(195, 90, 195, 136); c.arrow(264, 168, 296, 168);
    c.arrow(490, 158, 600, 90);
    c.text('async writes', 336, 122, 15, p.muted);
    c.box(300, 236, 190, 56, 'Ranking job', 'every 3 hours', 'pivot');
    c.box(540, 236, 200, 56, 'Rankings snapshot', 'what explore reads', 'go');
    c.arrow(494, 264, 536, 264);
    c.arrow(640, 232, 640, 90, { dash: [6, 5], stroke: p.muted, sw: 1.4 });
    c.text('same database', 690, 170, 15, p.muted, 'start');
  }

  function content(svg, p) {
    var c = Canvas(svg, p);
    c.box(8, 26, 130, 56, 'Publish', 'editor action');
    c.box(180, 26, 190, 56, 'Change detector', 'event, small worker');
    c.box(420, 26, 190, 56, 'Version marker', 'one small item', 'pivot');
    c.arrow(142, 54, 176, 54); c.arrow(374, 54, 416, 54);
    c.box(8, 150, 170, 56, 'App', 'sends last version');
    c.box(420, 150, 190, 56, 'Content API', 'compares versions');
    c.arrow(182, 178, 416, 178); c.text('If-None-Match', 300, 168, 15, p.muted);
    c.arrow(515, 146, 515, 88); c.text('read', 545, 122, 15, p.muted, 'start');
    c.box(670, 110, 222, 56, '304, no body', 'cached copy is current', 'go');
    c.box(670, 184, 222, 56, '200, new version', 'refetch and store', 'undo');
    c.arrow(614, 170, 666, 142); c.arrow(614, 190, 666, 210);
  }

  function states(svg, p) {
    var c = Canvas(svg, p);
    c.text('every arrow is a conditional write: expected state and version, or it does nothing', 450, 36, 17, p.accent);
    c.box(8, 90, 116, 56, 'Created');
    c.box(160, 90, 150, 56, 'Held', 'tenders redeemed', 'undo');
    c.box(346, 90, 150, 56, 'At gateway', 'the pivot', 'pivot');
    c.box(532, 90, 100, 56, 'Paid');
    c.box(668, 90, 110, 56, 'Placed', null, 'go');
    c.arrow(128, 118, 156, 118); c.arrow(314, 118, 342, 118); c.arrow(500, 118, 528, 118); c.arrow(636, 118, 664, 118);
    c.box(346, 190, 150, 56, 'Failed', null, 'bad');
    c.box(532, 190, 150, 56, 'Refunding', 'per tender', 'undo');
    c.box(718, 190, 150, 56, 'Refunded', null, 'go');
    c.arrow(500, 218, 528, 218); c.arrow(686, 218, 714, 218);
    c.arrow(235, 150, 342, 212); c.text('declined', 262, 188, 15, p.muted);
    c.arrow(421, 150, 421, 186); c.text('failed or timed out', 432, 172, 15, p.muted, 'start');
    c.text('placement is retried, never refunded', 723, 172, 15, p.ship);
  }

  function recon(svg, p) {
    var c = Canvas(svg, p);
    c.box(8, 90, 150, 56, 'Order created', 'awaiting gateway');
    c.box(196, 90, 160, 56, 'Delayed message', 'about 12 minutes', 'undo');
    c.box(394, 90, 150, 56, 'Reconciler', 'loads the order');
    c.box(582, 90, 154, 56, 'Ask gateway', 'paid and captured?', 'pivot');
    c.box(770, 24, 122, 56, 'Paid', 'place order', 'go');
    c.box(770, 156, 122, 56, 'Not paid', 'undo tenders', 'undo');
    c.arrow(162, 118, 192, 118); c.arrow(360, 118, 390, 118); c.arrow(548, 118, 578, 118);
    c.arrow(740, 104, 766, 62); c.arrow(740, 132, 766, 176);
    c.text('user may close the app here', 83, 172, 15, p.mark);
    c.text('order already moved on? do nothing', 469, 172, 15, p.muted);
  }

  function backoff(svg, p) {
    var c = Canvas(svg, p);
    // panel 1: fixed wait
    c.text('Fixed wait: every waiter retries at the same instant', 60, 30, 19, p.mark, 'start', 700);
    c.line(60, 150, 880, 150); c.head(880, 150, 0);
    c.line(60, 84, 880, 84, { stroke: p.mark, sw: 1.4, dash: [8, 6] });
    c.text('what the store can take', 880, 76, 14, p.muted, 'end');
    [[190, 'retry 1'], [430, 'retry 2'], [670, 'retry 3']].forEach(function (w) {
      c.bar(w[0], 46, 38, 104, p.mark);
      c.text('spike', w[0] + 19, 40, 15, p.mark);
      c.text(w[1], w[0] + 19, 172, 14, p.muted);
    });
    // panel 2: exponential backoff with jitter
    c.text('Exponential backoff with jitter: retries spread out', 60, 224, 19, p.ship, 'start', 700);
    c.text('wait = random(0, min(cap, base × 2^attempt))', 60, 250, 15, p.muted, 'start');
    c.line(60, 330, 880, 330); c.head(880, 330, 0);
    c.line(60, 286, 880, 286, { stroke: p.mark, sw: 1.4, dash: [8, 6] });
    c.text('what the store can take', 880, 278, 14, p.muted, 'end');
    var rounds = [
      { label: 'round 1', xs: [118, 142, 170], hs: [26, 22, 28] },
      { label: 'round 2', xs: [262, 314, 372], hs: [24, 28, 22] },
      { label: 'round 3', xs: [470, 538, 604, 690], hs: [22, 26, 24, 20] },
      { label: 'round 4', xs: [760, 826], hs: [24, 22] }
    ];
    rounds.forEach(function (r) {
      r.xs.forEach(function (x, i) { c.bar(x, 330 - r.hs[i], 16, r.hs[i], p.ship); });
      var mid = (r.xs[0] + r.xs[r.xs.length - 1] + 16) / 2;
      c.text(r.label, mid, 352, 14, p.muted);
    });
  }

  function split(svg, p) {
    var c = Canvas(svg, p);
    c.text('one order, ₹1,00,000, paid four ways', 450, 30, 19, p.accent, 'middle', 700);
    c.box(20, 50, 190, 60, 'Coins', '₹20,000', 'undo');
    c.box(244, 50, 190, 60, 'Gift card', '₹10,000', 'undo');
    c.box(468, 50, 190, 60, 'Gold', '₹30,000', 'undo');
    c.box(692, 50, 190, 60, 'Gateway', '₹40,000', 'pivot');
    c.arrow(787, 114, 787, 156, { stroke: p.mark });
    c.box(692, 160, 190, 56, 'Card fails', 'at the last second', 'bad');
    c.line(688, 188, 115, 188, { stroke: p.mark, dash: [7, 6] });
    [563, 339, 115].forEach(function (x) { c.arrow(x, 188, x, 116, { stroke: p.mark, dash: [7, 6] }); });
    c.text('undo in reverse: gold, gift card, coins', 400, 214, 16, p.mark);
    c.text('Customer gets ₹60,000 of value back. No order exists.', 450, 266, 20, p.ship, 'middle', 700);
  }

  function model(svg, p) {
    var c = Canvas(svg, p);
    c.box(20, 130, 210, 70, 'dreamlists', 'public or private, moderated', 'go');
    c.box(300, 40, 210, 62, 'dreamlist_items', 'one row per list and product');
    c.box(600, 10, 250, 56, 'item_likes', 'one row per item and user', 'undo');
    c.box(600, 90, 250, 56, 'item_model_images', 'images shown per item');
    c.box(300, 176, 210, 62, 'daily_metrics', 'views, clicks, adds per day');
    c.box(300, 268, 210, 62, 'rankings', 'snapshot per module', 'pivot');
    c.box(20, 268, 230, 62, 'user_wishlist_products', 'synced from the older wishlist');
    c.arrow(234, 150, 296, 84); c.text('1 : many', 262, 106, 14, p.muted);
    c.arrow(514, 66, 596, 40); c.arrow(514, 84, 596, 112);
    c.arrow(234, 184, 296, 204); c.arrow(190, 204, 296, 290);
    c.text('unique keys make a repeated write harmless', 600, 196, 16, p.ship, 'start', 700);
    c.text('likes, items and daily metrics all carry one', 600, 218, 14, p.muted, 'start');
  }

  function like(svg, p) {
    var c = Canvas(svg, p);
    c.box(8, 40, 108, 60, 'Tap like');
    c.box(148, 40, 134, 60, 'API', 'validates, replies', 'go');
    c.box(314, 40, 100, 60, 'SQS', 'queued', 'undo');
    c.box(446, 40, 150, 60, 'Consumer', 'groups by action', 'undo');
    c.box(628, 40, 130, 60, 'Aurora', 'unique key');
    c.box(790, 40, 102, 60, 'Ranking', 'every 3 hours', 'pivot');
    [[116, 148], [282, 314], [414, 446], [596, 628], [758, 790]].forEach(function (s) { c.arrow(s[0] + 3, 70, s[1] - 4, 70); });
    c.text('the user waits only for this', 215, 130, 15, p.ship);
    c.text('a repeat is rejected, not duplicated', 693, 130, 15, p.ship);
    c.text('batches: one slow action type does not stall the rest', 520, 28, 15, p.muted);
  }

  function cas(svg, p) {
    var c = Canvas(svg, p);
    c.text('Check, then act: both callers see "not done yet"', 60, 28, 19, p.mark, 'start', 700);
    c.text('A', 40, 74, 20, p.muted); c.text('B', 40, 130, 20, p.muted);
    c.box(80, 48, 130, 44, 'read: none');
    c.box(440, 48, 110, 44, 'send', null, 'bad');
    c.box(200, 104, 130, 44, 'read: none');
    c.box(560, 104, 110, 44, 'send', null, 'bad');
    c.arrow(214, 70, 436, 70); c.arrow(334, 126, 556, 126);
    c.text('sent twice', 700, 100, 22, p.mark, 'start', 700);

    c.text('acquire: one atomic claim, one winner', 60, 204, 19, p.ship, 'start', 700);
    c.text('A', 40, 250, 20, p.muted); c.text('B', 40, 320, 20, p.muted);
    c.box(80, 226, 150, 44, 'acquire: WON', null, 'go');
    c.box(330, 226, 110, 44, 'send');
    c.box(480, 226, 100, 44, 'save');
    c.arrow(234, 248, 326, 248); c.arrow(444, 248, 476, 248);
    c.box(200, 296, 160, 44, 'acquire: LOST', null, 'undo');
    c.box(400, 296, 140, 44, 'wait, poll', null, 'undo');
    c.box(580, 296, 160, 44, 'same result', null, 'go');
    c.arrow(364, 318, 396, 318); c.arrow(544, 318, 576, 318);
    c.arrow(530, 274, 650, 292, { dash: [6, 5], stroke: p.muted });
    c.text('sent once', 770, 252, 22, p.ship, 'start', 700);
  }

  function lifecycle(svg, p) {
    var c = Canvas(svg, p);
    c.box(8, 40, 100, 56, 'call');
    c.box(150, 40, 114, 56, 'get(key)');
    c.box(302, 36, 134, 64, 'completed?', null, 'pivot');
    c.box(480, 40, 160, 56, 'return stored', 'no work repeated', 'go');
    c.box(302, 150, 134, 56, 'acquire', 'atomic claim');
    c.box(480, 150, 144, 56, 'run action', 'only the winner', 'undo');
    c.box(680, 100, 212, 56, 'save, return value', null, 'go');
    c.box(680, 196, 212, 56, 'release, rethrow', 'failure not cached', 'bad');
    c.box(302, 244, 160, 52, 'poll for result', 'every 50 ms', 'undo');
    c.arrow(112, 68, 146, 68); c.arrow(268, 68, 298, 68); c.arrow(440, 68, 476, 68); c.text('yes', 458, 58, 14, p.muted);
    c.arrow(369, 104, 369, 146); c.text('no', 384, 128, 14, p.muted, 'start');
    c.arrow(440, 178, 476, 178); c.text('won', 458, 168, 14, p.muted);
    c.arrow(628, 164, 676, 134); c.text('ok', 640, 134, 14, p.muted);
    c.arrow(628, 194, 676, 218); c.text('throws', 638, 226, 14, p.muted);
    c.arrow(369, 210, 369, 240); c.text('lost', 384, 232, 14, p.muted, 'start');
    c.text("then returns the winner's value", 480, 276, 15, p.ship, 'start');
  }

  function layers(svg, p) {
    var c = Canvas(svg, p);
    c.box(20, 20, 190, 52, 'idempotent()');
    c.box(230, 20, 190, 52, 'onceOnly()', 'calls idempotent()');
    c.box(440, 20, 190, 52, 'saga()', 'step bookmarks');
    c.box(650, 20, 230, 52, '@Idempotent', 'NestJS wrapper');
    [115, 325, 535, 765].forEach(function (x) { c.arrow(x, 76, x, 126); });
    c.box(20, 130, 860, 70, 'StorageAdapter', 'get · acquire (atomic claim) · save · release', 'pivot');
    [120, 400, 730].forEach(function (x) { c.arrow(x, 204, x, 246); });
    c.box(20, 250, 200, 62, 'Memory', 'Map, one event loop', 'undo');
    c.box(250, 250, 300, 62, 'Postgres', 'INSERT … ON CONFLICT DO NOTHING', 'go');
    c.box(580, 250, 300, 62, 'DynamoDB', 'PutItem + attribute_not_exists', 'go');
  }

  var defs = { 'd-cas': cas, 'd-lifecycle': lifecycle, 'd-layers': layers, 'd-split': split, 'd-model': model, 'd-like': like, 'd-backoff': backoff, 'd-saga': saga, 'd-unknown': unknown, 'd-flag': flag, 'd-herd': herd, 'd-dreamlist': dreamlist, 'd-content': content, 'd-states': states, 'd-recon': recon };
  function renderAll() {
    var p = pal();
    Object.keys(defs).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) { try { defs[id](s, p); } catch (e) {} }
    });
  }
  renderAll();
  try { window.addEventListener('load', renderAll); } catch (e) {}
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', renderAll); } catch (e) {}
  try { new MutationObserver(renderAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) {}

  try {
    var links = Array.prototype.slice.call(document.querySelectorAll('#toc a'));
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window && links.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            links.forEach(function (a) { a.classList.remove('on'); });
            if (map[e.target.id]) map[e.target.id].classList.add('on');
          }
        });
      }, { rootMargin: '-20% 0px -70% 0px' });
      Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
  } catch (e) {}

  function addHints() {
    try {
      document.querySelectorAll('.scroll').forEach(function (s) {
        var need = s.scrollWidth > s.clientWidth + 4;
        var n = s.nextElementSibling;
        var has = n && n.classList && n.classList.contains('swipe');
        if (need && !has) {
          var p = document.createElement('p');
          p.className = 'swipe';
          p.textContent = 'swipe sideways to see the whole thing \u2192';
          s.parentNode.insertBefore(p, s.nextSibling);
        } else if (!need && has) { n.remove(); }
      });
    } catch (e) {}
  }
  addHints();
  try { window.addEventListener('load', addHints); window.addEventListener('resize', addHints); } catch (e) {}
})();
