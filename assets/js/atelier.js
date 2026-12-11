const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const backgrounds = createPanelBackgrounds(motion);
const canHover = matchMedia("(hover: hover)");
const ld = key => { try { return localStorage.getItem(key); } catch { return null; } };
const sv = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
function storedIndex(key, length) {
  const index = Number(ld(key));
  return Number.isInteger(index) && index >= 0 && index < length ? index : 0;
}
const projectDirectory = "assets/projects/";
const projects = [
  { id: "santa-clara", name: "Instituto Santa Clara", kind: "institution",
    image: "santa-clara-escritorio.webp", mobile: "santa-clara-movil.webp", accent: "#eac66c",
    link: "https://institutosantaclara.edu.hn/" },
  { id: "takisa", name: "La Takisa", kind: "food", image: "la-takisa-escritorio.webp", scrollImage: "takisa-recorrido.webp",
    link: "https://la-takisa-pedidos.onrender.com/", accent: "#ffb466" },
  { id: "ara", name: "ARA Residences", kind: "hospitality", image: "ara-residences-v2.webp",
    scrollImage: "ara-recorrido.webp", accent: "#c9a67b" },
  { id: "trattoria", name: "La Trattoria", kind: "food", image: "la-trattoria-v2.webp", accent: "#f58e64" },
  { id: "flowy", name: "Flowify", kind: "productivity", image: "flowify-v2.webp", scrollImage: "flowify-recorrido.webp", accent: "#bb9cff" },
  { id: "bytech", name: "Byte Tech", kind: "store", image: "byte-tech-v2.webp", scrollImage: "bytetech-recorrido.webp", accent: "#47dbbd" },
  { id: "metrix", name: "Metrix Live", kind: "dashboard", image: "metrix-live-v2.webp",
    scrollImage: "metrix-recorrido.webp", accent: "#ef97ff" },
  { id: "azrael", name: "Azrael", kind: "store", image: "azrael-v2.webp", scrollImage: "azrael-recorrido.webp", accent: "#c1c8d8" },
  { id: "coffee", name: "Fan Coffee", kind: "web", image: "fan-coffee-v6.webp",
    scrollImage: "fan-coffee-recorrido.webp", accent: "#d8a479" },
  { id: "helados", name: "Azrales Helados", kind: "web", image: "azrales-escritorio.webp", scrollImage: "helados-recorrido.webp",
    repository: "https://github.com/suazohazael49-png/misitiohelados-web", accent: "#f7a4cd" },
  { id: "titan", name: "Titan Fitness", kind: "web", image: "titan-fitness-v2.webp",
    scrollImage: "titan-recorrido.webp", accent: "#ff655c" },
  { id: "nexus", name: "Nexus Studio", kind: "branding", image: "nexus-studio-v2.webp",
    scrollImage: "nexus-recorrido.webp", accent: "#69e6ce" },
  { id: "mentesana", name: "MenteSana PRO", kind: "web", image: "mentesana-pro-v2.webp", accent: "#a591ff" },
  { id: "airb", name: "Airbnb Riviera", kind: "web", image: "airbnb-riviera.webp", accent: "#ddbb70" },
];
const byId = new Map(projects.map(project => [project.id, project]));
const track = $("#track");
const viewport = $("#vp");
const panels = [...track.children];
const anchors = $$("a[href^='#']");
const gallery = $("#showcase");
const arcStage = $("#arc-stage");
const modal = $("#ov");
const play = $("#play");
const caseImage = $("#case-image");
const labels = { hero: "home", mq: "technologies", work: "n3", sky: "services", proc: "n7", forms: "n4", lab: "n5", contact: "n6" };

let lang = Object.hasOwn(T, ld("lang")) ? ld("lang") : "es";
let activePanel = 0;
let activeProject = 0;
let galleryPlaying = !motion.matches;
let galleryTimer;
let openProject;
let returnFocus;
let menuOpen = false;
let swipe;
let lastNavigation = -Infinity;
let lastArcWheel = -Infinity;
let suppressGalleryClickUntil = 0;

function ui(key) {
  return UI[lang][key] ?? T[lang][key];
}

function projectKind(project) {
  return project.kind === "institution" ? ui("institution") : EX[lang].kind[project.kind];
}

