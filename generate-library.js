#!/usr/bin/env node
// Generates professional-library.excalidrawlib

const fs = require("fs");

const TS = 1717680000000;
let seed = 100000;
const nextSeed = () => (seed += 137);
const nextVN = () => seed + 1;

function baseEl(id, type, x, y, w, h, extra = {}) {
  const s = nextSeed();
  return {
    id, type, x, y, width: w, height: h,
    angle: 0,
    strokeColor: "#1e1e1e",
    backgroundColor: "transparent",
    fillStyle: "hachure",
    strokeWidth: 2,
    strokeStyle: "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: null,
    seed: s,
    version: 1,
    versionNonce: s + 1,
    isDeleted: false,
    boundElements: [],
    updated: TS,
    link: null,
    locked: false,
    ...extra,
  };
}

function textEl(id, x, y, w, h, text, containerId = null, fontSize = 16) {
  const s = nextSeed();
  return {
    id, type: "text", x, y, width: w, height: h,
    angle: 0,
    strokeColor: "#1e1e1e",
    backgroundColor: "transparent",
    fillStyle: "hachure",
    strokeWidth: 1,
    strokeStyle: "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: null,
    seed: s,
    version: 1,
    versionNonce: s + 1,
    isDeleted: false,
    boundElements: [],
    updated: TS,
    link: null,
    locked: false,
    text,
    fontSize,
    fontFamily: 1,
    textAlign: "center",
    verticalAlign: containerId ? "middle" : "top",
    containerId,
    originalText: text,
    lineHeight: 1.25,
    autoResize: true,
  };
}

function lineEl(id, x, y, points, extra = {}) {
  const [[x0, y0], [x1, y1]] = [points[0], points[points.length - 1]];
  const w = Math.abs(x1 - x0);
  const h = Math.abs(y1 - y0);
  const s = nextSeed();
  return {
    id, type: "line", x, y,
    width: w, height: h,
    angle: 0,
    strokeColor: "#1e1e1e",
    backgroundColor: "transparent",
    fillStyle: "hachure",
    strokeWidth: 2,
    strokeStyle: "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: null,
    seed: s,
    version: 1,
    versionNonce: s + 1,
    isDeleted: false,
    boundElements: [],
    updated: TS,
    link: null,
    locked: false,
    points,
    lastCommittedPoint: null,
    startBinding: null,
    endBinding: null,
    startArrowhead: null,
    endArrowhead: null,
    ...extra,
  };
}

// Apply groupIds to a list of elements
function grouped(elements, gid) {
  return elements.map((el) => ({ ...el, groupIds: [gid] }));
}

// ─── SIMPLE BOX ─────────────────────────────────────────────────────────────
function box(id, label, w = 160, h = 80, opts = {}) {
  const rid = `${id}-r`;
  const tid = `${id}-t`;
  const rect = baseEl(rid, "rectangle", 0, 0, w, h, {
    strokeStyle: opts.strokeStyle || "solid",
    backgroundColor: opts.bg || "transparent",
    fillStyle: opts.fillStyle || "hachure",
    roundness: opts.rounded ? { type: 3 } : null,
    boundElements: [{ type: "text", id: tid }],
  });
  const txt = textEl(tid, 4, (h - 20) / 2, w - 8, 20, label, rid, opts.fontSize || 16);
  return grouped([rect, txt], `${id}-g`);
}

// ─── CYLINDER ───────────────────────────────────────────────────────────────
function cylinder(id, label, w = 140, totalH = 90) {
  const lidH = 20;
  const bodyH = totalH - lidH / 2;
  const rid = `${id}-body`;
  const tid = `${id}-lbl`;
  const body = baseEl(rid, "rectangle", 0, lidH / 2, w, bodyH, {
    boundElements: [{ type: "text", id: tid }],
  });
  const topLid = baseEl(`${id}-top`, "ellipse", 0, 0, w, lidH, {
    fillStyle: "solid",
    backgroundColor: "#ffffff",
    roundness: { type: 2 },
  });
  const txt = textEl(tid, 4, lidH / 2 + (bodyH - 20) / 2, w - 8, 20, label, rid);
  return grouped([body, topLid, txt], `${id}-g`);
}

