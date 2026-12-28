/*
 * Contagion on a core-periphery financial network.
 * A shock starts at one institution and travels along links; each link
 * transmits it with some probability. Hit institutions turn dark blue.
 * The animation repeats from a new starting node every cycle.
 */
(function () {
  var host = document.getElementById("contagion");
  if (!host) return;

  var NS = "http://www.w3.org/2000/svg";
  var W = 480, H = 360, CX = 240, CY = 180;
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Small deterministic random generator, so the layout is identical on every visit.
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- Network ----------
    var nodes = [];
  var edges = [];
  var edgeKey = {};

  function addNode(x, y, tier) { nodes.push({ x: x, y: y, tier: tier, nb: [] }); return nodes.length - 1; }
  function addEdge(a, b, strength) {
    var k = a < b ? a + "-" + b : b + "-" + a;
    if (a === b || edgeKey[k]) return;
    edgeKey[k] = true;
    edges.push({ a: a, b: b, s: strength });
    nodes[a].nb.push({ n: b, e: edges.length - 1 });
    nodes[b].nb.push({ n: a, e: edges.length - 1 });
  }

  // Hand-placed, irregular core-periphery layout (no ring symmetry).
  // Core institutions: one hub and four large ones, placed off-centre.
  var P = [
    [205, 168, 0], [302, 118, 1], [334, 238, 1], [128, 238, 1], [116, 102, 1],
    // Periphery: smaller institutions, unevenly spread.
    [58, 52, 2], [182, 40, 2], [268, 28, 2], [398, 66, 2], [446, 160, 2],
    [420, 296, 2], [296, 330, 2], [214, 292, 2], [92, 322, 2], [32, 196, 2],
    [384, 184, 2], [256, 214, 2]
  ];
  P.forEach(function (q) { addNode(q[0], q[1], q[2]); });
  var periph = [];
  nodes.forEach(function (n, k) { if (n.tier === 2) periph.push(k); });

  var L = [
    // core links
    [0, 1, 0.85], [0, 3, 0.8], [0, 4, 0.8], [1, 2, 0.75], [3, 4, 0.65],
    [0, 16, 0.75], [16, 2, 0.7],
    // periphery links
    [5, 4, 0.7], [6, 4, 0.7], [6, 1, 0.5], [7, 1, 0.75], [8, 1, 0.7],
    [8, 9, 0.5], [9, 15, 0.6], [15, 2, 0.7], [15, 1, 0.55], [10, 2, 0.75],
    [11, 2, 0.7], [11, 12, 0.5], [12, 3, 0.65], [12, 16, 0.5], [13, 3, 0.75],
    [14, 3, 0.7], [14, 5, 0.45], [7, 6, 0.45]
  ];
  L.forEach(function (e) { addEdge(e[0], e[1], e[2]); });

  nodes.forEach(function (n) {
    n.r = n.tier === 0 ? 13 : n.tier === 1 ? 10 : 5.5 + Math.min(n.nb.length, 3) * 0.6;
  });

  // ---------- Drawing ----------
  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 " + W + " " + H);
  svg.setAttribute("aria-hidden", "true");
  var gEdges = document.createElementNS(NS, "g");
  var gHits = document.createElementNS(NS, "g");
  var gRings = document.createElementNS(NS, "g");
  var gNodes = document.createElementNS(NS, "g");
  svg.appendChild(gEdges); svg.appendChild(gHits); svg.appendChild(gRings); svg.appendChild(gNodes);
  host.appendChild(svg);

  edges.forEach(function (e) {
    var l = document.createElementNS(NS, "line");
    l.setAttribute("x1", nodes[e.a].x); l.setAttribute("y1", nodes[e.a].y);
    l.setAttribute("x2", nodes[e.b].x); l.setAttribute("y2", nodes[e.b].y);
    l.setAttribute("class", "net-edge");
    gEdges.appendChild(l);
  });
  nodes.forEach(function (n) {
    var c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", n.x); c.setAttribute("cy", n.y); c.setAttribute("r", n.r);
    c.setAttribute("class", "net-node");
    gNodes.appendChild(c);
    n.el = c;
  });

  // ---------- Contagion process ----------
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  // Breadth-first spread with random transmission and random delays.
  function simulate(origin, rand) {
    var time = {}; time[origin] = 0;
    var via = [];
    var queue = [origin];
    while (queue.length) {
      var u = queue.shift();
      nodes[u].nb.forEach(function (link) {
        if (time[link.n] !== undefined) return;
        if (rand() > edges[link.e].s) return;
        var t = time[u] + 650 + rand() * 450;
        time[link.n] = t;
        via.push({ from: u, to: link.n, start: time[u], dur: t - time[u] });
        queue.push(link.n);
      });
      queue.sort(function (p, q) { return time[p] - time[q]; });
    }
    return { time: time, via: via };
  }

  function drawTransmission(v, animate) {
    var l = document.createElementNS(NS, "line");
    var A = nodes[v.from], B = nodes[v.to];
    l.setAttribute("x1", A.x); l.setAttribute("y1", A.y);
    l.setAttribute("x2", B.x); l.setAttribute("y2", B.y);
    l.setAttribute("class", "net-edge-hit");
    var len = Math.sqrt((B.x - A.x) * (B.x - A.x) + (B.y - A.y) * (B.y - A.y));
    gHits.appendChild(l);
    if (animate && l.animate) {
      l.style.strokeDasharray = len;
      l.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: v.dur, easing: "ease-in", fill: "forwards" });
    }
  }

  function hit(n, isOrigin, animate) {
    var node = nodes[n];
    node.el.classList.add("is-hit");
    if (!animate) return;
    var ring = document.createElementNS(NS, "circle");
    ring.setAttribute("cx", node.x); ring.setAttribute("cy", node.y); ring.setAttribute("r", node.r);
    ring.setAttribute("class", "net-ring");
    gRings.appendChild(ring);
    if (ring.animate) {
      ring.animate([{ r: node.r, opacity: 0.7 }, { r: node.r * (isOrigin ? 3.4 : 2.4), opacity: 0 }],
        { duration: isOrigin ? 1100 : 800, easing: "ease-out", fill: "forwards" });
    }
    if (node.el.animate) {
      node.el.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }],
        { duration: 450, easing: "ease-out" });
    }
  }

  function reset() {
    timers.forEach(clearTimeout); timers = [];
    gHits.textContent = ""; gRings.textContent = "";
    nodes.forEach(function (n) { n.el.classList.remove("is-hit"); });
  }

  var cycle = 0;
  var runRand = rng(2026);

  // Pick an origin and a seed that produce a visible but partial contagion.
  function pickRun() {
    for (var tries = 0; tries < 40; tries++) {
      var origin = periph[Math.floor(runRand() * periph.length)];
      var seed = Math.floor(runRand() * 1e9);
      var res = simulate(origin, rng(seed));
      var hitCount = Object.keys(res.time).length;
      if (hitCount >= nodes.length * 0.45 && hitCount <= nodes.length * 0.85) {
        res.origin = origin; return res;
      }
    }
    res.origin = origin; return res;
  }

  function run() {
    reset();
    var res = pickRun();
    cycle++;
    if (reduceMotion) {
      Object.keys(res.time).forEach(function (n) { hit(+n, false, false); });
      res.via.forEach(function (v) { drawTransmission(v, false); });
      return;
    }
    var end = 0;
    later(function () { hit(res.origin, true, true); }, 400);
    res.via.forEach(function (v) {
      later(function () { drawTransmission(v, true); }, 400 + v.start);
      later(function () { hit(v.to, false, true); }, 400 + v.start + v.dur);
      end = Math.max(end, 400 + v.start + v.dur);
    });
    // Hold the final state, fade back to a sound network, then start again.
    later(function () { svg.classList.add("is-fading"); }, end + 2600);
    later(function () {
      svg.classList.remove("is-fading");
      if (document.hidden) { waitVisible(); } else { run(); }
    }, end + 3800);
  }

  function waitVisible() {
    document.addEventListener("visibilitychange", function onVis() {
      if (!document.hidden) { document.removeEventListener("visibilitychange", onVis); run(); }
    });
  }

  run();
})();
