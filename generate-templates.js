#!/usr/bin/env node
// Generates 10 Excalidraw template .excalidraw files

const fs = require("fs");
const path = require("path");

const TS = 1717680000000;
const OUT = path.join(__dirname, "templates");
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);

let _seed = 200000;
const S = () => (_seed += 137);

function baseEl(id, type, x, y, w, h, extra = {}) {
  const s = S();
  return {
    id, type, x, y, width: w, height: h,
    angle: 0, strokeColor: "#1e1e1e", backgroundColor: "transparent",
    fillStyle: "hachure", strokeWidth: 2, strokeStyle: "solid",
    roughness: 1, opacity: 100, groupIds: [], frameId: null,
    roundness: null, seed: s, version: 1, versionNonce: s + 1,
    isDeleted: false, boundElements: [], updated: TS, link: null, locked: false,
    ...extra,
  };
}

function txt(id, x, y, w, h, text, opts = {}) {
  const s = S();
  return {
    id, type: "text", x, y, width: w, height: h,
    angle: 0, strokeColor: "#1e1e1e", backgroundColor: "transparent",
    fillStyle: "hachure", strokeWidth: 1, strokeStyle: "solid",
    roughness: 1, opacity: 100, groupIds: [], frameId: null,
    roundness: null, seed: s, version: 1, versionNonce: s + 1,
    isDeleted: false, boundElements: [], updated: TS, link: null, locked: false,
    text, fontSize: opts.size || 16, fontFamily: 1,
    textAlign: opts.align || "center",
    verticalAlign: opts.va || "top",
    containerId: opts.container || null,
    originalText: text, lineHeight: 1.25, autoResize: true,
  };
}

function rect(id, x, y, w, h, opts = {}) {
  return baseEl(id, "rectangle", x, y, w, h, {
    backgroundColor: opts.bg || "transparent",
    fillStyle: opts.fillStyle || "hachure",
    strokeStyle: opts.stroke || "solid",
    strokeWidth: opts.sw || 2,
    roundness: opts.round ? { type: 3 } : null,
  });
}

function ellipse(id, x, y, w, h, opts = {}) {
  return baseEl(id, "ellipse", x, y, w, h, {
    backgroundColor: opts.bg || "transparent",
    fillStyle: opts.fillStyle || "hachure",
    roundness: { type: 2 },
    strokeWidth: opts.sw || 2,
  });
}

function diamond(id, x, y, w, h, opts = {}) {
  return baseEl(id, "diamond", x, y, w, h, {
    backgroundColor: opts.bg || "transparent",
    fillStyle: opts.fillStyle || "hachure",
    strokeWidth: opts.sw || 2,
  });
}

function arrow(id, x, y, dx, dy) {
  const s = S();
  return {
    id, type: "arrow", x, y, width: Math.abs(dx), height: Math.abs(dy),
    angle: 0, strokeColor: "#1e1e1e", backgroundColor: "transparent",
    fillStyle: "hachure", strokeWidth: 2, strokeStyle: "solid",
    roughness: 1, opacity: 100, groupIds: [], frameId: null,
    roundness: { type: 2 }, seed: s, version: 1, versionNonce: s + 1,
    isDeleted: false, boundElements: [], updated: TS, link: null, locked: false,
    points: [[0, 0], [dx, dy]],
    lastCommittedPoint: null,
    startBinding: null, endBinding: null,
    startArrowhead: null, endArrowhead: "arrow",
  };
}

function scene(elements, name) {
  return {
    type: "excalidraw", version: 2,
    source: "https://excalidraw.com",
    elements,
    appState: {
      gridSize: null, viewBackgroundColor: "#ffffff",
      name: name || "Template",
    },
    files: {},
  };
}

function save(filename, data) {
  fs.writeFileSync(path.join(OUT, filename), JSON.stringify(data, null, 2));
  console.log(`  ✓ ${filename}`);
}