// ─── PERSON ─────────────────────────────────────────────────────────────────
function person(id, label) {
  const head = baseEl(`${id}-head`, "ellipse", 36, 0, 28, 28, { roundness: { type: 2 } });
  const body = lineEl(`${id}-body`, 50, 28, [[0, 0], [0, 28]]);
  const arms = lineEl(`${id}-arms`, 26, 42, [[0, 0], [48, 0]]);
  const legL = lineEl(`${id}-legl`, 50, 56, [[0, 0], [-18, 24]]);
  const legR = lineEl(`${id}-legr`, 50, 56, [[0, 0], [18, 24]]);
  const lbl = textEl(`${id}-lbl`, 0, 84, 100, 20, label, null, 16);
  return grouped([head, body, arms, legL, legR, lbl], `${id}-g`);
}

// ─── DIAMOND ────────────────────────────────────────────────────────────────
function diamond(id, label, w = 160, h = 90) {
  const rid = `${id}-r`;
  const tid = `${id}-t`;
  const shape = baseEl(rid, "diamond", 0, 0, w, h, {
    boundElements: [{ type: "text", id: tid }],
  });
  const txt = textEl(tid, 4, (h - 20) / 2, w - 8, 20, label, rid, 14);
  return grouped([shape, tid], `${id}-g`).map((el) =>
    el.id === tid ? txt : el
  );
}

// ─── CIRCLE ─────────────────────────────────────────────────────────────────
function circle(id, label, d = 60) {
  const rid = `${id}-r`;
  const tid = `${id}-t`;
  const shape = baseEl(rid, "ellipse", 0, 0, d, d, {
    roundness: { type: 2 },
    boundElements: [{ type: "text", id: tid }],
  });
  const txt = textEl(tid, 4, (d - 20) / 2, d - 8, 20, label, rid, 14);
  return grouped([shape, txt], `${id}-g`);
}

// ─── STICKY NOTE ────────────────────────────────────────────────────────────
function stickyNote(id, label, bg = "#fff3bf") {
  const rid = `${id}-r`;
  const tid = `${id}-t`;
  const rect = baseEl(rid, "rectangle", 0, 0, 160, 120, {
    backgroundColor: bg,
    fillStyle: "solid",
    roughness: 1,
    boundElements: [{ type: "text", id: tid }],
  });
  const txt = textEl(tid, 8, 50, 144, 20, label, rid, 16);
  return grouped([rect, txt], `${id}-g`);
}

// ─── CARD WITH HEADER ────────────────────────────────────────────────────────
function cardWithHeader(id, headerText, bodyText, w = 200, h = 110, headerBg = "#e9ecef") {
  const rid = `${id}-r`;
  const hid = `${id}-h`;
  const bid = `${id}-b`;
  const card = baseEl(rid, "rectangle", 0, 0, w, h, { strokeWidth: 2 });
  const header = baseEl(hid, "rectangle", 0, 0, w, 30, {
    backgroundColor: headerBg,
    fillStyle: "solid",
    strokeWidth: 1,
  });
  const headerTxt = textEl(`${id}-ht`, 0, 5, w, 20, headerText, null, 14);
  const bodyTxt = textEl(bid, 8, 38, w - 16, h - 46, bodyText, null, 13);
  return grouped([card, header, headerTxt, bodyTxt], `${id}-g`);
}

