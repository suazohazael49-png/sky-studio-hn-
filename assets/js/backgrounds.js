function createPanelBackgrounds(motionPreference) {
  const canvas = document.createElement("canvas");
  canvas.className = "panel-background";
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");
  if (!context) return { activate() {}, refresh() {} };

  const tau = Math.PI * 2;
  const white = "247,246,255";
  const lilac = "205,143,255";
  const aqua = "78,226,241";
  let accent = aqua;
  let secondary = "92,135,255";
  let deep = "80,88,210";
  let panel;
  let width = 1;
  let height = 1;
  let ratio = 1;
  let animation = 0;
  let lastFrame = 0;
  let elapsed = 0;
  let targetX = 0;
  let targetY = 0;
  let offsetX = 0;
  let offsetY = 0;

  const color = (rgb, opacity) => "rgba(" + rgb + "," + opacity + ")";

  function paletteColor(styles, name, fallback) {
    const hex = styles.getPropertyValue(name).trim();
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return fallback;
    return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16)).join(",");
  }

  function glow(x, y, radius, rgb, strength) {
    const centerX = x * width + offsetX * .4;
    const centerY = y * height + offsetY * .4;
    const gradient = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, color(rgb, strength));
    gradient.addColorStop(.42, color(rgb, strength * .34));
    gradient.addColorStop(1, color(rgb, 0));
    context.fillStyle = gradient;
    context.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
  }

  function ribbons(time, pivot, first, second, intensity) {
    const fade = context.createLinearGradient(0, 0, width, 0);
    fade.addColorStop(0, color(first, 0));
    fade.addColorStop(.26, color(first, intensity * .35));
    fade.addColorStop(.67, color(second, intensity));
    fade.addColorStop(1, color(first, 0));
    context.fillStyle = fade;
    context.lineWidth = 1;
    context.strokeStyle = color(second, intensity * .65);

    for (let band = 0; band < 5; band++) {
      const phase = time * .42 + band * .52;
      const rise = Math.sin(phase) * height * .095;
      const base = height * (pivot + (band - 2) * .061) + offsetY * .45;
      const thickness = height * (.042 + band * .004);
      const left = base + height * .33;
      const right = base - height * .28;
      const middle = base + rise;
      context.beginPath();
      context.moveTo(-width * .08, left);
      context.bezierCurveTo(width * .24, left - rise, width * .33, middle - height * .14, width * .58, middle);
      context.bezierCurveTo(width * .77, middle + rise, width * .84, right - rise, width * 1.06, right);
      context.bezierCurveTo(width * .82, right + thickness, width * .76, middle + rise + thickness, width * .58, middle + thickness);
      context.bezierCurveTo(width * .33, middle - height * .14 + thickness, width * .23, left - rise + thickness, -width * .08, left + thickness);
      context.closePath();
      context.fill();
      context.stroke();
    }
  }

  function rings(time, x, y, radius, rgb, opacity) {
    context.save();
    context.translate(width * x + offsetX, height * y + offsetY);
    context.rotate(-.37);
    context.lineWidth = .9;
    for (let ring = 0; ring < 5; ring++) {
      const rx = radius * (.45 + ring * .2);
      const ry = rx * .55;
      const phase = time * (.22 + ring * .024) + ring * 1.38;
      context.beginPath();
      context.ellipse(0, 0, rx, ry, 0, 0, tau);
      context.strokeStyle = color(rgb, opacity * (1 - ring * .095));
      context.stroke();
      const px = Math.cos(phase) * rx;
      const py = Math.sin(phase) * ry;
      context.beginPath();
      context.arc(px, py, 3.2 + ring * .22, 0, tau);
      context.fillStyle = color(rgb, opacity * 1.7);
      context.fill();
    }
    context.restore();
  }

  function grid(time, horizon, vanishing, rgb) {
    const horizonY = height * horizon;
    const vanishingX = width * vanishing + offsetX * .7;
    const floor = height * 1.07;
    const fade = context.createLinearGradient(0, horizonY, 0, floor);
    fade.addColorStop(0, color(rgb, 0));
    fade.addColorStop(.35, color(rgb, .045));
    fade.addColorStop(1, color(rgb, .27));
    context.strokeStyle = fade;
    context.lineWidth = 1;
    context.beginPath();
    for (let column = -12; column <= 12; column++) {
      context.moveTo(vanishingX + column * width * .0045, horizonY);
      context.lineTo(vanishingX + column * width * .135, floor);
    }
    const progress = (time * .15) % 1;
    for (let row = 0; row < 12; row++) {
      const depth = (row + progress) / 12;
      const y = horizonY + (floor - horizonY) * Math.pow(depth, 2.2);
      context.moveTo(0, y);
      context.lineTo(width, y);
    }
    context.stroke();
  }

  const scenes = {
    hero(time) {
      glow(.82, .26 + Math.sin(time * .37) * .07, width * .63, secondary, .34);
      glow(.79, .68, width * .38, accent, .18);
      ribbons(time, .63, secondary, accent, .13);
      rings(time, .82, .41, Math.min(width, height) * .57, accent, .25);
    },
    mq(time) {
      glow(.25 + Math.sin(time * .29) * .13, .29, width * .65, white, .34);
      glow(.84, .68 + Math.cos(time * .23) * .14, width * .7, "235,120,245", .44);
      ribbons(time * .7, .48, "157,103,234", white, .15);
    },
    work(time) {
      glow(.68, .21 + Math.sin(time * .32) * .09, width * .52, "128,119,255", .34);
      glow(.26, .72, width * .58, "42,129,210", .27);
      ribbons(time + 2, .43, "112,114,235", aqua, .23);
      rings(time, .59, .71, Math.min(width, height) * .64, lilac, .16);
    },
    sky(time) {
      glow(.83, .31, width * .58, accent, .24);
      context.lineWidth = 1.2;
      for (let line = 0; line < 9; line++) {
        const y = height * (.12 + line * .102) + offsetY * .48;
        const bend = width * (.50 + (line % 3) * .08);
        context.setLineDash([36 + line * 3, 17, 5, 12]);
        context.lineDashOffset = -(time * 34 + line * 16);
        context.beginPath();
        context.moveTo(bend - width * .16, y);
        context.lineTo(bend, y);
        context.lineTo(bend + width * .055, y + height * .047);
        context.lineTo(width + 15, y + height * .047);
        context.strokeStyle = color(line % 2 ? secondary : accent, .17);
        context.stroke();
      }
      context.setLineDash([]);
    },
    proc(time) {
      glow(.74, .51, width * .61, secondary, .24);
      grid(time, .32, .74, accent);
      rings(time, .78, .42, Math.min(width, height) * .42, secondary, .22);
    },
    forms(time) {
      glow(.69, .43, width * .54, accent, .19);
      grid(time * .78, .26, .6, secondary);
      context.strokeStyle = color(accent, .22);
      context.lineWidth = 2;
      for (let index = 0; index < 12; index++) {
        const x = width * (.16 + ((index * .37) % .77));
        const y = height * (.38 + ((time * .065 + index * .127) % .6));
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + 16 + (index % 4) * 13, y);
        context.stroke();
      }
    },
    lab(time) {
      glow(.78 + Math.sin(time * .3) * .13, .25, width * .53, accent, .32);
      glow(.67, .73 + Math.cos(time * .24) * .09, width * .49, secondary, .28);
      glow(.18, .86, width * .37, deep, .3);
      ribbons(time, .69, secondary, accent, .15);
    },
    contact(time) {
      const radius = Math.min(width, height) * .68;
      glow(.84, .55 + Math.sin(time * .25) * .09, width * .62, secondary, .33);
      glow(.92, .76, width * .45, accent, .21);
      rings(time, .96, .62, radius, accent, .26);
    },
  };

  function paint(time) {
    if (!panel) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.lineCap = "round";
    scenes[panel.id]?.(time);
  }

  function followScroll() {
    canvas.style.transform = "translateY(" + panel.scrollTop + "px)";
  }

  function measure() {
    if (!panel) return;
    width = Math.max(1, panel.clientWidth);
    height = Math.max(1, panel.clientHeight);
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelsWide = Math.round(width * ratio);
    const pixelsHigh = Math.round(height * ratio);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    followScroll();
    paint(motionPreference.matches ? 2 : elapsed);
  }

  const observer = new ResizeObserver(measure);

  function animate(now) {
    if (!lastFrame || now - lastFrame >= 30) {
      elapsed += lastFrame ? Math.min((now - lastFrame) / 1000, .08) : 0;
      lastFrame = now;
      offsetX += (targetX - offsetX) * .075;
      offsetY += (targetY - offsetY) * .075;
      paint(elapsed);
    }
    animation = requestAnimationFrame(animate);
  }

  function refresh() {
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    lastFrame = 0;
    if (!panel) return;

    const style = getComputedStyle(document.documentElement);
    accent = paletteColor(style, "--a", aqua);
    secondary = paletteColor(style, "--b", "92,135,255");
    deep = paletteColor(style, "--c", "80,88,210");
    if (motionPreference.matches) offsetX = offsetY = 0;
    measure();
    if (!motionPreference.matches && !document.hidden) animation = requestAnimationFrame(animate);
  }

  function activate(nextPanel) {
    if (panel === nextPanel) return;
    if (panel) panel.removeEventListener("scroll", followScroll);
    observer.disconnect();
    panel = nextPanel;
    panel.prepend(canvas);
    canvas.dataset.scene = panel.id;
    panel.addEventListener("scroll", followScroll, { passive: true });
    observer.observe(panel);
    elapsed = 0;
    refresh();
  }

  window.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || motionPreference.matches) return;
    targetX = (event.clientX / window.innerWidth - .5) * 50;
    targetY = (event.clientY / window.innerHeight - .5) * 38;
  }, { passive: true });

  return { activate, refresh };
}