// ═══════════════════════════════════════════════════════════════════
// 1. SYSTEM ARCHITECTURE TEMPLATE
// ═══════════════════════════════════════════════════════════════════
function systemArchTemplate() {
  const els = [];
  // Title
  els.push(txt("t-title", 300, -60, 600, 40, "System Architecture", { size: 32, align: "center" }));

  // User
  els.push(ellipse("u-head", 60, 100, 28, 28, { bg: "transparent" }));
  els.push(txt("u-lbl", 40, 135, 70, 20, "User", { size: 14, align: "center" }));
  // Arrow user → Frontend
  els.push(arrow("a-uf", 100, 114, 70, 0));

  // Frontend
  els.push(rect("fe-r", 180, 80, 160, 80, { bg: "#e7f5ff" }));
  els.push(txt("fe-t", 180, 112, 160, 20, "Frontend", { size: 16, align: "center" }));
  // Arrow FE → API GW
  els.push(arrow("a-fa", 340, 120, 80, 0));

  // API Gateway
  els.push(baseEl("gw-d", "diamond", 430, 80, 160, 80, { bg: "#fff9db", fillStyle: "hachure" }));
  els.push(txt("gw-t", 430, 112, 160, 20, "API Gateway", { size: 15, align: "center" }));
  // Arrow GW → Backend
  els.push(arrow("a-gb", 590, 120, 80, 0));

  // Backend
  els.push(rect("be-r", 680, 80, 160, 80, { bg: "#f0fff4" }));
  els.push(txt("be-t", 680, 112, 160, 20, "Backend", { size: 16, align: "center" }));
  // Arrow BE → DB
  els.push(arrow("a-bd", 760, 160, 0, 70));

  // Database
  const dbX = 700, dbY = 250;
  els.push(rect("db-body", dbX, dbY + 10, 120, 60, {}));
  els.push(ellipse("db-top", dbX, dbY, 120, 20, { bg: "#ffffff", fillStyle: "solid" }));
  els.push(txt("db-t", dbX, dbY + 30, 120, 20, "Database", { size: 14, align: "center" }));

  // Cache
  els.push(rect("cache-r", 900, 80, 140, 60, { bg: "#fff9db" }));
  els.push(txt("cache-t", 900, 102, 140, 20, "Cache", { size: 14, align: "center" }));
  els.push(arrow("a-bc", 840, 110, 60, 0));

  // Auth Service
  els.push(rect("auth-r", 430, 240, 160, 70, { stroke: "dashed" }));
  els.push(txt("auth-t", 430, 267, 160, 20, "Auth Service", { size: 14, align: "center" }));
  els.push(arrow("a-ga", 510, 160, 0, 80));

  // Message Queue
  els.push(rect("mq-r", 680, 380, 160, 70, {}));
  els.push(txt("mq-t", 680, 407, 160, 20, "Message Queue", { size: 14, align: "center" }));
  els.push(arrow("a-bm", 760, 240, 0, 140));

  // Microservice
  els.push(rect("ms-r", 900, 380, 150, 70, {}));
  els.push(txt("ms-t", 900, 407, 150, 20, "Microservice", { size: 14, align: "center" }));
  els.push(arrow("a-qm", 840, 415, 60, 0));

  return scene(els, "System Architecture Template");
}