// ─── PIPELINE (CI/CD) ────────────────────────────────────────────────────────
function pipeline(id, stages) {
  const els = [];
  const bh = 50, bw = 100, gap = 20;
  const totalW = stages.length * bw + (stages.length - 1) * gap;
  stages.forEach((label, i) => {
    const x = i * (bw + gap);
    const rid = `${id}-s${i}-r`;
    const tid = `${id}-s${i}-t`;
    els.push(baseEl(rid, "rectangle", x, 0, bw, bh, {
      boundElements: [{ type: "text", id: tid }],
    }));
    els.push(textEl(tid, x + 4, (bh - 20) / 2, bw - 8, 20, label, rid, 13));
    if (i < stages.length - 1) {
      const arrowId = `${id}-arr${i}`;
      const ax = x + bw;
      const s = nextSeed();
      els.push({
        id: arrowId, type: "arrow", x: ax, y: bh / 2,
        width: gap, height: 0,
        angle: 0, strokeColor: "#1e1e1e", backgroundColor: "transparent",
        fillStyle: "hachure", strokeWidth: 2, strokeStyle: "solid",
        roughness: 1, opacity: 100, groupIds: [], frameId: null,
        roundness: { type: 2 }, seed: s, version: 1, versionNonce: s + 1,
        isDeleted: false, boundElements: [], updated: TS, link: null, locked: false,
        points: [[0, 0], [gap, 0]],
        lastCommittedPoint: null,
        startBinding: null, endBinding: null,
        startArrowhead: null, endArrowhead: "arrow",
      });
    }
  });
  return grouped(els, `${id}-g`);
}

// ─── BROWSER ────────────────────────────────────────────────────────────────
function browser(id) {
  const w = 220, h = 150;
  const mainR = baseEl(`${id}-main`, "rectangle", 0, 0, w, h, {
    strokeWidth: 2,
    roundness: { type: 3 },
  });
  const toolbar = baseEl(`${id}-tb`, "rectangle", 0, 0, w, 32, {
    backgroundColor: "#e9ecef", fillStyle: "solid",
    strokeWidth: 1, roundness: { type: 3 },
  });
  const urlBar = baseEl(`${id}-url`, "rectangle", 50, 8, 150, 16, {
    backgroundColor: "#ffffff", fillStyle: "solid", strokeWidth: 1,
    roundness: { type: 3 },
  });
  const dot1 = baseEl(`${id}-d1`, "ellipse", 8, 9, 12, 12, {
    backgroundColor: "#ff6b6b", fillStyle: "solid", strokeWidth: 1,
    roundness: { type: 2 },
  });
  const dot2 = baseEl(`${id}-d2`, "ellipse", 24, 9, 12, 12, {
    backgroundColor: "#ffd43b", fillStyle: "solid", strokeWidth: 1,
    roundness: { type: 2 },
  });
  const dot3 = baseEl(`${id}-d3`, "ellipse", 40, 9, 12, 12, {
    backgroundColor: "#69db7c", fillStyle: "solid", strokeWidth: 1,
    roundness: { type: 2 },
  });
  const lbl = textEl(`${id}-lbl`, 0, 100, w, 20, "Browser", null, 16);
  return grouped([mainR, toolbar, urlBar, dot1, dot2, dot3, lbl], `${id}-g`);
}

// ─── MOBILE PHONE ────────────────────────────────────────────────────────────
function mobilePhone(id, label = "Mobile App") {
  const w = 90, h = 160;
  const phone = baseEl(`${id}-p`, "rectangle", 0, 0, w, h, {
    strokeWidth: 2, roundness: { type: 3 },
  });
  const screen = baseEl(`${id}-sc`, "rectangle", 8, 28, w - 16, h - 60, {
    backgroundColor: "#e9ecef", fillStyle: "solid", strokeWidth: 1,
  });
  const home = baseEl(`${id}-hb`, "ellipse", w / 2 - 8, h - 22, 16, 16, {
    strokeWidth: 1, roundness: { type: 2 },
  });
  const lbl = textEl(`${id}-lbl`, 0, h + 4, w, 20, label, null, 14);
  return grouped([phone, screen, home, lbl], `${id}-g`);
}

// ─── FILE STORAGE (FOLDER) ────────────────────────────────────────────────────
function folder(id, label = "File Storage") {
  const body = baseEl(`${id}-body`, "rectangle", 0, 20, 160, 90, {
    strokeWidth: 2,
  });
  const tab = baseEl(`${id}-tab`, "rectangle", 0, 12, 70, 20, {
    strokeWidth: 2,
    roundness: { type: 3 },
  });
  const lbl = textEl(`${id}-lbl`, 0, 118, 160, 20, label, null, 16);
  return grouped([body, tab, lbl], `${id}-g`);
}