function projectSummary(project) {
  return CASE_COPY[lang][project.id] ?? EX[lang].desc[project.id];
}

function makeButton(text, handler) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.addEventListener("click", handler);
  return button;
}

function forwardMark() {
  const arrow = makeText("span", "", "icon-forward");
  arrow.setAttribute("aria-hidden", "true");
  return arrow;
}

function makeText(tag, text, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

const dots = panels.map((panel, index) => makeButton("", () => changePanel(index)));
$("#dots").append(...dots);

function updateLanguage(next) {
  lang = Object.hasOwn(T, next) ? next : "es";
  sv("lang", lang);
  root.lang = lang;
  $("#lang").value = lang;
  $$("[data-i]").forEach(element => element.textContent = ui(element.dataset.i));
  $$("[data-ui]").forEach(element => element.textContent = ui(element.dataset.ui));
  $("#lang").setAttribute("aria-label", ui("language"));
  $(".topnav").setAttribute("aria-label", ui("mainNav"));
  $(".panel-navigation").setAttribute("aria-label", ui("sections"));
  $("#site-topline").textContent = EX[lang].topline;
  $("#work-kicker").textContent = EX[lang].workKicker;
  $("#arc-caption").textContent = EX[lang].workControl;
  $("#arc-hint-touch").textContent = ARC_TOUCH[lang];
  $("#al").setAttribute("aria-label", ui("previousSection"));
  $("#ar").setAttribute("aria-label", ui("nextSection"));
  $("#pv").setAttribute("aria-label", ui("previousProject"));
  $("#nx").setAttribute("aria-label", ui("nextProject"));
  $("#cl").setAttribute("aria-label", ui("x"));
  dots.forEach((button, index) => button.setAttribute("aria-label", ui(labels[panels[index].id])));
  $$("[data-open]").forEach(link => link.setAttribute("aria-label", ui("case") + " · " + byId.get(link.dataset.open).name));
  updateMenuLabel();
  updateArcLabels();
  renderContactLinks();
  renderDemo();
  if (openProject) updateCaseCopy(openProject);
}

function changePanel(index, { history = true, focus = false } = {}) {
  if (index < 0 || index >= panels.length) return;
  const previous = panels[activePanel];
  const shouldFocus = focus || (index !== activePanel && previous.contains(document.activeElement));
  activePanel = index;
  const selected = panels[index];
  document.body.dataset.panel = selected.id;
  track.style.transform = "translateX(" + (-index * 100) + "%)";
  panels.forEach((panel, number) => {
    panel.classList.toggle("cur", number === index);
    panel.inert = number !== index;
  });
  dots.forEach((dot, number) => {
    if (number === index) dot.setAttribute("aria-current", "step");
    else dot.removeAttribute("aria-current");
  });
  anchors.forEach(link => {
    if (link.hash === "#" + selected.id && !link.dataset.open) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  $("#al").disabled = index === 0;
  $("#ar").disabled = index === panels.length - 1;
  $("#bar").style.width = (index / (panels.length - 1) * 100) + "%";
  if (history && location.hash !== "#" + selected.id && (index !== 0 || location.hash)) {
    window.history.pushState(null, "", "#" + selected.id);
  }
  if (shouldFocus) selected.focus({ preventScroll: true });
  viewport.scrollLeft = 0;
  backgrounds.activate(selected);
  scheduleGallery();
  updateTechnologyPanel();
}

function goToHash() {
  const index = panels.findIndex(panel => "#" + panel.id === location.hash);
  changePanel(Math.max(0, index), { history: false });
}

function updateMenuLabel() {
  $("#mt").setAttribute("aria-label", ui(menuOpen ? "closeMenu" : "openMenu"));
}

function toggleMenu(open, restore = false) {
  menuOpen = open;
  $("#sb").inert = !open;
  $("#mk").hidden = !open;
  viewport.inert = open;
  $(".panel-navigation").inert = open;
  $("#sb").classList.toggle("o", open);
  $("#mt").classList.toggle("o", open);
  $("#mt").setAttribute("aria-expanded", String(open));
  updateMenuLabel();
  if (open) $("#sb a").focus();
  else if (restore) $("#mt").focus();
  scheduleGallery();
}

const arcCards = projects.map((project, index) => {
  const number = String(index + 1).padStart(2, "0");
  const card = makeButton("", () => {
    if (performance.now() < suppressGalleryClickUntil) return;
    if (index === activeProject) showProject(project, card);
    else moveArc(index);
  });
  card.className = "arc-card";
  card.dataset.projectIndex = String(index);
  card.style.setProperty("--project-accent", project.accent);

  const head = makeText("span", "", "arc-card-top");
  head.setAttribute("aria-hidden", "true");
  head.append(makeText("span", "Sky Studio / Work"), makeText("b", number));

  const main = makeText("span", "", "arc-card-main");
  if (project.image) {
    const image = document.createElement("img");
    image.className = "arc-card-image";
    image.src = projectDirectory + project.image;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.draggable = false;
    image.addEventListener("load", () => card.classList.add("has-image"));
    if (project.mobile) {
      const picture = document.createElement("picture");
      const source = document.createElement("source");
      source.media = "(max-width: 760px)";
      source.srcset = projectDirectory + project.mobile;
      picture.append(source, image);
      main.append(picture);
    } else main.append(image);
  }
  if (project.scrollImage) {
    const scrollImage = document.createElement("img");
    scrollImage.className = "arc-card-image arc-scroll-preview";
    scrollImage.src = projectDirectory + project.scrollImage;
    scrollImage.alt = "";
    scrollImage.loading = "lazy";
    scrollImage.decoding = "async";
    scrollImage.draggable = false;
    main.append(scrollImage);
  }
  main.append(
    makeText("span", "Project / " + number, "arc-card-id"),
    makeText("span", project.name, "arc-card-title")
  );

  const footer = makeText("span", "", "arc-card-foot");
  const status = makeText("span", "", "arc-card-status");
  footer.append(status, forwardMark());
  card.append(head, main, footer);
  return { card, status };
});
arcStage.append(...arcCards.map(item => item.card));
$("#project-total").textContent = String(projects.length).padStart(2, "0");

function updateArcLabels() {
  arcCards.forEach(({ card, status }, index) => {
    const project = projects[index];
    card.setAttribute("aria-label", ui("case") + " · " + project.name);
    status.textContent = projectKind(project);
  });
  updatePlayControl();
}

function layoutArc() {
  const count = arcCards.length;
  const half = Math.floor(count / 2);
  arcCards.forEach(({ card }, index) => {
    const offset = (index - activeProject + count + half) % count - half;
    const slot = Math.max(-3, Math.min(3, offset));
    const depth = Math.abs(slot);
    const visible = depth <= 2;
    const active = depth === 0;
    card.classList.toggle("is-current", active);
    card.classList.toggle("is-out", !visible);
    card.inert = !visible;
    card.tabIndex = active ? 0 : -1;
    if (active) card.setAttribute("aria-current", "true");
    else card.removeAttribute("aria-current");
    card.style.setProperty("--arc-slot", slot);
    card.style.setProperty("--arc-depth", depth * depth);
    card.style.setProperty("--arc-tilt", slot * 6 + "deg");
    card.style.setProperty("--arc-scale", 1 - depth * .085);
    card.style.setProperty("--arc-opacity", visible ? 1 - depth * .23 : 0);
    card.style.zIndex = String(10 - depth);
  });
  $("#project-counter").textContent = String(activeProject + 1).padStart(2, "0");
}

function moveArc(index) {
  const hadCardFocus = arcStage.contains(document.activeElement);
  activeProject = (index + arcCards.length) % arcCards.length;
  layoutArc();
  if (hadCardFocus) arcCards[activeProject].card.focus({ preventScroll: true });
  scheduleGallery();
}

function updatePlayControl() {
  play.setAttribute("aria-label", ui(galleryPlaying ? "autopause" : "autoplay"));
  play.title = play.getAttribute("aria-label");
  play.firstElementChild.textContent = galleryPlaying ? "Ⅱ" : "▷";
}
function scheduleGallery(explicit = false) {
  clearTimeout(galleryTimer);
  const hovering = canHover.matches && gallery.matches(":hover");
  const reading = hovering || gallery.contains(document.activeElement);
  const canPlay = galleryPlaying && panels[activePanel].id === "work" && !document.hidden &&
    !menuOpen && !modal.open && (explicit || document.activeElement === play || !reading);
  if (canPlay) galleryTimer = setTimeout(() => moveArc(activeProject + 1), 5500);
}

function updateCaseCopy(project) {
  $("#case-category").textContent = projectKind(project);
  $("#project-title").textContent = project.name;
  $("#project-description").textContent = projectSummary(project);
  const facts = project.id === "santa-clara" ? ui("schoolPoints").split(" / ") : [];
  const points = $("#project-points");
  points.replaceChildren(...facts.map(fact => makeText("li", fact)));
  points.hidden = !facts.length;
  const link = $("#project-link");
  link.hidden = !(project.link || project.repository);
  if (link.hidden) link.removeAttribute("href");
  else {
    link.href = project.link || project.repository;
    link.textContent = ui(project.link ? "liveSite" : "sourceCode");
    link.append(forwardMark());
  }
}

function switchDevice(useMobile) {
  if (!openProject?.image) return;
  const mobile = Boolean(useMobile && openProject.mobile);
  caseImage.src = projectDirectory + (mobile ? openProject.mobile : openProject.image);
  caseImage.alt = openProject.name + " · " + ui(mobile ? "mobile" : "desktop");
  const [width, height] = mobile ? [430, 900] : [1440, 900];
  caseImage.width = width;
  caseImage.height = height;
  caseImage.classList.toggle("device-mobile", mobile);
  $("#desktop").setAttribute("aria-pressed", String(!mobile));
  $("#mobile").setAttribute("aria-pressed", String(mobile));
}

function showProject(project, trigger = document.activeElement) {
  if (modal.open) return;
  openProject = project;
  returnFocus = trigger;
  modal.style.setProperty("--case-accent", project.accent);
  const mark = $("#case-wordmark");
  mark.textContent = project.name;
  mark.hidden = Boolean(project.image);
  caseImage.hidden = !project.image;
  switchDevice(false);
  $("#devices").hidden = !project.mobile;
  updateCaseCopy(project);
  modal.showModal();
  $("#cl").focus();
  scheduleGallery();
}

function closeProject() {
  openProject = undefined;
  if (returnFocus instanceof HTMLElement && !returnFocus.closest("[inert]")) returnFocus.focus({ preventScroll: true });
  else if (panels[activePanel].id === "work") arcCards[activeProject].card.focus({ preventScroll: true });
  returnFocus = undefined;
  scheduleGallery();
}

function publicURL(value, domain) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && (url.hostname === domain || url.hostname === "www." + domain) && url.pathname !== "/") return url.href;
  } catch {}
  return "";
}
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT.email) ? CONTACT.email : "";
const whatsapp = /^\d{7,15}$/.test(CONTACT.whatsapp) ? "https://wa.me/" + CONTACT.whatsapp : "";
const channels = [
  [whatsapp, "WhatsApp"],
  [publicURL(CONTACT.facebook, "facebook.com"), "Facebook"],
  [publicURL(CONTACT.instagram, "instagram.com"), "Instagram"],
];