// ═══════════════════════════════════════════════════════════════════
// 2. C4 CONTEXT DIAGRAM TEMPLATE
// ═══════════════════════════════════════════════════════════════════
function c4ContextTemplate() {
  const els = [];
  els.push(txt("title", 200, -60, 600, 40, "C4 – System Context Diagram", { size: 28, align: "center" }));

  // Central System (big box)
  els.push(rect("sys", 260, 140, 280, 120, { bg: "#1c7ed6", sw: 3 }));
  els.push(txt("sys-t", 260, 188, 280, 28, "Software System", { size: 20, align: "center" }));
  els.push(txt("sys-sub", 260, 218, 280, 20, "[System]", { size: 13, align: "center" }));

  // Person: Customer (left)
  els.push(ellipse("p1-h", 60, 160, 28, 28));
  els.push(txt("p1-t", 30, 195, 90, 20, "Customer", { size: 14, align: "center" }));
  els.push(txt("p1-s", 30, 215, 90, 20, "[Person]", { size: 11, align: "center" }));
  els.push(arrow("a-p1s", 102, 174, 158, 26));

  // Person: Admin (left-bottom)
  els.push(ellipse("p2-h", 60, 320, 28, 28));
  els.push(txt("p2-t", 30, 355, 90, 20, "Admin", { size: 14, align: "center" }));
  els.push(txt("p2-s", 30, 375, 90, 20, "[Person]", { size: 11, align: "center" }));
  els.push(arrow("a-p2s", 102, 334, 158, -134));

  // External System: Email (right)
  els.push(rect("ext1", 640, 160, 160, 80, { stroke: "dashed", bg: "#f8f9fa" }));
  els.push(txt("ext1-t", 640, 188, 160, 20, "Email System", { size: 14, align: "center" }));
  els.push(txt("ext1-s", 640, 210, 160, 20, "[External]", { size: 11, align: "center" }));
  els.push(arrow("a-se1", 540, 200, 100, 0));

  // External System: Payment (right-bottom)
  els.push(rect("ext2", 640, 320, 160, 80, { stroke: "dashed", bg: "#f8f9fa" }));
  els.push(txt("ext2-t", 640, 348, 160, 20, "Payment Gateway", { size: 14, align: "center" }));
  els.push(txt("ext2-s", 640, 368, 160, 20, "[External]", { size: 11, align: "center" }));
  els.push(arrow("a-se2", 540, 260, 100, 100));

  // Legend
  els.push(rect("leg", 30, 460, 700, 80, { stroke: "dashed", sw: 1, bg: "#f8f9fa" }));
  els.push(txt("leg-t", 30, 470, 700, 20, "Legend: [Person] = Human user   [System] = Software system   [External] = Out of scope", { size: 13, align: "center" }));

  return scene(els, "C4 Context Diagram Template");
}

// ═══════════════════════════════════════════════════════════════════
// 3. BUSINESS PROCESS TEMPLATE
// ═══════════════════════════════════════════════════════════════════
function businessProcessTemplate() {
  const els = [];
  els.push(txt("title", 100, -50, 600, 36, "Business Process Flow", { size: 28, align: "center" }));

  // Swim lanes
  const laneW = 700, laneH = 120, laneX = 120;
  const lanes = ["User", "System", "Finance"];
  lanes.forEach((name, i) => {
    const y = i * laneH + 40;
    els.push(rect(`lane-bg-${i}`, laneX, y, laneW, laneH, { bg: i % 2 === 0 ? "#f8f9fa" : "#ffffff", sw: 1 }));
    els.push(rect(`lane-hdr-${i}`, 0, y, laneX, laneH, { bg: "#e9ecef", sw: 1 }));
    els.push(txt(`lane-lbl-${i}`, 0, y + 45, laneX, 30, name, { size: 14 }));
  });

  // Start
  els.push(ellipse("start", 150, 75, 40, 40, { bg: "#212529", fillStyle: "solid" }));
  // Step 1
  els.push(rect("s1", 240, 68, 120, 54, { round: true, bg: "#e7f5ff" }));
  els.push(txt("s1-t", 240, 87, 120, 20, "Submit\nRequest", { size: 13 }));
  els.push(arrow("a-1", 190, 95, 50, 0));
  // Decision
  els.push(diamond("d1", 410, 60, 100, 70, { bg: "#fff9db" }));
  els.push(txt("d1-t", 410, 87, 100, 20, "Valid?", { size: 13 }));
  els.push(arrow("a-2", 360, 95, 50, 0));
  // Step 2 (yes path)
  els.push(rect("s2", 570, 188, 120, 54, { round: true, bg: "#f0fff4" }));
  els.push(txt("s2-t", 570, 206, 120, 20, "Process\nRequest", { size: 13 }));
  els.push(arrow("a-3y", 460, 95, 110, 117));
  // Step 3 (no path)
  els.push(rect("s3", 570, 68, 120, 54, { round: true, bg: "#fff0f6" }));
  els.push(txt("s3-t", 570, 86, 120, 20, "Reject &\nNotify", { size: 13 }));
  els.push(arrow("a-3n", 510, 95, 60, 0));
  // Step 4
  els.push(rect("s4", 570, 308, 120, 54, { round: true, bg: "#fff9db" }));
  els.push(txt("s4-t", 570, 326, 120, 20, "Send\nInvoice", { size: 13 }));
  els.push(arrow("a-4", 630, 242, 0, 66));
  // End
  els.push(ellipse("end", 600, 390, 40, 40, { bg: "#212529", fillStyle: "solid", sw: 4 }));
  els.push(arrow("a-end", 630, 362, 0, 28));

  return scene(els, "Business Process Template");
}