// ─── PHONE WIREFRAME (UX Mobile Screen) ────────────────────────────────────────
function mobileScreen(id) {
  const w = 100, h = 180;
  const phone = baseEl(`${id}-p`, "rectangle", 0, 0, w, h, {
    strokeWidth: 2, roundness: { type: 3 },
  });
  const screen = baseEl(`${id}-sc`, "rectangle", 6, 20, w - 12, h - 50, {
    strokeWidth: 1,
  });
  const speaker = baseEl(`${id}-sp`, "rectangle", w / 2 - 14, 6, 28, 6, {
    strokeWidth: 1, roundness: { type: 3 },
    backgroundColor: "#868e96", fillStyle: "solid",
  });
  const homeBtn = baseEl(`${id}-hb`, "ellipse", w / 2 - 9, h - 22, 18, 18, {
    strokeWidth: 1, roundness: { type: 2 },
  });
  const lbl = textEl(`${id}-lbl`, 0, h + 4, w, 20, "Mobile Screen", null, 14);
  return grouped([phone, screen, speaker, homeBtn, lbl], `${id}-g`);
}

// ─── WEB SCREEN ────────────────────────────────────────────────────────────
function webScreen(id) {
  const w = 260, h = 170;
  const monitor = baseEl(`${id}-m`, "rectangle", 0, 0, w, h, { strokeWidth: 2 });
  const topBar = baseEl(`${id}-tb`, "rectangle", 0, 0, w, 24, {
    backgroundColor: "#e9ecef", fillStyle: "solid", strokeWidth: 1,
  });
  const stand = lineEl(`${id}-st`, w / 2, h, [[0, 0], [0, 28]]);
  const base = lineEl(`${id}-base`, w / 2 - 35, h + 28, [[0, 0], [70, 0]]);
  const lbl = textEl(`${id}-lbl`, 0, h + 36, w, 20, "Web Screen", null, 14);
  return grouped([monitor, topBar, stand, base, lbl], `${id}-g`);
}

// ─── PERSONA CARD ────────────────────────────────────────────────────────────
function personaCard(id) {
  const w = 200, h = 140;
  const card = baseEl(`${id}-c`, "rectangle", 0, 0, w, h, { strokeWidth: 2, roundness: { type: 3 } });
  const avatarArea = baseEl(`${id}-av`, "ellipse", 80, 10, 40, 40, {
    strokeWidth: 1, roundness: { type: 2 },
  });
  const nameLine = baseEl(`${id}-nl`, "rectangle", 20, 58, 160, 12, {
    backgroundColor: "#dee2e6", fillStyle: "solid", strokeWidth: 0,
  });
  const line1 = baseEl(`${id}-l1`, "rectangle", 20, 80, 160, 8, {
    backgroundColor: "#e9ecef", fillStyle: "solid", strokeWidth: 0,
  });
  const line2 = baseEl(`${id}-l2`, "rectangle", 20, 96, 130, 8, {
    backgroundColor: "#e9ecef", fillStyle: "solid", strokeWidth: 0,
  });
  const line3 = baseEl(`${id}-l3`, "rectangle", 20, 112, 145, 8, {
    backgroundColor: "#e9ecef", fillStyle: "solid", strokeWidth: 0,
  });
  const lbl = textEl(`${id}-lbl`, 0, h + 4, w, 20, "Persona Card", null, 14);
  return grouped([card, avatarArea, nameLine, line1, line2, line3, lbl], `${id}-g`);
}

// ─── RETROSPECTIVE CARD ────────────────────────────────────────────────────────
function retroCard(id, category, bg) {
  const rid = `${id}-r`;
  const tid = `${id}-t`;
  const hid = `${id}-h`;
  const card = baseEl(rid, "rectangle", 0, 0, 180, 110, {
    backgroundColor: bg, fillStyle: "solid", strokeWidth: 2,
  });
  const header = baseEl(hid, "rectangle", 0, 0, 180, 28, {
    backgroundColor: bg, fillStyle: "solid", strokeWidth: 1,
  });
  const htxt = textEl(`${id}-ht`, 0, 4, 180, 20, category, null, 14);
  const btxt = textEl(tid, 8, 36, 164, 70, "", null, 13);
  return grouped([card, header, htxt, btxt], `${id}-g`);
}