const contactForm = $("#f");
const contactEmail = $("#fe");
const contactTextFields = [$("#fn"), $("#fm")];

function renderContactLinks() {
  const container = $("#contact-links");
  container.replaceChildren();
  for (const [href, label] of channels) {
    if (!href) continue;
    const link = makeText("a", label, "btn");
    link.append(forwardMark());
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    container.append(link);
  }
  container.hidden = !container.childElementCount;
  contactForm.hidden = !(whatsapp || email);
  $("#contact-missing").hidden = !container.hidden || !contactForm.hidden;
  contactEmail.required = !whatsapp && Boolean(email);
  $("#contact-email-note").hidden = contactEmail.required;
  $("#contact-email-note").textContent = CONTACT_COPY[lang].optional;

  const submit = $("#contact-submit");
  const hint = $("#contact-channel-hint");
  submit.textContent = whatsapp ? CONTACT_COPY[lang].continue : ui("emailOpen");
  submit.append(forwardMark());
  hint.hidden = !whatsapp;
  hint.textContent = CONTACT_COPY[lang].hint;
  if (whatsapp) submit.setAttribute("aria-describedby", hint.id);
  else submit.removeAttribute("aria-describedby");
}

const rows = [["Teclado", 12], ["Mouse", 30]];
function renderDemo() {
  const table = $("#tb");
  table.replaceChildren();
  rows.forEach(([name, quantity], index) => {
    const row = document.createElement("tr");
    row.append(makeText("td", index + 1), makeText("td", name), makeText("td", quantity));
    const action = document.createElement("td");
    const button = makeButton("×", () => {
      rows.splice(index, 1);
      renderDemo();
      const next = table.querySelectorAll("button")[Math.min(index, rows.length - 1)];
      (next || $("#pn")).focus();
    });
    button.setAttribute("aria-label", ui("remove") + " " + name);
    action.append(button);
    row.append(action);
    table.append(row);
  });
}