// ═══════════════════════════════════════════════════════════════════
// 4. USER STORY MAPPING TEMPLATE
// ═══════════════════════════════════════════════════════════════════
function userStoryMappingTemplate() {
  const els = [];
  els.push(txt("title", 0, -60, 1000, 36, "User Story Map", { size: 28, align: "center" }));

  const epics = ["Onboarding", "Dashboard", "Settings", "Reporting"];
  const features = [
    ["Register", "Login", "Profile"],
    ["Overview", "Charts", "Filters"],
    ["Account", "Notifications", "Security"],
    ["Reports", "Export", "Schedule"],
  ];
  const stories = [
    [["Sign up\nform", "Email\nverify"], ["OAuth\nlogin", "Remember\nme"], ["Edit\nprofile"]],
    [["KPI\ncards", "Live\ndata"], ["Bar\nchart", "Pie\nchart"], ["Date\nfilter"]],
    [["Change\npassword"], ["Email\nalerts", "Push\nalerts"], ["2FA\nsetup"]],
    [["PDF\nreport", "CSV"], ["Download\nbutton"], ["Cron\njob"]],
  ];

  // Backbone bar
  els.push(rect("backbone", 0, 40, 1100, 4, { bg: "#1e1e1e", fillStyle: "solid", sw: 0 }));
  els.push(txt("user-act-lbl", -90, 20, 90, 20, "User Activities", { size: 14, align: "right" }));

  epics.forEach((ep, col) => {
    const ex = col * 270 + 10;
    // Epic
    els.push(rect(`ep-${col}`, ex, 0, 240, 36, { bg: "#f3d9fa", sw: 2 }));
    els.push(txt(`ep-${col}-t`, ex + 4, 8, 232, 20, ep, { size: 15, align: "center" }));

    features[col].forEach((feat, row) => {
      const fy = 60 + row * 80;
      // Feature
      els.push(rect(`feat-${col}-${row}`, ex + 10, fy, 200, 50, { bg: "#e7f5ff", sw: 1 }));
      els.push(txt(`feat-${col}-${row}-t`, ex + 14, fy + 14, 192, 20, feat, { size: 14 }));

      // Stories
      (stories[col][row] || []).forEach((s, si) => {
        const sy = 180 + row * 80 + si * 80;
        els.push(rect(`story-${col}-${row}-${si}`, ex + 10, sy, 200, 60, { bg: "#f0fff4", sw: 1 }));
        els.push(txt(`story-${col}-${row}-${si}-t`, ex + 14, sy + 18, 192, 20, s, { size: 13 }));
      });
    });
  });

  // Swim lane labels
  els.push(txt("lbl-feat", -90, 80, 90, 20, "Features", { size: 13, align: "right" }));
  els.push(txt("lbl-stories", -90, 200, 90, 20, "User Stories", { size: 13, align: "right" }));

  return scene(els, "User Story Mapping Template");
}

// ═══════════════════════════════════════════════════════════════════
// 5. SPRINT PLANNING BOARD
// ═══════════════════════════════════════════════════════════════════
function sprintPlanningBoard() {
  const els = [];
  els.push(txt("title", 0, -55, 900, 36, "Sprint Planning Board", { size: 28, align: "center" }));

  // Sprint goal
  els.push(rect("sg", 0, -10, 880, 50, { bg: "#e7f5ff", sw: 2 }));
  els.push(txt("sg-t", 8, 7, 860, 20, "Sprint Goal: ____________________________________", { size: 15, align: "left" }));

  // Columns
  const cols = ["Backlog", "To Do", "In Progress", "Done"];
  const colW = 210, colH = 600, gap = 10;
  cols.forEach((col, i) => {
    const cx = i * (colW + gap);
    els.push(rect(`col-${i}`, cx, 60, colW, colH, { bg: i % 2 === 0 ? "#f8f9fa" : "#ffffff", sw: 1 }));
    els.push(rect(`col-hdr-${i}`, cx, 60, colW, 36, { bg: "#dee2e6", fillStyle: "solid", sw: 1 }));
    els.push(txt(`col-lbl-${i}`, cx, 70, colW, 20, col, { size: 15, align: "center" }));

    // Sample cards in each column
    [0, 1, 2].forEach((row) => {
      const cy = 110 + row * 90;
      els.push(rect(`card-${i}-${row}`, cx + 8, cy, colW - 16, 76, { bg: "#ffffff", sw: 1, round: true }));
      els.push(txt(`card-${i}-${row}-t`, cx + 12, cy + 10, colW - 24, 20, i === 0 ? `Backlog Item ${row + 1}` : "", { size: 13, align: "left" }));
      els.push(txt(`card-${i}-${row}-pts`, cx + colW - 36, cy + 10, 28, 20, "3pt", { size: 11 }));
    });
  });

  // Velocity
  els.push(rect("vel", 0, 680, 880, 50, { bg: "#ebfbee", sw: 2 }));
  els.push(txt("vel-t", 8, 696, 860, 20, "Velocity: ___  |  Capacity: ___  |  Committed: ___ pts", { size: 14, align: "left" }));

  return scene(els, "Sprint Planning Board");
}