// ─── VOTE DOT ────────────────────────────────────────────────────────────────
function voteDot(id) {
  const d = 30;
  const circle_el = baseEl(`${id}-c`, "ellipse", 0, 0, d, d, {
    backgroundColor: "#e03131", fillStyle: "solid",
    strokeWidth: 2, roughness: 1, roundness: { type: 2 },
  });
  return grouped([circle_el], `${id}-g`);
}

// ─── BUTTON (UX) ────────────────────────────────────────────────────────────
function uiButton(id) {
  const rid = `${id}-r`;
  const tid = `${id}-t`;
  const btn = baseEl(rid, "rectangle", 0, 0, 120, 40, {
    backgroundColor: "#e9ecef", fillStyle: "solid",
    roundness: { type: 3 }, strokeWidth: 2,
    boundElements: [{ type: "text", id: tid }],
  });
  const txt = textEl(tid, 4, 10, 112, 20, "Button", rid, 16);
  return grouped([btn, txt], `${id}-g`);
}

// ─── MODAL DIALOG ────────────────────────────────────────────────────────────
function modalDialog(id) {
  const w = 280, h = 200;
  const overlay = baseEl(`${id}-ov`, "rectangle", -20, -20, w + 40, h + 40, {
    backgroundColor: "#000000", fillStyle: "solid", opacity: 20, strokeWidth: 0,
  });
  const modal = baseEl(`${id}-m`, "rectangle", 0, 0, w, h, {
    backgroundColor: "#ffffff", fillStyle: "solid",
    strokeWidth: 2, roughness: 1, roundness: { type: 3 },
  });
  const titleBar = baseEl(`${id}-tb`, "rectangle", 0, 0, w, 36, {
    backgroundColor: "#f1f3f5", fillStyle: "solid", strokeWidth: 1,
  });
  const closeBtn = baseEl(`${id}-x`, "ellipse", w - 28, 10, 16, 16, {
    backgroundColor: "#ff6b6b", fillStyle: "solid", strokeWidth: 1,
    roundness: { type: 2 },
  });
  const titleTxt = textEl(`${id}-tt`, 12, 8, 200, 20, "Modal Dialog", null, 14);
  const footerLine = baseEl(`${id}-fl`, "rectangle", 0, h - 48, w, 1, {
    strokeWidth: 1,
  });
  const okBtn = baseEl(`${id}-ok`, "rectangle", w - 90, h - 36, 80, 28, {
    backgroundColor: "#1971c2", fillStyle: "solid",
    strokeWidth: 1, roundness: { type: 3 },
  });
  const okTxt = textEl(`${id}-okt`, w - 86, h - 32, 72, 20, "OK", null, 13);
  return grouped([overlay, modal, titleBar, closeBtn, titleTxt, footerLine, okBtn, okTxt], `${id}-g`);
}

// ─── NAVIGATION MENU ────────────────────────────────────────────────────────
function navMenu(id) {
  const w = 240, h = 36;
  const nav = baseEl(`${id}-nav`, "rectangle", 0, 0, w, h, {
    backgroundColor: "#212529", fillStyle: "solid", strokeWidth: 2,
  });
  [0, 1, 2, 3].forEach((i) => {
    const item = baseEl(`${id}-item${i}`, "rectangle", 8 + i * 58, 6, 50, 24, {
      backgroundColor: i === 0 ? "#1971c2" : "transparent",
      fillStyle: "solid", strokeWidth: 0,
      roundness: { type: 3 },
    });
    nav.boundElements = nav.boundElements || [];
  });
  const lbl = textEl(`${id}-lbl`, 0, h + 4, w, 20, "Navigation Menu", null, 14);
  const els = [nav];
  [0, 1, 2, 3].forEach((i) => {
    els.push(baseEl(`${id}-item${i}`, "rectangle", 8 + i * 58, 6, 50, 24, {
      backgroundColor: i === 0 ? "#1971c2" : "transparent",
      fillStyle: "solid", strokeWidth: 0,
      roundness: { type: 3 },
    }));
  });
  els.push(lbl);
  return grouped(els, `${id}-g`);
}

