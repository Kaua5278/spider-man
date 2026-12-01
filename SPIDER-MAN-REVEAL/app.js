/* BEHIND THE MASK — Smoke-linked identity reveal (v2)
   A SINGLE PARTICLE FIELD drives both Peter's visibility and the red smoke.
   The field disappears in real-time; there is no separate persistent brush.
*/
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const stage = $("#portraitStage");
  const reveal = $("#peterLayer");
  const smoke = $("#smokeLayer");
  const cursor = $("#pointerCircle");
  const coords = $("#coordinates");
  const opening = $("#opening");
  const peterImage = new Image();
  peterImage.decoding = "async";

  const rCtx = reveal.getContext("2d", { alpha: true });
  const sCtx = smoke.getContext("2d", { alpha: true });
  const field = document.createElement("canvas");
  const fCtx = field.getContext("2d", { alpha: true });
  const composited = document.createElement("canvas");
  const cCtx = composited.getContext("2d", { alpha: true });
  const config = { size: 220, life: 3.0, power: 25 };
  const particles = [];
  const textures = [];
  let ready = false;
  let width = 1, height = 1, dpr = 1;
  let lastPointer = null;
  let demoActive = false;
  let lastFrame = performance.now();
  let lastPaint = 0;
  let drawX = 0, drawY = 0, drawW = 1, drawH = 1;

  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);

  function rand(x, y, seed) {
    let v = Math.sin(x * 127.1 + y * 311.7 + seed * 131.4) * 43758.545312;
    return v - Math.floor(v);
  }
  function valueNoise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy);
    return lerp(
      lerp(rand(ix, iy, seed), rand(ix + 1, iy, seed), fx),
      lerp(rand(ix, iy + 1, seed), rand(ix + 1, iy + 1, seed), fx),
      fy
    );
  }
  function fbm(x, y, seed) {
    return valueNoise(x, y, seed) * .52
      + valueNoise(x * 2.2, y * 2.2, seed + 14) * .30
      + valueNoise(x * 4.4, y * 4.4, seed + 39) * .18;
  }
  // The exact same turbulence map goes into the alpha (reveal) and color (smoke).
  function makeCloud(seed) {
    const n = 150;
    const alpha = document.createElement("canvas"), red = document.createElement("canvas");
    alpha.width = red.width = n;
    alpha.height = red.height = n;
    const am = alpha.getContext("2d"), sm = red.getContext("2d");
    const ai = am.createImageData(n, n), ri = sm.createImageData(n, n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = (x - n / 2) / (n / 2), v = (y - n / 2) / (n / 2);
        const distance = Math.sqrt(u * u + v * v);
        const turbulence = fbm((u + 1.5) * 3.0, (v + 1.5) * 3.0, seed);
        const fine = fbm((u + 2.7) * 8, (v + 2.7) * 8, seed + 100);
        const edge = .83 + (turbulence - .5) * .40;
        const boundary = clamp((edge - distance) / .32, 0, 1);
        const inside = clamp((1.3 - distance) / 1.1, 0, 1);
        const density = boundary * inside * (.48 + turbulence * .60 + fine * .18);
        const index = (y * n + x) * 4;
        ai.data[index] = 255; ai.data[index + 1] = 255; ai.data[index + 2] = 255;
        ai.data[index + 3] = Math.round(255 * clamp(density, 0, 1));
        ri.data[index] = Math.round(187 + fine * 67);
        ri.data[index + 1] = Math.round(14 + turbulence * 42);
        ri.data[index + 2] = Math.round(26 + fine * 45);
        ri.data[index + 3] = ai.data[index + 3];
      }
    }
    am.putImageData(ai, 0, 0);
    sm.putImageData(ri, 0, 0);
    return { alpha, red };
  }
  for (let i = 0; i < 5; i++) textures.push(makeCloud(i * 17 + 2));

  function sizeCanvas(canvas) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  function layout() {
    const bounds = stage.getBoundingClientRect();
    const nextWidth = Math.max(1, bounds.width);
    const nextHeight = Math.max(1, bounds.height);
    if (Math.abs(nextWidth - width) < 1 && Math.abs(nextHeight - height) < 1 && reveal.width && ready && Number.isFinite(drawW) && drawW > 1) return;
    width = nextWidth;
    height = nextHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    [reveal, smoke, field, composited].forEach(sizeCanvas);
    fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const scale = Math.min(width / peterImage.naturalWidth, height / peterImage.naturalHeight) || 1;
    drawW = peterImage.naturalWidth * scale;
    drawH = peterImage.naturalHeight * scale;
    drawX = (width - drawW) / 2;
    drawY = height - drawH;
    particles.length = 0;
  }
  function createCloud(x, y, strength = 1) {
    const density = config.power / 100;
    const count = Math.max(1, Math.round((2.6 + Math.random() * 1.7) * density * strength));
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spread = config.size * (.05 + Math.random() * .25);
      const life = config.life * 1000 * (.74 + Math.random() * .45);
      particles.push({
        x: x + Math.cos(angle) * spread,
        y: y + Math.sin(angle) * spread,
        baseX: 0, baseY: 0,
        vx: (Math.random() - .5) * .046,
        vy: -(.015 + Math.random() * .045),
        wave: 1.3 + Math.random() * 2.0,
        phase: Math.random() * Math.PI * 2,
        angle: (Math.random() - .5) * .38,
        rotVel: (Math.random() - .5) * .00012,
        size: config.size * (.66 + Math.random() * .60),
        opacity: .72 + Math.random() * .28,
        born: now, life,
        texture: textures[Math.floor(Math.random() * textures.length)]
      });
    }
    if (particles.length > 138) particles.splice(0, particles.length - 138);
  }
  function spawnTrail(x, y, force = 1) {
    const now = performance.now();
    if (now - lastPaint < 13) return;
    lastPaint = now;
    const previous = lastPointer;
    if (!previous || now - previous.t > 220) {
      createCloud(x, y, 2.1 * force);
    } else {
      const dist = Math.hypot(x - previous.x, y - previous.y);
      const segments = clamp(Math.ceil(dist / 21), 1, 8);
      for (let i = 1; i <= segments; i++) {
        const t = i / segments;
        createCloud(lerp(previous.x, x, t), lerp(previous.y, y, t), force);
      }
    }
    lastPointer = { x, y, t: now };
  }

  function paint(now, elapsed) {
    fCtx.clearRect(0, 0, width, height);
    sCtx.clearRect(0, 0, width, height);
    fCtx.globalCompositeOperation = "source-over";
    sCtx.globalCompositeOperation = "screen";
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const age = now - p.born;
      if (age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      const t = age / p.life;
      // Growth creates a living plume. Both reveal and smoke share this exact decay.
      const birth = smooth(clamp(t / .15, 0, 1));
      const disappearance = Math.pow(1 - smooth(clamp((t - .26) / .74, 0, 1)), 1.10);
      const opacity = p.opacity * birth * disappearance;
      p.x += p.vx * elapsed + Math.sin(now * .0012 * p.wave + p.phase) * .16;
      p.y += p.vy * elapsed;
      p.angle += p.rotVel * elapsed;
      const scale = p.size * (.75 + .86 * t);
      const radius = scale / 2;
      fCtx.save();
      sCtx.save();
      fCtx.translate(p.x, p.y);
      sCtx.translate(p.x, p.y);
      fCtx.rotate(p.angle);
      sCtx.rotate(p.angle);
      fCtx.globalAlpha = opacity;
      sCtx.globalAlpha = opacity * .42 * (config.power / 100);
      fCtx.drawImage(p.texture.alpha, -radius, -radius, scale, scale);
      sCtx.drawImage(p.texture.red, -radius * 1.14, -radius * 1.14, scale * 1.14, scale * 1.14);
      fCtx.restore();
      sCtx.restore();
    }
    sCtx.globalCompositeOperation = "source-over";
    if (!ready) return;
    if (particles.length === 0) {
      rCtx.clearRect(0, 0, reveal.width, reveal.height);
      return;
    }
    // Peter can only appear in the silhouette of the RED CLOUD PARTICLES.
    cCtx.clearRect(0, 0, composited.width, composited.height);
    cCtx.globalCompositeOperation = "source-over";
    cCtx.drawImage(peterImage, drawX * dpr, drawY * dpr, drawW * dpr, drawH * dpr);
    cCtx.globalCompositeOperation = "destination-in";
    cCtx.drawImage(field, 0, 0);
    cCtx.globalCompositeOperation = "source-over";
    rCtx.clearRect(0, 0, reveal.width, reveal.height);
    rCtx.drawImage(composited, 0, 0);
  }
  function loop(now) {
    const elapsed = Math.min(45, now - lastFrame);
    if (elapsed >= 16 || particles.length) {
      paint(now, Math.min(35, elapsed));
      lastFrame = now;
    }
    requestAnimationFrame(loop);
  }
  function pointerXY(e) {
    const b = stage.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  }
  stage.addEventListener("pointermove", (e) => {
    const p = pointerXY(e);
    spawnTrail(p.x, p.y);
    if (e.pointerType !== "touch") {
      cursor.classList.add("visible");
      cursor.style.transform = "translate(" + (p.x - 33) + "px," + (p.y - 33) + "px)";
    }
    coords.textContent = "EARTH-616  /  X: " + String(Math.round(p.x)).padStart(3, "0") + "  Y: " + String(Math.round(p.y)).padStart(3, "0");
  }, { passive: true });
  stage.addEventListener("pointerleave", () => {
    lastPointer = null;
    cursor.classList.remove("visible");
  });
  stage.addEventListener("pointerdown", (e) => {
    const p = pointerXY(e);
    createCloud(p.x, p.y, 6);
    if (e.pointerType === "touch") {
      lastPointer = null;
      // Touch shows a brief swirl around the exact point.
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        createCloud(p.x + Math.cos(a) * 25, p.y + Math.sin(a) * 25, 1.2);
      }
    }
  });

  function demo() {
    if (demoActive || !ready) return;
    demoActive = true;
    const started = performance.now();
    let lastEmission = 0;
    const centerX = drawX + drawW * .5;
    const centerY = drawY + drawH * .41;
    function step(t) {
      const elapsed = t - started;
      const duration = 2800;
      const progress = clamp(elapsed / duration, 0, 1);
      if (t - lastEmission > 28) {
        const angle = progress * Math.PI * 6.2;
        const radius = 110 - progress * 58;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius * .78;
        createCloud(x, y, 1.5);
        lastEmission = t;
      }
      if (progress < 1) requestAnimationFrame(step);
      else {
        createCloud(centerX, centerY, 7);
        demoActive = false;
      }
    }
    requestAnimationFrame(step);
  }
  $("#revealDemo")?.addEventListener("click", () => {
    if (window.scrollY > 25) window.scrollTo({ top: 0, behavior: "smooth" });
    demo();
  });
  $("#replayLink")?.addEventListener("click", () => setTimeout(demo, 850));

  const bindControl = (selector, key, outputSelector, format) => {
    const input = $(selector), out = $(outputSelector);
    if (!input || !out) return;
    input.addEventListener("input", () => {
      config[key] = Number(input.value);
      out.textContent = format(config[key]);
    });
  };
  bindControl("#smokeSize", "size", "#sizeOutput", (v) => v + " PX");
  bindControl("#smokeLife", "life", "#lifeOutput", (v) => v.toFixed(1) + " S");
  bindControl("#smokePower", "power", "#powerOutput", (v) => v + "%");
  $("#resetSettings")?.addEventListener("click", () => {
    Object.assign(config, { size: 220, life: 3.0, power: 25 });
    for (const [input, value] of [["#smokeSize",220],["#smokeLife",3],["#smokePower",25]]) $(input).value = String(value);
    $("#sizeOutput").textContent = "220 PX";
    $("#lifeOutput").textContent = "3.0 S";
    $("#powerOutput").textContent = "25%";
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal-in").forEach((el) => observer.observe(el));
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      document.querySelectorAll(".nav-links a").forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-12% 0px -60% 0px" });
  document.querySelectorAll("main section[id]").forEach((el) => navObserver.observe(el));

  const menu = $("#menuButton"), links = $("#navLinks");
  menu?.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  });
  links?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    links.classList.remove("open");
    document.body.classList.remove("menu-open");
    menu.setAttribute("aria-expanded", "false");
  }));

  peterImage.onload = () => { ready = true; layout(); };
  peterImage.onerror = () => { console.warn("Não foi possível abrir a imagem do Peter."); };
  peterImage.src = "assets/peter-reveal.webp?aligned=9";
  window.addEventListener("resize", layout, { passive: true });
  layout();
  requestAnimationFrame(loop);
  const hideLoader = () => opening?.classList.add("hidden");
  setTimeout(hideLoader, 1400);
  window.addEventListener("load", () => setTimeout(hideLoader, 200), { once: true });
})();