// ═══════════════════════════════════════════════════════════════════
// 6. KANBAN BOARD
// ═══════════════════════════════════════════════════════════════════
function kanbanBoard() {
  const els = [];
  els.push(txt("title", 0, -55, 1100, 36, "Kanban Board", { size: 28, align: "center" }));

  const cols = ["Backlog", "Ready", "In Progress", "Review", "Done"];
  const wipLimits = ["–", "5", "3", "2", "–"];
  const colW = 200, gap = 10, colH = 700;

  cols.forEach((col, i) => {
    const cx = i * (colW + gap);
    els.push(rect(`kb-col-${i}`, cx, 0, colW, colH, { bg: i % 2 === 0 ? "#f8f9fa" : "#ffffff", sw: 1 }));
    els.push(rect(`kb-hdr-${i}`, cx, 0, colW, 40, { bg: "#dee2e6", fillStyle: "solid", sw: 1 }));
    els.push(txt(`kb-lbl-${i}`, cx, 8, colW - 40, 20, col, { size: 14, align: "center" }));
    els.push(txt(`kb-wip-${i}`, cx + colW - 36, 8, 28, 20, wipLimits[i], { size: 12 }));

    // 4 sample cards
    [0, 1, 2, 3].forEach((row) => {
      const cy = 52 + row * 90;
      const tagColors = ["#e7f5ff", "#f0fff4", "#fff9db", "#fff0f6"];
      els.push(rect(`kb-card-${i}-${row}`, cx + 6, cy, colW - 12, 76, {
        bg: "#ffffff", sw: 1, round: true,
      }));
      els.push(rect(`kb-tag-${i}-${row}`, cx + 6, cy, 40, 8, {
        bg: tagColors[row % 4], fillStyle: "solid", sw: 0,
      }));
      els.push(txt(`kb-card-t-${i}-${row}`, cx + 10, cy + 16, colW - 20, 20, "", { size: 13, align: "left" }));
    });
  });

  return scene(els, "Kanban Board");
}

// ═══════════════════════════════════════════════════════════════════
// 7. RETROSPECTIVE BOARD
// ═══════════════════════════════════════════════════════════════════
function retrospectiveBoard() {
  const els = [];
  els.push(txt("title", 0, -55, 1000, 36, "Sprint Retrospective", { size: 28, align: "center" }));

  const sections = [
    { label: "✅ What Went Well", bg: "#d3f9d8", x: 0 },
    { label: "🔧 What to Improve", bg: "#fff3bf", x: 280 },
    { label: "⚡ Action Items", bg: "#ffd8a8", x: 560 },
    { label: "❓ Questions", bg: "#e7f5ff", x: 840 },
  ];

  sections.forEach(({ label, bg, x }) => {
    els.push(rect(`ret-sec-${x}`, x, 0, 260, 560, { bg, fillStyle: "solid", sw: 2 }));
    els.push(txt(`ret-hdr-${x}`, x + 4, 8, 252, 24, label, { size: 14, align: "center" }));
    // Empty sticky note slots
    [0, 1, 2, 3].forEach((i) => {
      els.push(rect(`ret-note-${x}-${i}`, x + 12, 48 + i * 120, 236, 100, {
        bg: "#ffffff", sw: 1, round: true,
      }));
    });
  });

  // Sprint info
  els.push(rect("ret-info", 0, 580, 1100, 40, { bg: "#e9ecef", sw: 1 }));
  els.push(txt("ret-info-t", 8, 592, 1080, 20,
    "Sprint: ___  |  Date: ___  |  Team: ___  |  Facilitator: ___",
    { size: 14, align: "left" }));

  return scene(els, "Retrospective Board");
}