// ─── USER JOURNEY STEP ────────────────────────────────────────────────────────
function journeyStep(id) {
  const w = 160, h = 80;
  const rid = `${id}-r`;
  const tid = `${id}-t`;
  const rect = baseEl(rid, "rectangle", 0, 0, w, h, {
    backgroundColor: "#e3fafc", fillStyle: "solid",
    strokeWidth: 2, roundness: { type: 3 },
    boundElements: [{ type: "text", id: tid }],
  });
  const arrow_s = nextSeed();
  const arr = {
    id: `${id}-arr`, type: "arrow",
    x: w, y: h / 2,
    width: 36, height: 0,
    angle: 0, strokeColor: "#1e1e1e", backgroundColor: "transparent",
    fillStyle: "hachure", strokeWidth: 2, strokeStyle: "solid",
    roughness: 1, opacity: 100, groupIds: [], frameId: null,
    roundness: { type: 2 }, seed: arrow_s, version: 1, versionNonce: arrow_s + 1,
    isDeleted: false, boundElements: [], updated: TS, link: null, locked: false,
    points: [[0, 0], [36, 0]],
    lastCommittedPoint: null,
    startBinding: null, endBinding: null,
    startArrowhead: null, endArrowhead: "arrow",
  };
  const txt = textEl(tid, 8, (h - 20) / 2, w - 16, 20, "User Journey Step", rid, 13);
  return grouped([rect, arr, txt], `${id}-g`);
}

// ─── BUILD ALL LIBRARY ITEMS ───────────────────────────────────────────────

function item(id, elements) {
  return { id, status: "published", elements, created: TS };
}

