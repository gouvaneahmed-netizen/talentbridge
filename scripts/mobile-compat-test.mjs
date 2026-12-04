// Mobile compatibility test — drives the locally installed Chrome via the
// DevTools Protocol (no extra npm dependency; uses Node's built-in WebSocket).
// Usage: node scripts/mobile-compat-test.mjs [baseUrl]
import { spawn } from "node:child_process";
import { mkdirSync, existsSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const BASE = process.argv[2] ?? "http://localhost:3000";
const PORT = 9333;
const OUT_DIR = join(process.cwd(), "test-results", "mobile");
const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

const DEVICES = [
  { name: "iPhone-SE", width: 320, height: 568, mobile: true, dpr: 2 },
  { name: "iPhone-16", width: 393, height: 852, mobile: true, dpr: 3 },
  { name: "Pixel-7", width: 412, height: 915, mobile: true, dpr: 2.6 },
  { name: "iPad-Mini", width: 768, height: 1024, mobile: true, dpr: 2 },
  { name: "Laptop-1024", width: 1024, height: 600, mobile: false, dpr: 1 },
  { name: "Laptop-1280", width: 1280, height: 650, mobile: false, dpr: 1 },
  { name: "Desktop", width: 1440, height: 900, mobile: false, dpr: 1 },
];

const ROUTES = [
  "/",
  "/domains",
  "/offers",
  "/activities",
  "/companies",
  "/login",
  "/signup",
  "/feed",
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chromePath = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!chromePath) {
  console.error("Chrome/Edge introuvable.");
  process.exit(2);
}

mkdirSync(OUT_DIR, { recursive: true });
const profileDir = join(tmpdir(), `tb-mobile-test-${Date.now()}`);
const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profileDir}`,
    "--no-first-run",
    "--disable-gpu",
    "--hide-scrollbars",
    "about:blank",
  ],
  { stdio: "ignore" }
);

async function getPageWsUrl() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // Chrome not ready yet
    }
    await sleep(250);
  }
  throw new Error("Impossible de se connecter à Chrome DevTools.");
}

function createCdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method && listeners.has(msg.method)) {
      for (const fn of listeners.get(msg.method)) fn(msg.params);
    }
  });
  const ready = new Promise((r) => ws.addEventListener("open", r));
  return {
    ready,
    send(method, params = {}) {
      id += 1;
      const msgId = id;
      ws.send(JSON.stringify({ id: msgId, method, params }));
      return new Promise((resolve, reject) =>
        pending.set(msgId, { resolve, reject })
      );
    },
    once(method) {
      return new Promise((resolve) => {
        const fn = (params) => {
          listeners.set(
            method,
            (listeners.get(method) ?? []).filter((f) => f !== fn)
          );
          resolve(params);
        };
        listeners.set(method, [...(listeners.get(method) ?? []), fn]);
      });
    },
    close() {
      ws.close();
    },
  };
}

// Runs inside the page: detects horizontal overflow, elements leaking past the
// viewport, unreadably small tap targets, and checks the fixed bottom nav.
const AUDIT_SCRIPT = `(() => {
  const vw = document.documentElement.clientWidth;
  const docOverflow = document.documentElement.scrollWidth - vw;
  const offenders = [];
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    if (cs.position === "fixed") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    // Ignore children of horizontally scrollable / clipped containers
    let p = el.parentElement, clipped = false;
    while (p && p !== document.body) {
      const pcs = getComputedStyle(p);
      if (["auto","scroll","hidden","clip"].includes(pcs.overflowX)) { clipped = true; break; }
      p = p.parentElement;
    }
    if (clipped) continue;
    if (r.right > vw + 1 || r.left < -1) {
      offenders.push((el.tagName.toLowerCase() + "." + String(el.className).split(" ").slice(0,3).join(".")).slice(0,90) + " [" + Math.round(r.left) + "→" + Math.round(r.right) + "]");
    }
    if (offenders.length >= 6) break;
  }
  const nav = document.querySelector('[data-testid="mobile-bottom-nav"]');
  let navInfo = null;
  if (nav) {
    const cs = getComputedStyle(nav);
    const r = nav.getBoundingClientRect();
    const links = [...nav.querySelectorAll("a")];
    navInfo = {
      visible: cs.display !== "none" && r.height > 0,
      position: cs.position,
      bottomGap: Math.round(window.innerHeight - r.bottom),
      linkCount: links.length,
      minTap: links.length ? Math.round(Math.min(...links.map(a => a.getBoundingClientRect().height))) : 0,
      linksInside: links.every(a => { const lr = a.getBoundingClientRect(); return lr.left >= -1 && lr.right <= vw + 1; }),
    };
  }
  const viewportMeta = document.querySelector('meta[name="viewport"]')?.content ?? null;
  return { vw, docOverflow, offenders, navInfo, viewportMeta };
})()`;

const results = [];
let failures = 0;

try {
  const cdp = createCdp(await getPageWsUrl());
  await cdp.ready;
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");

  for (const device of DEVICES) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: device.width,
      height: device.height,
      deviceScaleFactor: device.dpr,
      mobile: device.mobile,
    });
    await cdp.send("Emulation.setTouchEmulationEnabled", {
      enabled: device.mobile,
    });

    for (const route of ROUTES) {
      const loaded = cdp.once("Page.loadEventFired");
      await cdp.send("Page.navigate", { url: `${BASE}${route}` });
      await Promise.race([loaded, sleep(20000)]);
      await sleep(1500); // allow hydration + animations

      // Scroll to the bottom to verify the nav stays fixed while scrolling
      await cdp.send("Runtime.evaluate", {
        expression: "window.scrollTo(0, document.body.scrollHeight / 2)",
      });
      await sleep(400);

      const { result } = await cdp.send("Runtime.evaluate", {
        expression: AUDIT_SCRIPT,
        returnByValue: true,
      });
      const audit = result.value;

      const issues = [];
      if (audit.docOverflow > 1) {
        issues.push(`débordement horizontal de ${audit.docOverflow}px`);
      }
      if (audit.offenders.length > 0) {
        issues.push(`éléments hors écran: ${audit.offenders.join(" | ")}`);
      }
      if (!audit.viewportMeta?.includes("width=device-width")) {
        issues.push("balise meta viewport absente");
      }
      const expectsBottomNav = device.width < 1024;
      if (expectsBottomNav) {
        const n = audit.navInfo;
        if (!n || !n.visible) issues.push("barre de navigation inférieure absente");
        else {
          if (n.position !== "fixed") issues.push(`nav non fixe (${n.position})`);
          if (n.bottomGap > 24) issues.push(`nav décollée du bas (${n.bottomGap}px)`);
          if (n.minTap < 44) issues.push(`zones tactiles trop petites (${n.minTap}px < 44px)`);
          if (!n.linksInside) issues.push("onglets de la nav coupés");
        }
      } else if (audit.navInfo?.visible) {
        issues.push("nav mobile visible sur desktop");
      }

      if (route === "/" || route === "/offers") {
        await cdp.send("Runtime.evaluate", {
          expression: "window.scrollTo({ top: 0, behavior: 'instant' })",
        });
        await sleep(300);
        const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
        writeFileSync(
          join(OUT_DIR, `${device.name}${route === "/" ? "_home" : route.replace(/\//g, "_")}.png`),
          Buffer.from(shot.data, "base64")
        );
      }

      const ok = issues.length === 0;
      if (!ok) failures += 1;
      results.push({ device: device.name, route, ok, issues });
      console.log(
        `${ok ? "PASS" : "FAIL"}  ${device.name.padEnd(10)} ${device.width}px  ${route.padEnd(12)} ${ok ? "" : "→ " + issues.join("; ")}`
      );
    }
  }
  cdp.close();
} catch (err) {
  console.error("Erreur du test:", err);
  failures += 1;
} finally {
  chrome.kill();
  await sleep(500);
  try {
    rmSync(profileDir, { recursive: true, force: true });
  } catch {
    // profile still locked by Chrome; leave it in tmp
  }
}

writeFileSync(join(OUT_DIR, "report.json"), JSON.stringify(results, null, 2));
console.log(
  `\n${results.length - failures}/${results.length} vérifications réussies. Captures: test-results/mobile/`
);
process.exit(failures > 0 ? 1 : 0);