$("#pf").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("#pn").value.trim();
  const quantity = $("#pq").valueAsNumber;
  if (!name || !Number.isInteger(quantity) || quantity < 1) {
    $("#pn").focus();
    return;
  }
  rows.push([name, quantity]);
  renderDemo();
  event.target.reset();
  $("#pn").focus();
});
for (const field of contactTextFields) {
  field.addEventListener("input", () => field.setCustomValidity(""));
}

contactForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!whatsapp && !email) return;

  for (const field of contactTextFields) {
    field.setCustomValidity(field.value.trim() ? "" : CONTACT_COPY[lang].empty);
  }
  if (!contactForm.reportValidity()) return;

  const [name, message] = contactTextFields.map(field => field.value.trim());
  const address = contactEmail.value.trim();
  if (whatsapp) {
    const lines = ["Hola, SKY STUDIO. Quiero consultar sobre un proyecto.", "", "Nombre: " + name];
    if (address) lines.push("Correo: " + address);
    lines.push("", "Mensaje:", message);

    const chat = new URL(whatsapp);
    chat.searchParams.set("text", lines.join("\n"));
    window.location.assign(chat.href);
    return;
  }

  const subject = encodeURIComponent("SKY STUDIO — " + name);
  const body = encodeURIComponent(message + "\n\n" + name + "\n" + address);
  window.location.href = "mailto:" + email + "?subject=" + subject + "&body=" + body;
});