const libraryItems = [
  // ══════════════════════════════════════════════════════════════
  // CATEGORY 1 – SOFTWARE ARCHITECTURE
  // ══════════════════════════════════════════════════════════════
  item("sa-user",          person("sa-user", "User")),
  item("sa-browser",       browser("sa-browser")),
  item("sa-mobile-app",    mobilePhone("sa-mobile-app")),
  item("sa-frontend",      box("sa-frontend", "Frontend", 160, 80, { bg: "#e7f5ff" })),
  item("sa-backend",       box("sa-backend", "Backend", 160, 80, { bg: "#f0fff4" })),
  item("sa-api-gateway",   box("sa-api-gw", "API Gateway", 160, 70, { bg: "#fff9db" })),
  item("sa-rest-api",      box("sa-rest", "REST API", 140, 60)),
  item("sa-graphql",       box("sa-gql", "GraphQL API", 150, 60, { bg: "#f8f0fc" })),
  item("sa-auth",          box("sa-auth", "Auth Service", 170, 70, { strokeStyle: "dashed" })),
  item("sa-authz",         box("sa-authz", "Authz Service", 170, 70, { strokeStyle: "dashed" })),
  item("sa-microservice",  box("sa-micro", "Microservice", 160, 70)),
  item("sa-database",      cylinder("sa-db", "Database")),
  item("sa-sql-db",        cylinder("sa-sql", "SQL Database")),
  item("sa-nosql-db",      cylinder("sa-nosql", "NoSQL Database")),
  item("sa-cache",         box("sa-cache", "Cache", 140, 60, { bg: "#fff9db" })),
  item("sa-redis",         cylinder("sa-redis", "Redis", 120, 80)),
  item("sa-msg-queue",     box("sa-mq", "Message Queue", 170, 70)),
  item("sa-kafka",         box("sa-kafka", "Kafka", 150, 70, { bg: "#fff0f6" })),
  item("sa-rabbitmq",      box("sa-rmq", "RabbitMQ", 150, 70)),
  item("sa-file-storage",  folder("sa-fs")),
  item("sa-object-storage",cylinder("sa-obj", "Object Storage")),
  item("sa-external",      box("sa-ext", "External System", 180, 80, { strokeStyle: "dashed" })),
  item("sa-third-party",   box("sa-3p", "3rd Party API", 170, 70, { strokeStyle: "dashed" })),
  item("sa-load-balancer", diamond("sa-lb", "Load Balancer", 180, 90)),
  item("sa-k8s",           box("sa-k8s", "Kubernetes Cluster", 200, 100, { strokeStyle: "dashed", bg: "#e7f5ff" })),
  item("sa-docker",        box("sa-docker", "Docker Container", 180, 80, { bg: "#e3fafc" })),

  // ══════════════════════════════════════════════════════════════
  // CATEGORY 2 – BUSINESS ANALYSIS
  // ══════════════════════════════════════════════════════════════
  item("ba-actor",         person("ba-actor", "Actor")),
  item("ba-stakeholder",   person("ba-stakeholder", "Stakeholder")),
  item("ba-goal",          box("ba-goal", "Business Goal", 180, 80, { bg: "#fff9db", rounded: true })),
  item("ba-req",           box("ba-req", "Requirement", 180, 70)),
  item("ba-func-req",      box("ba-freq", "Functional Req", 190, 70, { bg: "#f0fff4" })),
  item("ba-nfunc-req",     box("ba-nfreq", "Non-Functional Req", 200, 70, { bg: "#fff9db" })),
  item("ba-rule",          box("ba-rule", "Business Rule", 180, 70)),
  item("ba-assumption",    box("ba-assume", "Assumption", 170, 70, { strokeStyle: "dashed" })),
  item("ba-constraint",    box("ba-const", "Constraint", 170, 70, { bg: "#fff0f6" })),
  item("ba-risk",          box("ba-risk", "Risk", 150, 70, { bg: "#fff0f6", strokeStyle: "dashed" })),
  item("ba-decision",      diamond("ba-dec", "Decision", 160, 90)),
  item("ba-use-case",      circle("ba-uc", "Use Case", 140)),
  item("ba-process-step",  box("ba-step", "Process Step", 160, 70, { rounded: true })),
  item("ba-process-start", circle("ba-start", "Start", 60)),
  item("ba-process-end",   circle("ba-end", "End", 60)),
  item("ba-gateway",       diamond("ba-gw", "Gateway", 140, 80)),

  // ══════════════════════════════════════════════════════════════
  // CATEGORY 3 – AGILE & PRODUCT MANAGEMENT
  // ══════════════════════════════════════════════════════════════
  item("ag-epic",          box("ag-epic", "Epic", 200, 80, { bg: "#f8f0fc", strokeWidth: 3 })),
  item("ag-feature",       box("ag-feat", "Feature", 190, 80, { bg: "#e7f5ff" })),
  item("ag-story",         box("ag-story", "User Story", 200, 100, { bg: "#f0fff4" })),
  item("ag-task",          box("ag-task", "Task", 170, 70)),
  item("ag-bug",           box("ag-bug", "Bug", 150, 70, { bg: "#fff0f6" })),
  item("ag-sprint",        box("ag-sprint", "Sprint", 200, 100, { bg: "#e3fafc", strokeStyle: "dashed" })),
  item("ag-release",       box("ag-release", "Release", 180, 80, { bg: "#ebfbee" })),
  item("ag-backlog",       box("ag-backlog", "Backlog Item", 190, 80)),
  item("ag-priority",      box("ag-prio", "🔴 Priority", 140, 50, { bg: "#fff9db", fontSize: 14 })),
  item("ag-ac",            box("ag-ac", "Acceptance Criteria", 220, 100, { strokeStyle: "dashed" })),
  item("ag-story-map",     cardWithHeader("ag-sm", "Story Map Card", "", 200, 110, "#e7f5ff")),

  // ══════════════════════════════════════════════════════════════
  // CATEGORY 4 – MEETING & WORKSHOP
  // ══════════════════════════════════════════════════════════════
  item("mw-sticky-yellow",  stickyNote("mw-sy", "Sticky Note", "#fff3bf")),
  item("mw-sticky-blue",    stickyNote("mw-sb", "Sticky Note", "#e7f5ff")),
  item("mw-sticky-pink",    stickyNote("mw-sp", "Sticky Note", "#fff0f6")),
  item("mw-action",         cardWithHeader("mw-act", "⚡ Action Item", "Owner:\nDue:", 200, 110, "#ebfbee")),
  item("mw-parking-lot",    cardWithHeader("mw-pl", "🅿 Parking Lot", "", 200, 110, "#fff9db")),
  item("mw-question",       cardWithHeader("mw-q", "❓ Open Question", "", 200, 110, "#e7f5ff")),
  item("mw-decision-log",   cardWithHeader("mw-dl", "✅ Decision Log", "Decision:\nRationale:", 200, 130, "#ebfbee")),
  item("mw-risk-card",      cardWithHeader("mw-risk", "⚠️ Risk Card", "Impact:\nMitigation:", 200, 130, "#fff0f6")),
  item("mw-idea",           stickyNote("mw-idea", "💡 Idea", "#fff9db")),
  item("mw-vote",           voteDot("mw-vote")),
  item("mw-retro-well",     retroCard("mw-rw", "✅ Went Well", "#d3f9d8")),
  item("mw-retro-improve",  retroCard("mw-ri", "🔧 Improve", "#fff3bf")),
  item("mw-retro-action",   retroCard("mw-ra", "⚡ Action", "#ffd8a8")),
  item("mw-lessons",        cardWithHeader("mw-ll", "📚 Lessons Learned", "What:\nWhy:\nAction:", 220, 140, "#e3fafc")),

  // ══════════════════════════════════════════════════════════════
  // CATEGORY 5 – UX / UI
  // ══════════════════════════════════════════════════════════════
  item("ux-web-screen",    webScreen("ux-ws")),
  item("ux-mobile-screen", mobileScreen("ux-ms")),
  item("ux-dashboard",     box("ux-dash", "Dashboard", 280, 180, { strokeWidth: 2 })),
  item("ux-form",          cardWithHeader("ux-form", "Form", "[Label]  [_______]", 240, 160, "#f1f3f5")),
  item("ux-button",        uiButton("ux-btn")),
  item("ux-nav-menu",      navMenu("ux-nav")),
  item("ux-modal",         modalDialog("ux-modal")),
  item("ux-journey",       journeyStep("ux-jrn")),
  item("ux-persona",       personaCard("ux-persona")),

  // ══════════════════════════════════════════════════════════════
  // CATEGORY 6 – CLOUD & DEVOPS
  // ══════════════════════════════════════════════════════════════
  item("cd-aws",           box("cd-aws", "AWS Service", 160, 80, { bg: "#fff9db" })),
  item("cd-azure",         box("cd-azure", "Azure Service", 160, 80, { bg: "#e7f5ff" })),
  item("cd-cicd",          pipeline("cd-cicd", ["Source", "Build", "Test", "Deploy"])),
  item("cd-build",         box("cd-build", "Build Stage", 160, 70, { bg: "#fff9db" })),
  item("cd-test",          box("cd-test", "Test Stage", 160, 70, { bg: "#f0fff4" })),
  item("cd-deploy",        box("cd-deploy", "Deploy Stage", 160, 70, { bg: "#e3fafc" })),
  item("cd-monitor",       box("cd-mon", "Monitoring", 170, 80, { bg: "#e7f5ff" })),
  item("cd-logging",       cylinder("cd-log", "Logging", 140, 85)),
  item("cd-alerting",      box("cd-alert", "Alerting", 160, 70, { bg: "#fff0f6" })),
];

const output = {
  type: "excalidrawlib",
  version: 2,
  source: "https://excalidraw.com",
  libraryItems,
};

fs.writeFileSync(
  __dirname + "/professional-library.excalidrawlib",
  JSON.stringify(output, null, 2)
);

console.log(`✅ Library written: ${libraryItems.length} items, ${
  libraryItems.reduce((n, it) => n + it.elements.length, 0)
} elements total.`);
