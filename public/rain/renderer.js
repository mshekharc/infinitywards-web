/* Original stroke artwork. Each drawing occupies a 16 × 20 design cell.
   Mirrored alternates share the same optics and work without installed fonts. */
window.InfinityRain = (() => {
  'use strict';
  const strokes = [
    'M3 4L13 3 10 9M9 6Q9 13 4 17', 'M3 7L13 6 12 15 8 17M8 2Q8 13 3 17',
    'M2 5L12 4M4 10L14 9M8 2L10 18', 'M8 2L5 8 2 10M6 6L13 5Q11 14 4 18',
    'M3 5L13 4 12 15 3 16', 'M4 2L5 11M11 1L11 8Q11 14 5 18',
    'M3 5L6 7M2 10L5 12M4 17Q10 15 14 6', 'M3 4L12 3Q10 11 2 16M8 11L14 17',
    'M2 8L13 6 10 11M6 3L6 14Q6 18 13 16', 'M3 4L5 9M7 3L8 7M13 3Q12 13 5 18',
    'M7 2L6 8 3 11M6 6L13 5Q11 14 4 18M5 10L10 13', 'M3 5L12 3M2 9L14 8M9 6Q10 13 5 17',
    'M2 7L14 6M9 2Q10 12 5 17', 'M4 5L12 4M2 15L14 14',
    'M4 5L12 4Q10 12 3 17M5 9L13 16', 'M7 2L10 4M3 7L12 6Q9 12 2 14M8 11L8 18M10 12L14 15',
    'M12 3Q10 12 3 17', 'M6 5Q6 11 2 15M10 4Q13 9 14 14',
    'M4 3L4 14Q4 17 13 15M4 9L12 6', 'M3 5L13 4Q12 13 5 17',
    'M5 2L11 4M4 8L11 10M3 14L12 17', 'M9 2Q8 8 3 15L13 14M10 10L14 17',
    'M12 2Q10 12 3 17M4 7L12 14', 'M4 4L12 3M2 9L14 8M7 4L7 15Q8 17 12 16',
    'M2 8L14 5 11 11M6 3L9 17', 'M4 6L12 5 10 15M2 16L14 15',
    'M3 4L12 3 12 16 3 16M5 10L12 9', 'M4 3L12 2M3 7L13 6Q12 14 5 17',
    'M5 4L5 10Q5 14 2 17M9 3L9 16Q12 14 14 10', 'M3 4L12 3 12 15 4 16 3 4',
    'M3 4L13 3Q12 13 5 17M3 4L4 9', 'M3 4L7 7M4 16Q11 13 14 5',
    'M6 3L11 3 12 5 11 15 9 17 5 16 4 13 5 5ZM6 13L10 6', 'M4 6L8 3 8 16M4 17L12 16',
    'M4 5L7 3 11 4 11 8 4 15 4 17 12 16', 'M4 4L10 3 12 5 8 10 11 11 11 15 8 17 4 16',
    'M10 2L3 12 13 11M10 5L10 18', 'M12 3L5 4 4 10 9 9 12 11 11 15 7 17 4 16',
    'M11 3L7 4 4 10 4 15 7 17 11 15 11 10 8 9 5 11', 'M3 4L13 3 7 17M6 10L12 9',
    'M4 5L7 3 11 4 11 8 5 12 4 15 7 17 11 15 11 12 5 8Z', 'M11 10L7 11 4 9 5 5 8 3 12 5 11 12 7 17',
    'M5 5L9 4M5 13L9 12', 'M4 5L11 5M3 11L13 10', 'M5 3L5 17M10 3L10 11',
    'M3 8L13 7M7 3L8 15', 'M4 5L7 9 12 3M5 13L9 16', 'M4 3L4 13 11 13M9 7L13 6'
  ];
  const tile = 64, tiles = 8, count = tiles * tiles, side = tile * tiles;

  function surface() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = side;
    return canvas.getContext('2d', { willReadFrequently: true });
  }

  function makeAtlas() {
    const ink = surface();
    for (let i = 0; i < count; i++) {
      ink.save();
      ink.translate((i % tiles + .5) * tile, (Math.floor(i / tiles) + .5) * tile);
      ink.scale(i % 5 === 0 ? 1.85 : -1.85, 2.16);
      ink.translate(-8, -10);
      ink.lineWidth = 1.25 + (i % 4) * .12;
      ink.lineJoin = 'round';
      ink.lineCap = 'square';
      ink.strokeStyle = 'white';
      ink.stroke(new Path2D(strokes[i % strokes.length]));
      ink.restore();
    }
    function mask(blur) {
      const ctx = surface();
      ctx.filter = blur ? 'blur(' + blur + 'px)' : 'none';
      ctx.drawImage(ink.canvas, 0, 0);
      return ctx.getImageData(0, 0, side, side).data;
    }
    const raw = mask(0), soft = mask(1.8), glow = mask(5);
    const packed = surface(), data = packed.createImageData(side, side);
    for (let p = 0; p < data.data.length; p += 4) {
      data.data[p] = raw[p + 3];
      data.data[p + 1] = soft[p + 3];
      data.data[p + 2] = glow[p + 3];
      data.data[p + 3] = 255;
    }
    packed.putImageData(data, 0, 0);
    return packed.canvas;
  }

  function readPalette() {
    const style = getComputedStyle(document.documentElement);
    const swatch = document.createElement('canvas');
    swatch.width = swatch.height = 1;
    const ctx = swatch.getContext('2d', { willReadFrequently: true });
    function rgb(color) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), value => value / 255);
    }
    const background = style.getPropertyValue('--background').trim();
    return { background, clear: rgb(background), trail: rgb(style.getPropertyValue('--accent').trim()),
      tip: rgb(style.getPropertyValue('--foreground').trim()) };
  }

  function makeGPU(canvas, gl, atlas, palette) {
    const program = gl.createProgram();
    function shader(type, source) {
      const object = gl.createShader(type);
      gl.shaderSource(object, source);
      gl.compileShader(object);
      if (!gl.getShaderParameter(object, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(object));
      gl.attachShader(program, object);
      gl.deleteShader(object);
    }
    shader(gl.VERTEX_SHADER, `
      attribute vec4 sprite;
      attribute vec3 optics;
      uniform vec3 viewport;
      varying mediump vec2 cell;
      varying mediump vec3 light;
      void main() {
        gl_Position = vec4(sprite.x / viewport.x * 2. - 1., 1. - sprite.y / viewport.y * 2., 0., 1.);
        gl_PointSize = sprite.z * viewport.z;
        cell = vec2(mod(sprite.w, 8.), floor(sprite.w / 8.));
        light = optics;
      }`);
    shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      uniform sampler2D atlas;
      uniform vec3 trailColor, tipColor;
      varying vec2 cell;
      varying vec3 light;
      void main() {
        vec3 ink = texture2D(atlas, (cell + gl_PointCoord) / 8.).rgb;
        float core = mix(ink.r, ink.g, light.z);
        vec3 phosphor = mix(trailColor, tipColor, light.y);
        vec3 rgb = phosphor * core + trailColor * (.46 * ink.g + .64 * ink.b);
        gl_FragColor = vec4(rgb * light.x, 1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.uniform3fv(gl.getUniformLocation(program, 'trailColor'), palette.trail);
    gl.uniform3fv(gl.getUniformLocation(program, 'tipColor'), palette.tip);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [name, width, offset] of [['sprite', 4, 0], ['optics', 3, 4]]) {
      const loc = gl.getAttribLocation(program, name);
      gl.vertexAttribPointer(loc, width, gl.FLOAT, false, 28, offset * 4);
      gl.enableVertexAttribArray(loc);
    }
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, atlas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(...palette.clear, 1);
    const viewport = gl.getUniformLocation(program, 'viewport');
    return {
      dispose() {
        gl.deleteBuffer(buffer);
        gl.deleteTexture(texture);
        gl.deleteProgram(program);
      },
      draw(points, used, w, h, dpr) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform3f(viewport, w, h, dpr);
        gl.bufferData(gl.ARRAY_BUFFER, points.subarray(0, used), gl.STREAM_DRAW);
        gl.drawArrays(gl.POINTS, 0, used / 7);
      }
    };
  }

  function makeFlat(canvas, atlas, palette) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw Error('Canvas unavailable');
    const maps = [];
    for (const tip of [0, .45, 1]) {
      const phosphor = palette.trail.map((color, i) => color + (palette.tip[i] - color) * tip);
      const tint = surface(), img = atlas.getContext('2d').getImageData(0, 0, side, side);
      for (let p = 0; p < img.data.length; p += 4) {
        const core = img.data[p], bloom = .46 * img.data[p+1] + .64 * img.data[p+2];
        for (let i = 0; i < 3; i++) img.data[p+i] = phosphor[i] * core + palette.trail[i] * bloom;
        if (!(core || bloom)) img.data[p+3] = 0;
      }
      tint.putImageData(img, 0, 0);
      maps.push(tint.canvas);
    }
    return {
      draw(points, used, w, h, dpr) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.fillStyle = palette.background;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';
        for (let p = 0; p < used; p += 7) {
          const size = points[p+2], id = points[p+3];
          ctx.globalAlpha = Math.min(1, points[p+4]);
          ctx.drawImage(maps[Math.round(points[p+5] * 2)], id % tiles * tile, Math.floor(id / tiles) * tile,
            tile, tile, points[p] - size / 2, points[p+1] - size / 2, size, size);
        }
      }
    };
  }

  // An integer hash keeps glyph identities anchored to cells between mutations.
  function hash(n) {
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    return (n ^ (n >>> 16)) >>> 0;
  }
  const unit = n => hash(n) / 4294967296;
  const smooth = value => {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  };

  // End-credits wordmark. The text is rasterised once to a hidden mask, then
  // mapped onto a grid of glyph cells; only cells inside the letterforms take
  // part. Each cell cycles random glyphs, decelerates and locks onto a fixed
  // glyph, so the word is built out of rain characters. Timings (seconds from
  // the start of the opening) are shared with both players via `intro`.
  const WORDMARK = 'infinitywards';
  const intro = {
    resolveStart: .45,  // first cells begin cycling
    cycle: .7,          // how long a cell cycles before it locks
    resolveSpread: .8,  // left-to-right lock-in stagger across the word
    settleJitter: .15,  // extra top-to-bottom and random lock-in stagger (each)
    release: 3.0,       // dissolve begins; last lock ~2.25s, so ~0.75s fully readable
    releaseSpread: .45, // left-to-right / random stagger of the dissolve
    dissolve: .8,       // per-cell fall + fade duration (last cell done ~4.25s)
    reveal: 3.3,        // page content fades in (players read this)
    end: 4.4            // opening finished; ambient rain only
  };
  function makeWordmark(w, h, seed) {
    const mask = document.createElement('canvas');
    const ctx = mask.getContext('2d', { willReadFrequently: true });
    const font = '800 100px ' + getComputedStyle(document.body).fontFamily;
    ctx.font = font;
    const measure = text => {
      const m = ctx.measureText(text);
      return { text, width: m.width, ascent: m.actualBoundingBoxAscent, descent: m.actualBoundingBoxDescent };
    };
    // One line where it fits legibly; narrow portrait screens wrap to two.
    const single = measure(WORDMARK);
    const singleHeight = single.ascent + single.descent;
    const singleScale = Math.min(w * .9 / single.width, h * .3 / singleHeight);
    const lines = singleScale * singleHeight >= 92 || w > h
      ? [single] : [measure(WORDMARK.slice(0, 8)), measure(WORDMARK.slice(8))];
    const ascent = Math.max(...lines.map(l => l.ascent)), descent = Math.max(...lines.map(l => l.descent));
    const lineHeight = ascent + descent + 14;
    mask.width = Math.ceil(Math.max(...lines.map(l => l.width))) + 12;
    mask.height = Math.ceil(lineHeight * lines.length) + 6;
    ctx.font = font;
    ctx.textAlign = 'center';
    lines.forEach((line, i) => ctx.fillText(line.text, mask.width / 2, 5 + ascent + i * lineHeight));
    const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
    const scale = Math.min(w * .9 / mask.width, h * (lines.length > 1 ? .42 : .3) / mask.height, 3);
    // Cell size follows the rendered word: ~19 cells per text line height, clamped to 5.5-11px.
    const cellX = Math.max(5.5, Math.min(11, (lineHeight * scale) / 19));
    const cellY = cellX * 1.2;
    const width = mask.width * scale, height = mask.height * scale;
    const left = (w - width) / 2, top = (h - height) / 2;
    const cols = Math.floor(width / cellX), rows = Math.floor(height / cellY);
    const coverage = (mx, my) => {
      const x = Math.min(mask.width - 1, Math.max(0, Math.round(mx)));
      const y = Math.min(mask.height - 1, Math.max(0, Math.round(my)));
      return pixels[(y * mask.width + x) * 4 + 3];
    };
    const cells = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = (col + .5) * cellX, cy = (row + .5) * cellY;
        // Four sub-samples per cell keep thin strokes from dropping out.
        let ink = 0;
        for (const [ox, oy] of [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]]) {
          ink += coverage((cx + ox * cellX) / scale, (cy + oy * cellY) / scale);
        }
        if (ink < 4 * 255 * .42) continue;
        const key = hash(seed + 7919 + col * 1543 + row * 37);
        const grain = unit(key + 1), along = cx / width, down = cy / height;
        const lock = intro.resolveStart + intro.cycle + along * intro.resolveSpread
          + (down + grain) * intro.settleJitter;
        cells.push({ x: left + cx, y: top + cy, key, grain, lock,
          glyph: hash(key + 3) % count,
          release: intro.release + (along * .55 + grain * .45) * intro.releaseSpread });
      }
    }
    return { cells, size: cellY * 1.62, cellY };
  }
  const layers = [
    { pitch: 9, spacing: 1.28, light: .24, blur: .78, mobility: .12 },
    { pitch: 14, spacing: 1.03, light: .60, blur: .26, mobility: .36 },
    { pitch: 20, spacing: 1.32, light: .98, blur: .03, mobility: .65 },
    { pitch: 32, spacing: 3.15, light: .67, blur: .71, mobility: 1.25 }
  ];
  function attach(initialCanvas, { allowCanvas2D = true } = {}) {
    let canvas = initialCanvas;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl && !allowCanvas2D) throw Error('WebGL unavailable');
    const atlas = makeAtlas();
    const palette = readPalette();
    let painter;
    if (gl) {
      try { painter = makeGPU(canvas, gl, atlas, palette); }
      catch (error) { if (!allowCanvas2D) throw error; }
    }
    function enableFlat() {
      const replacement = canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas = replacement;
      painter = makeFlat(canvas, atlas, palette);
    }
    function contextLost(event) {
      event.preventDefault();
      enableFlat();
      render(lastTime, lastMix, lastOpening);
    }
    if (!painter) enableFlat();
    else if (allowCanvas2D) canvas.addEventListener('webglcontextlost', contextLost, { once: true });

    let points = new Float32Array(7 * 4096);
    let w = 0, h = 0, dpr = 1, lastTime = 0, lastMix = 0, lastOpening, wordmark;
    let streams = [];
    const seed = (Math.random() * 0xffffffff) >>> 0;
    function resize(quality) {
      wordmark = undefined;
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5500000 / (w * h))) * quality;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      streams = [];
      const scale = Math.max(.82, Math.min(1.45, Math.pow(h / 850, .35)));
      layers.forEach((layer, level) => {
        const step = layer.pitch * scale * layer.spacing;
        const extent = Math.ceil((w / 2 + w * .18 + 80) / step);
        for (let lane = -extent; lane <= extent; lane++) {
          const key = hash(seed + (level+1) * 120001 + lane * 131);
          const v = offset => unit(key + offset);
          const pitch = layer.pitch * scale * (.88 + .22 * v(1));
          const length = Math.floor(13 + v(2) * 40);
          const period = length + Math.floor(14 + v(3) * 67);
          streams.push({ layer, key, pitch, length, period,
            x: (lane + (v(4) - .5) * .48) * step, phase: v(5) * period,
            speed: (4.5 + v(6) * 10) * (1 + level * .07),
            intensity: layer.light * (.48 + .74 * v(7)), spark: .48 + .52 * v(8) });
        }
      });
    }
    function render(t, mix, opening, input) {
      lastTime = t;
      lastMix = mix;
      lastOpening = opening;
      let used = 0;
      const sway = Math.sin(t * .071), lift = Math.sin(t * .049), zoom = Math.sin(t * .053);
      for (const s of streams) {
        const shift = s.layer.mobility * mix;
        const magnify = 1 + shift * (.075 + .065 * zoom);
        const x = w / 2 + s.x * magnify + sway * shift * Math.min(w * .08, 76);
        const pitch = s.pitch * magnify, size = pitch * 1.68;
        if (x < -size || x > w + size) continue;
        // Keep the scroll displacement bounded and depth-dependent.
        const parallax = input ? Math.sin(input.scroll / 620) * 28 * s.layer.mobility : 0;
        const offsetY = lift * shift * 35 + parallax;
        const dx = input ? x - input.x : 0;
        const nearby = input && input.strength > 0 && Math.abs(dx) < 115;
        const cycle = s.phase + t * s.speed;
        const head = Math.floor(cycle);
        const first = Math.ceil((-size - offsetY) / pitch);
        const end = Math.ceil((h + size - offsetY) / pitch);
        for (let row = first; row < end; row++) {
          const age = ((head - row) % s.period + s.period) % s.period;
          if (age >= s.length) continue;
          const mark = hash(s.key + row * 193);
          const grain = (mark & 255) / 255;
          const fade = 1 - (age + cycle - head) / s.length;
          const tip = age < 3 ? [1, .48, .16][age] * s.spark : 0;
          const light = s.intensity * ((.15 + .85 * fade * fade) * (.31 + .88 * grain) + tip * .8)
            * Math.min(1, fade * 9);
          if (light < .027) continue;
          const tick = Math.floor(t * (.31 + (mark >>> 27) * .033) + (mark & 63));
          const glyph = hash(mark + tick) % count;
          if (used >= points.length) {
            const larger = new Float32Array(points.length * 2);
            larger.set(points);
            points = larger;
          }
          const y = row * pitch + offsetY;
          const dy = nearby ? y - input.y : 0;
          const wake = nearby ? input.strength * Math.max(0, 1 - (dx * dx + dy * dy) / 13225) : 0;
          points[used++] = x + dx * wake * .42 * s.layer.mobility;
          points[used++] = y + dy * wake * .16;
          points[used++] = size;
          points[used++] = glyph;
          points[used++] = light + wake * .85;
          points[used++] = tip;
          points[used++] = s.layer.blur;
        }
      }
      if (opening !== undefined) {
        wordmark ??= makeWordmark(w, h, seed);
        // Ambient rain recedes while the word resolves, then returns as it dissolves.
        const dim = 1 - .8 * smooth((opening - intro.resolveStart) / 1.2)
          * (1 - smooth((opening - intro.release) / (intro.releaseSpread + intro.dissolve)));
        for (let p = 4; p < used; p += 7) points[p] *= dim;
        const { cells, size, cellY } = wordmark;
        const needed = used + cells.length * 7;
        if (points.length < needed) {
          const larger = new Float32Array(Math.max(needed, points.length * 2));
          larger.set(points);
          points = larger;
        }
        for (const cell of cells) {
          const appear = cell.lock - intro.cycle;
          if (opening < appear) continue;
          const fallen = (opening - cell.release) / intro.dissolve;
          if (fallen >= 1) continue;
          let glyph = cell.glyph, light, tip, y = cell.y;
          if (opening < cell.lock) {
            // Cycling: fast at first, decelerating into the lock.
            const left = (cell.lock - opening) / intro.cycle, progress = 1 - left;
            glyph = hash(cell.key + Math.floor(15 * Math.pow(left, 1.6))) % count;
            const head = Math.max(0, 1 - progress / .18);
            light = smooth(progress / .14) * (.25 + .8 * smooth(progress)) * (.85 + .15 * unit(cell.key + Math.floor(opening * 24)));
            tip = Math.max(head, .4 * smooth(progress));
          } else {
            // Locked: brief brightening flash, then a steady readable glow.
            const since = opening - cell.lock;
            const flash = smooth(since / .1) * Math.exp(-Math.max(0, since - .1) * 3.5);
            const shimmer = .95 + .05 * Math.sin(opening * 6 + cell.x / w * 8);
            light = (1.05 + .38 * flash) * shimmer;
            tip = .4 + .5 * flash;
          }
          if (fallen > 0) {
            // Release: glyphs resume cycling, fall and fade back into the rain.
            glyph = hash(cell.key + 101 + Math.floor(fallen * 16)) % count;
            y += fallen * fallen * cellY * (5 + cell.grain * 9);
            light *= 1 - smooth(fallen);
            tip *= 1 - smooth(fallen * 1.6);
          }
          points[used++] = cell.x;
          points[used++] = y;
          points[used++] = size;
          points[used++] = glyph;
          points[used++] = light;
          points[used++] = tip;
          points[used++] = .05;
        }
      } else {
        wordmark = undefined;
      }
      painter.draw(points, used, w, h, dpr);
    }
    function dispose() {
      canvas.removeEventListener('webglcontextlost', contextLost);
      painter.dispose?.();
    }
    return { resize, render, dispose };
  }
  return { attach, intro };
})();