$("#lang").addEventListener("change", event => updateLanguage(event.target.value));
$("#mt").addEventListener("click", () => toggleMenu(!menuOpen, menuOpen));
$("#mk").addEventListener("click", () => toggleMenu(false, true));
$("#al").addEventListener("click", () => changePanel(activePanel - 1));
$("#ar").addEventListener("click", () => changePanel(activePanel + 1));
$("#pv").addEventListener("click", () => moveArc(activeProject - 1));
$("#nx").addEventListener("click", () => moveArc(activeProject + 1));
$("#play").addEventListener("click", () => {
  galleryPlaying = !galleryPlaying;
  updatePlayControl();
  scheduleGallery(galleryPlaying);
});
$("#cl").addEventListener("click", () => modal.close());
$("#desktop").addEventListener("click", () => switchDevice(false));
$("#mobile").addEventListener("click", () => switchDevice(true));
modal.addEventListener("close", closeProject);
modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });

document.addEventListener("click", event => {
  const link = event.target.closest("a[href^='#']");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.hash === "#vp") {
    event.preventDefault();
    panels[activePanel].focus({ preventScroll: true });
    return;
  }
  const index = panels.findIndex(panel => "#" + panel.id === link.hash);
  if (index < 0) return;
  event.preventDefault();
  const shouldFocus = menuOpen || link.closest("#vp") !== null;
  if (menuOpen) toggleMenu(false);
  changePanel(index, { focus: shouldFocus });
  const project = byId.get(link.dataset.open);
  if (project) {
    moveArc(projects.indexOf(project));
    showProject(project, link);
  }
});
window.addEventListener("popstate", goToHash);
window.addEventListener("hashchange", goToHash);
window.addEventListener("keydown", event => {
  if (modal.open) return;
  if (menuOpen && event.key === "Escape") {
    toggleMenu(false, true);
    return;
  }
  if (menuOpen || event.target.closest?.("input,textarea,select,[contenteditable]")) return;
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  const direction = event.key === "ArrowRight" ? 1 : -1;
  if (event.target.closest?.("#showcase")) moveArc(activeProject + direction);
  else changePanel(activePanel + direction);
});