// ═══════════════════════════════════════════════════════════════════
// 8. DECISION LOG BOARD
// ═══════════════════════════════════════════════════════════════════
function decisionLogBoard() {
  const els = [];
  els.push(txt("title", 0, -55, 1100, 36, "Decision Log", { size: 28, align: "center" }));

  const headers = ["#", "Date", "Decision", "Rationale", "Owner", "Status", "Impact"];
  const widths = [40, 100, 220, 240, 100, 90, 120];
  let cx = 0;

  // Header row
  headers.forEach((h, i) => {
    els.push(rect(`dh-${i}`, cx, 0, widths[i], 36, { bg: "#212529", fillStyle: "solid", sw: 1 }));
    els.push(txt(`dh-t-${i}`, cx + 4, 8, widths[i] - 8, 20, h, { size: 13, align: "center" }));
    cx += widths[i];
  });

  // Empty rows
  [0, 1, 2, 3, 4].forEach((row) => {
    let rx = 0;
    widths.forEach((w, col) => {
      els.push(rect(`dc-${row}-${col}`, rx, 36 + row * 50, w, 50, {
        bg: row % 2 === 0 ? "#f8f9fa" : "#ffffff", sw: 1,
      }));
      rx += w;
    });
  });

  return scene(els, "Decision Log Board");
}

// ═══════════════════════════════════════════════════════════════════
// 9. MEETING NOTES BOARD
// ═══════════════════════════════════════════════════════════════════
function meetingNotesBoard() {
  const els = [];
  els.push(txt("title", 0, -55, 900, 36, "Meeting Notes", { size: 28, align: "center" }));

  // Header metadata
  els.push(rect("mn-meta", 0, 0, 880, 70, { bg: "#e9ecef", sw: 2 }));
  const metaFields = [
    "Meeting: ___________________________",
    "Date: _____________  Time: _________",
    "Facilitator: _______________________",
    "Attendees: _________________________",
  ];
  metaFields.forEach((f, i) => {
    els.push(txt(`mn-mf-${i}`, 10 + (i % 2) * 440, 8 + Math.floor(i / 2) * 28, 420, 20,
      f, { size: 13, align: "left" }));
  });

  // Sections
  const sections2 = [
    { label: "📋 Agenda", x: 0, y: 90, w: 420, h: 200 },
    { label: "📝 Discussion Notes", x: 440, y: 90, w: 440, h: 200 },
    { label: "✅ Action Items", x: 0, y: 310, w: 420, h: 200 },
    { label: "❓ Parking Lot", x: 440, y: 310, w: 440, h: 200 },
    { label: "📅 Next Steps", x: 0, y: 530, w: 880, h: 100 },
  ];

  sections2.forEach(({ label, x, y, w, h }) => {
    els.push(rect(`mn-sec-${x}-${y}`, x, y, w, h, { bg: "#f8f9fa", sw: 1 }));
    els.push(rect(`mn-shdr-${x}-${y}`, x, y, w, 28, { bg: "#dee2e6", fillStyle: "solid", sw: 1 }));
    els.push(txt(`mn-slbl-${x}-${y}`, x + 4, y + 4, w - 8, 20, label, { size: 14, align: "left" }));
  });

  return scene(els, "Meeting Notes Board");
}