viewport.addEventListener("wheel", event => {
  if (event.defaultPrevented || event.ctrlKey || menuOpen || modal.open) return;
  if (event.target.closest("input,textarea,select,table,.pal,.fnt")) return;
  const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
  const delta = horizontal ? event.deltaX : event.deltaY;
  if (Math.abs(delta) < 12) return;
  const step = delta > 0 ? 1 : -1;
  const now = performance.now();
  if (event.target.closest("#arc-stage")) {
    event.preventDefault();
    if (now - lastArcWheel < 480) return;
    lastArcWheel = now;
    moveArc(activeProject + step);
    return;
  }

  const panel = panels[activePanel];
  const panelCanScroll = delta > 0 ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 3 : panel.scrollTop > 2;
  if (!horizontal && panelCanScroll) return;
  event.preventDefault();
  if (now - lastNavigation < 770) return;
  lastNavigation = now;
  changePanel(activePanel + step);
}, { passive: false });

viewport.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest("input,textarea,select,summary")) return;
  const inGallery = Boolean(event.target.closest("#arc-stage"));
  if (!inGallery && event.pointerType !== "touch") return;
  const card = event.target.closest(".arc-card");
  swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, inGallery, card };
});
window.addEventListener("pointerup", event => {
  if (swipe?.id !== event.pointerId) return;
  const { x, y, inGallery, card } = swipe;
  swipe = undefined;
  const dx = event.clientX - x;
  const dy = event.clientY - y;
  if (card && dy < -70 && Math.abs(dy) > Math.abs(dx) * 1.35) {
    const index = Number(card.dataset.projectIndex);
    suppressGalleryClickUntil = performance.now() + 280;
    moveArc(index);
    showProject(projects[index], card);
    return;
  }
  if (Math.abs(dx) < 58 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const step = dx < 0 ? 1 : -1;
  if (inGallery) {
    suppressGalleryClickUntil = performance.now() + 280;
    moveArc(activeProject + step);
  } else changePanel(activePanel + step);
});
window.addEventListener("pointercancel", () => { swipe = undefined; });
gallery.addEventListener("pointerenter", () => scheduleGallery());
gallery.addEventListener("pointerleave", () => scheduleGallery());
gallery.addEventListener("focusin", () => scheduleGallery());
gallery.addEventListener("focusout", () => queueMicrotask(() => scheduleGallery()));
document.addEventListener("visibilitychange", () => {
  backgrounds.refresh();
  scheduleGallery();
  updateTechnologyPanel();
});
motion.addEventListener("change", () => {
  if (motion.matches) galleryPlaying = false;
  updatePlayControl();
  backgrounds.refresh();
  scheduleGallery();
  updateTechnologyPanel();
});

const technologyWords = ["SCROLL", "FORMS", "RESPONSIVE", "SKY", "HTML", "CSS", "JAVASCRIPT", "PHP", "MYSQL", "LANDINGS"];
const techHeadline = $("#tech-headline");
let technologyIndex = 0;
let technologyTimer;

function writeTechnologyWord() {
  const word = technologyWords[technologyIndex];
  techHeadline.style.setProperty("--word-span", String(word.length * .55));
  techHeadline.replaceChildren(makeText("span", word));
}

function prepareTechnologyPanel() {
  const tickerText = words => (words.join(" ● ") + " ● ").repeat(2);
  $(".tech-ticker-top").textContent = tickerText(technologyWords);
  const start = technologyWords.indexOf("JAVASCRIPT");
  $(".tech-ticker-bottom").textContent = tickerText([...technologyWords.slice(start), ...technologyWords.slice(0, start)]);
  writeTechnologyWord();
}

function updateTechnologyPanel() {
  clearInterval(technologyTimer);
  const active = panels[activePanel].id === "mq";
  $("#mq").classList.toggle("tech-running", active && !motion.matches && !document.hidden);
  if (!active) {
    technologyIndex = 0;
    if (techHeadline.textContent !== technologyWords[0]) writeTechnologyWord();
    return;
  }
  if (motion.matches || document.hidden) return;
  technologyTimer = setInterval(() => {
    technologyIndex = (technologyIndex + 1) % technologyWords.length;
    writeTechnologyWord();
  }, 2400);
}

document.addEventListener("DOMContentLoaded", () => {
  panels.forEach(panel => panel.tabIndex = -1);
  updateLanguage(lang);
  applyAll();
  layoutArc();
  prepareTechnologyPanel();
  goToHash();
});