// ═══════════════════════════════════════════════════════════════════
// 10. BPMN LITE TEMPLATE
// ═══════════════════════════════════════════════════════════════════
function bpmnLiteTemplate() {
  const els = [];
  els.push(txt("title", 0, -60, 900, 36, "BPMN Lite Process Diagram", { size: 28, align: "center" }));

  // Pool
  els.push(rect("pool", 0, 0, 900, 300, { sw: 2 }));
  els.push(rect("pool-hdr", 0, 0, 40, 300, { bg: "#dee2e6", fillStyle: "solid", sw: 1 }));
  els.push(txt("pool-lbl", 10, 130, 20, 40, "Customer\nJourney", { size: 12, align: "center" }));

  // Lane 1
  els.push(rect("lane1", 40, 0, 860, 150, { sw: 1 }));
  els.push(rect("lane1-hdr", 40, 0, 80, 150, { bg: "#e9ecef", fillStyle: "solid", sw: 1 }));
  els.push(txt("lane1-lbl", 40, 58, 80, 34, "User", { size: 14, align: "center" }));

  // Lane 2
  els.push(rect("lane2", 40, 150, 860, 150, { sw: 1 }));
  els.push(rect("lane2-hdr", 40, 150, 80, 150, { bg: "#e9ecef", fillStyle: "solid", sw: 1 }));
  els.push(txt("lane2-lbl", 40, 208, 80, 34, "System", { size: 14, align: "center" }));

  // Start event
  els.push(ellipse("ev-start", 140, 55, 30, 30, { sw: 2 }));
  // Task 1 (user lane)
  els.push(rect("t1", 210, 44, 110, 52, { bg: "#e7f5ff", round: true, sw: 2 }));
  els.push(txt("t1-t", 210, 62, 110, 20, "Submit\nRequest", { size: 13 }));
  els.push(arrow("a-start-t1", 170, 70, 40, 0));
  // Gateway
  els.push(diamond("gw1", 370, 44, 60, 52, { bg: "#fff9db", sw: 2 }));
  els.push(arrow("a-t1-gw", 320, 70, 50, 0));
  els.push(txt("gw1-y", 430, 55, 30, 20, "Y", { size: 11 }));
  els.push(txt("gw1-n", 390, 100, 20, 20, "N", { size: 11 }));
  // Task 2 (system lane) - yes path
  els.push(rect("t2", 480, 165, 110, 52, { bg: "#f0fff4", round: true, sw: 2 }));
  els.push(txt("t2-t", 480, 183, 110, 20, "Process\nRequest", { size: 13 }));
  els.push(arrow("a-gw-t2", 400, 70, 80, 121));
  // Reject task (user lane) - no path
  els.push(rect("t3", 370, 44, 100, 52, {}));
  els.push(rect("t3-rej", 370, 112, 110, 52, { bg: "#fff0f6", round: true, sw: 2 }));
  els.push(txt("t3-t", 370, 130, 110, 20, "Notify\nRejection", { size: 13 }));
  els.push(arrow("a-gw-t3", 399, 96, 0, 16));
  // Task 3 (system)
  els.push(rect("t4", 640, 165, 110, 52, { bg: "#f0fff4", round: true, sw: 2 }));
  els.push(txt("t4-t", 640, 183, 110, 20, "Send\nConfirmation", { size: 13 }));
  els.push(arrow("a-t2-t4", 590, 191, 50, 0));
  // End event
  els.push(ellipse("ev-end", 800, 165, 30, 30, { bg: "#212529", fillStyle: "solid", sw: 4 }));
  els.push(arrow("a-t4-end", 750, 180, 50, 5));

  return scene(els, "BPMN Lite Template");
}

// ═══════════════════════════════════════════════════════════════════
// WRITE ALL TEMPLATES
// ═══════════════════════════════════════════════════════════════════
console.log("\n📁 Writing templates to ./templates/\n");
save("01-system-architecture.excalidraw",   systemArchTemplate());
save("02-c4-context-diagram.excalidraw",    c4ContextTemplate());
save("03-business-process.excalidraw",      businessProcessTemplate());
save("04-user-story-mapping.excalidraw",    userStoryMappingTemplate());
save("05-sprint-planning-board.excalidraw", sprintPlanningBoard());
save("06-kanban-board.excalidraw",          kanbanBoard());
save("07-retrospective-board.excalidraw",   retrospectiveBoard());
save("08-decision-log-board.excalidraw",    decisionLogBoard());
save("09-meeting-notes-board.excalidraw",   meetingNotesBoard());
save("10-bpmn-lite.excalidraw",             bpmnLiteTemplate());
console.log("\n✅ All templates written.\n");
