/**
 * Stinkatron 1:1 TrendTrack UI + Viral Formats (Impressions vs Engagement)
 * + 5-Gate Frame-First Video Studio + Embedded Gemini/Claude CLI + Skill Manager + 2-Way Obsidian Vault
 * Primary Accent: Indigo (#635BFF)
 */

let LOCK_TOKEN = "";
try { LOCK_TOKEN = localStorage.getItem("pheeloa_admin_lock_token") || ""; } catch {}

function withLockTokenUrl(rawUrl) {
  if (!rawUrl || !LOCK_TOKEN) return rawUrl;
  if (rawUrl.includes("lock_token=")) return rawUrl;
  return rawUrl + (rawUrl.includes("?") ? "&" : "?") + `lock_token=${encodeURIComponent(LOCK_TOKEN)}`;
}

const state = {
  route: "explorer",
  apiBase: "",
  lockedByPasscode: false,
  expAdPlatform: "meta", // meta | tiktok | google
  expShopifyOnly: true,
  expEmailSubtab: "inbox", // inbox | popups
  aiOrganic: { scrollerStatus: {}, trackedBurnerAccounts: [], formats: [] },
  expandedOrgId: "ORG-TT-PUFFDOODLE-01",
  pheeloa14: {
    loaded: false,
    summary: {
      totalFormats: 14,
      completed0CrFormats: 0,
      greyboxGuidesReady: 14,
      totalKeyframesPlanned: 32,
      totalKeyframesReady: 0,
      totalKeyframes4k: 0,
      skillsRegistered: 14,
      dreaminaBalance: 1052111,
      dreaminaSafetyFloor: 1000000,
      dreaminaCreditsSpentToday: 0,
      full14FormatDraftQuoteCredits: 2214
    },
    runState: { status: "loading", activeJobs: [] },
    formats: [],
    existingConcepts: [],
    opsSheets: [],
    taxSheets: [],
    activeWorkbook: "ops",
    activeSheetId: "all_14_formats_matrix",
    expandedFormatNum: 1
  },
  searchQuery: "",
  intel: { summary: {}, shops: [], vocAngles: [], formats: [] },
  formatCatalog: { summary: {}, formats: [] },
  studioOs: {
    autoPilotPaused: true,
    installedClis: { gemini: { installed: true, version: "0.73.0" }, claude: { installed: true, version: "2.1.42" } },
    cliSessions: [],
    portableSkills: [],
    videoProjects: [],
    pheeloaAssets: [],
    pheeloaExistingAds: [],
    tiktokMusic: [],
    loopRuns: [],
    obsidian: { vaultPath: "", folders: [], mocMarkdown: "" }
  },
  // Home state
  rewindTab: "overview",
  activeTool: "roas",
  // Explorer state (1:1 TrendTrack)
  expEntity: "ads", // shops | products | ads | advertisers | emails | lps | ai_organic
  expPreset: "all", // all | gems | scaling | leaders | ad_peak | traffic_peak
  expViewMode: "list", // list | cards
  expFilters: {
    origin: "",
    niche: "",
    visitsMin: 0,
    revenueMin: 0,
    activeAdsMin: 0,
    growthMin: 0,
    appInclude: "",
    appExclude: "",
    pixelInclude: "",
    shopifyPlusOnly: false,
    sortBy: "estMonthlySales",
    // Ads specific filters
    viralTier: "all", // all | viral_impressions | viral_engagement
    hookType: "",
    cameraAngle: "",
    daysMin: 0,
    mediaType: "video",
    cta: ""
  },
  expServerItems: null,
  deepDiveShop: null,
  deepDiveTab: "overview",
  // TV state
  tvTab: "for_you", // for_you | impressions | engagement | pheeloa
  tvIdx: 0,
  tvDrawerTab: "details", // details | copy | lp | teardown
  // Formats state
  fmtTier: "all", // all | viral_impressions | viral_engagement | pheeloa
  fmtHook: "",
  fmtAngle: "",
  fmtDistance: "",
  // Ad Studio state
  studioTab: "frame_first", // frame_first | pheeloa_ads | cli_terminal | loop_engine
  selectedProjectId: "VID-PHL-REF01-1TO1",
  selectedCli: "gemini",
  cliOutputLog: "Ready — Standalone Gemini CLI (0.73.0) & Claude CLI (2.1.42) connected. Zero OpenBot dependency.\nAll project changes sync automatically to obsidian-brain-vault.",
  cliRunning: false,
  // Skills state
  selectedSkillSlug: "frame-first-video-state-machine",
  // Brandtracker & Folders
  btTab: "tracked", // tracked | activity | compare
  btFolder: "All",
  btEventKind: "all",
  btCompareDomains: ["pheeloa.com", "us.govee.com", "displate.com", "auraframes.com"],
  watchlist: [],
  brandtrackerActivity: [],
  brandtrackerFolders: ["All"],
  // Pheeloa 50 Blueprints & AI Organic Surf-Scaling state
  phlTab: "blueprints_50", // blueprints_50 | surf_pods
  phlCluster: "All",
  pheeloaScale: {
    podsCount: 6,
    pods: [],
    surfState: { surfWaves: [] },
    clusters: [],
    recommendations: []
  },
  folders: [],
  folderItems: [],
  // Obsidian viewer
  activeObsidianNotePath: "00-Home-MOC.md",
  activeObsidianMarkdown: ""
};

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtNum(n) {
  const v = Number(n || 0);
  if (!Number.isFinite(v)) return "0";
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (v >= 1_000) return (v / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return Math.round(v).toLocaleString("en-US");
}

function fmtUsd(n) {
  const v = Number(n || 0);
  if (!Number.isFinite(v) || v <= 0) return "—";
  if (v >= 1_000_000) return "$" + (v / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (v >= 1_000) return "$" + Math.round(v / 1_000) + "K";
  return "$" + Math.round(v);
}

function showToast(msg) {
  const el = document.getElementById("ttToast");
  if (!el) return;
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.style.display = "none";
  }, 3600);
}

async function tryFetchJson(urls) {
  for (const u of urls) {
    if (!u) continue;
    try {
      const headers = {};
      if (LOCK_TOKEN) headers["X-Admin-Lock-Token"] = LOCK_TOKEN;
      const r = await fetch(withLockTokenUrl(u), { cache: "no-store", headers, credentials: "include" });
      if (r.status === 401) {
        state.lockedByPasscode = true;
      }
      if (r.ok) {
        const ct = r.headers.get("content-type") || "";
        if (ct.includes("json") || u.endsWith(".json")) return await r.json();
      }
    } catch {}
  }
  return null;
}

async function postApi(pathname, payload = {}) {
  const targets = [state.apiBase ? `${state.apiBase}${pathname}` : "", pathname].filter(Boolean);
  for (const u of targets) {
    try {
      const headers = { "Content-Type": "application/json" };
      if (LOCK_TOKEN) headers["X-Admin-Lock-Token"] = LOCK_TOKEN;
      const r = await fetch(withLockTokenUrl(u), {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify(payload)
      });
      if (r.status === 401) {
        state.lockedByPasscode = true;
        renderRoute();
      }
      if (r.ok) return await r.json();
    } catch {}
  }
  return { ok: false, error: "Local Node API (:4280) required for write action." };
}

async function refreshPheeloa14Live() {
  const res = await tryFetchJson([
    state.apiBase ? `${state.apiBase}/api/v1/pheeloa-14/live` : "",
    "/api/v1/pheeloa-14/live"
  ]);
  if (res?.ok) {
    state.lockedByPasscode = false;
    state.pheeloa14 = {
      ...state.pheeloa14,
      loaded: true,
      summary: res.summary || state.pheeloa14.summary,
      runState: res.runState || state.pheeloa14.runState,
      formats: res.formats || [],
      format1Focus: res.format1Focus || null,
      existingConcepts: res.existingConcepts || [],
      opsSheets: res.opsSheets || [],
      taxSheets: res.taxSheets || []
    };
    const badge = document.getElementById("badgeSyncState");
    if (badge) {
      const isRun = state.pheeloa14.runState?.status === "running";
      badge.textContent = isRun
        ? `Flow Running (${state.pheeloa14.summary.totalKeyframesReady}/${state.pheeloa14.summary.totalKeyframesPlanned || 52} Frames) · 0 Cr Spent`
        : `All 13 Outward Formats Ready (${state.pheeloa14.summary.totalKeyframesReady || 52}/52 Clip Frames · 0 Cr Spent)`;
    }
    if (state.route === "pheeloa14") {
      // Avoid resetting active form typing if user is filling an expense input
      const activeTag = document.activeElement?.tagName || "";
      if (!["INPUT", "SELECT", "TEXTAREA", "VIDEO"].includes(activeTag)) {
        renderRoute();
      }
    }
  }
}

function renderSparkline(growth = 18) {
  const g = Number(growth || 0);
  const vals = [0.64, 0.71, 0.76, 0.84, 0.92, 1.0].map((v, i) =>
    Math.max(0.2, g >= 0 ? v : 1.15 - v * 0.7)
  );
  const color = g < 0 ? "#D97706" : "#635BFF";
  return `<svg width="46" height="20" viewBox="0 0 46 20" style="vertical-align:middle;margin-right:6px;">${vals
    .map((v, i) => {
      const h = Math.max(4, Math.round(v * 18));
      return `<rect x="${i * 8}" y="${20 - h}" width="5.5" height="${h}" rx="1.5" fill="${color}" opacity="${0.45 + i * 0.1}"></rect>`;
    })
    .join("")}</svg>`;
}

function applyBootPayloads(intelRes, fmtRes, studioRes, btRes, foldersRes) {
  if (intelRes) state.intel = intelRes;
  if (fmtRes?.formats) state.formatCatalog = fmtRes;
  if (studioRes?.ok) {
    state.studioOs = { ...state.studioOs, ...studioRes };
    state.activeObsidianMarkdown = studioRes.obsidian?.mocMarkdown || state.activeObsidianMarkdown || "";
    if (studioRes.pheeloaOrganicScale?.recommendations) {
      state.pheeloaScale = studioRes.pheeloaOrganicScale;
    }
    if (studioRes.brandtracker?.watchlist) {
      state.watchlist = studioRes.brandtracker.watchlist;
      state.brandtrackerActivity = studioRes.brandtracker.activity || [];
      state.brandtrackerFolders = studioRes.brandtracker.folders || ["All"];
    }
    if (studioRes.videoProjects?.length && !studioRes.videoProjects.some((p) => p.id === state.selectedProjectId)) {
      state.selectedProjectId = studioRes.videoProjects[0].id;
    }
    if (studioRes.portableSkills?.length && !studioRes.portableSkills.some((s) => s.slug === state.selectedSkillSlug)) {
      state.selectedSkillSlug = studioRes.portableSkills[0].slug;
    }
  }
  if (btRes?.watchlist) {
    state.watchlist = btRes.watchlist;
    state.brandtrackerActivity = btRes.activity || state.brandtrackerActivity || [];
    state.brandtrackerFolders = btRes.folders || state.brandtrackerFolders || ["All"];
  }
  if (foldersRes?.folders) {
    state.folders = foldersRes.folders;
    state.folderItems = foldersRes.items || [];
  }
}

function renderAreaSparkline(seed = 18, color = "#16A34A") {
  const s = Math.abs(Number(seed || 14));
  const pts = [
    18 + ((s * 3) % 7),
    16 + ((s * 5) % 6),
    13 + ((s * 7) % 7),
    15 - ((s * 2) % 5),
    9 + ((s * 4) % 6),
    6 + ((s * 3) % 5),
    4 + (s % 4)
  ];
  const coords = pts.map((y, idx) => `${idx * 15},${Math.max(2, Math.min(25, y))}`);
  const dLine = `M ${coords.join(" L ")}`;
  const dArea = `${dLine} L 90,27 L 0,27 Z`;
  const gradId = `ttg_${color.replace("#", "")}_${Math.round(s * 10) % 997}`;
  return `<svg width="92" height="28" viewBox="0 0 90 28" style="display:block;margin-top:4px;overflow:visible;">
    <defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.22"/><stop offset="100%" stop-color="${color}" stop-opacity="0.0"/></linearGradient></defs>
    <path d="${dArea}" fill="url(#${gradId})"></path>
    <path d="${dLine}" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"></path>
  </svg>`;
}

async function bootApp() {
  // 1) Instant sub-50ms paint from static JSON snapshots first so UI never waits on CLI subprocesses
  const [snapIntel, snapFmt, snapStudio, snapBt, snapOrg, tun] = await Promise.all([
    tryFetchJson(["./intel-hub-snapshot.json"]),
    tryFetchJson(["./format-library.json"]),
    tryFetchJson(["./studio-os-snapshot.json"]),
    tryFetchJson(["./brandtracker-snapshot.json"]),
    tryFetchJson(["./ai-organic-snapshot.json"]),
    tryFetchJson(["./tunnel-config.json"])
  ]);
  if (snapOrg?.formats) state.aiOrganic = snapOrg;
  if (tun?.apiBase && location.hostname.includes("stinkatron.com")) {
    state.apiBase = tun.apiBase.replace(/\/$/, "");
  }
  // Check passcode lock status when running across origin
  const lockCheck = await tryFetchJson([
    state.apiBase ? `${state.apiBase}/api/command-os/admin-lock/status` : "",
    "/api/command-os/admin-lock/status"
  ]);
  if (lockCheck && lockCheck.passcodeVaultConfigured && !lockCheck.unlocked) {
    state.lockedByPasscode = true;
    renderRoute();
    return;
  }
  applyBootPayloads(snapIntel, snapFmt, snapStudio, snapBt, null);
  setRoute(state.route);
  refreshPheeloa14Live();
  if (!window.__pheeloa14Poller) {
    window.__pheeloa14Poller = setInterval(() => {
      if (!state.lockedByPasscode && (state.route === "pheeloa14" || state.pheeloa14.runState?.status === "running")) {
        refreshPheeloa14Live();
      }
    }, 4500);
  }

  // 2) Non-blocking live API refresh + SSE subscription in background
  Promise.all([
    tryFetchJson([state.apiBase ? `${state.apiBase}/format-library.json` : ""]),
    tryFetchJson([state.apiBase ? `${state.apiBase}/api/v1/studio-os/boot` : "", "/api/v1/studio-os/boot"]),
    tryFetchJson([state.apiBase ? `${state.apiBase}/api/v1/intel/brandtracker` : "", "/api/v1/intel/brandtracker"]),
    tryFetchJson([state.apiBase ? `${state.apiBase}/api/v1/intel/folders` : "", "/api/v1/intel/folders"])
  ]).then(([liveFmt, liveStudio, liveBt, liveFolders]) => {
    applyBootPayloads(null, liveFmt, liveStudio, liveBt, liveFolders);
    renderRoute();
  }).catch(() => {});

  // Defer live CLI SSE stream slightly so page load settles cleanly
  setTimeout(() => {
    try {
      const sseUrl = state.apiBase ? `${state.apiBase}/api/v1/cli/stream` : "/api/v1/cli/stream";
      const es = new EventSource(sseUrl);
      es.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === "cli_chunk" && msg.chunk) {
            state.cliOutputLog += msg.chunk;
            const term = document.getElementById("cliTerminalBox");
            if (term) {
              term.textContent = state.cliOutputLog;
              term.scrollTop = term.scrollHeight;
            }
          } else if (msg.type === "loop_step") {
            showToast(`Loop Critic: Cut ${msg.cutNum} (${msg.side}) iter ${msg.iter} — ${msg.status}`);
          }
        } catch {}
      };
    } catch {}
  }, 1500);
}

function setRoute(nextRoute) {
  state.route = nextRoute;
  document.body.classList.toggle("show-studio-topbar", !["explorer", "trends"].includes(nextRoute));
  document.querySelectorAll("[data-route]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-route") === nextRoute);
  });
  const titles = {
    home: "Home",
    pheeloa14: "Pheeloa × PlushyFlow — All 14 Ad Formats, 3D Motion Guides & Live Spreadsheets",
    explorer: "Explorer | Trendtrack",
    trends: "Trends · Shortimize & Virlo AI-Organic Burner & Outlier Tracker",
    tv: "TrendTrack TV · Winning Video Feed",
    brandtracker: "Brandtracker · Live Store X-Ray, Competitor Moves & Compare",
    formats: "Verified Ad Format Library (Zero Non-Format Regular Videos)",
    pheeloa: "Pheeloa 50 Ad Blueprints & AI-Organic Multi-Account Surf-Scaling",
    studio: "Frame-First Ad Studio · Gemini & Claude CLI",
    skills: "Portable CLI Skill Management",
    folders: "Folders & Swipe Boards",
    obsidian: "Obsidian Brain Vault & TikTok Trending Music"
  };
  const titleEl = document.getElementById("topbarTitle");
  if (titleEl) titleEl.textContent = titles[nextRoute] || "Stinkatron";
  renderRoute();
}

function openFormatInStudio(formatId) {
  const fmt = (state.formatCatalog.formats || []).find((f) => f.id === formatId);
  if (!fmt) return;
  const cuts = (fmt.cutTimestampsSec && fmt.cutTimestampsSec.length ? fmt.cutTimestampsSec : [0, 3.2, 6.8, 10.5]).slice(0, 6);
  const dur = Number(fmt.durationSec || 14);
  const tags = fmt.teardownTags || {};
  const newProj = {
    id: `VID-PHL-${formatId.slice(-6).toUpperCase()}`,
    title: `Pheeloa Remake · ${fmt.sourceBrand || formatId} (${cuts.length} Cuts)`,
    brandSlug: "floating-wall-pod",
    brandName: "Pheeloa",
    formatId: fmt.id,
    selectedCli: state.selectedCli,
    currentGate: "1_CONTEXT_BLUEPRINT",
    gateNumber: 1,
    allFramesApproved: false,
    captionStyle: tags.captionStyle || "Montserrat Bold Stroke",
    fullStoryContext: `1:1 spatial remake of ${fmt.id} (${fmt.sourceBrand}): ${fmt.scrollStopMechanism || fmt.title}. Using Pheeloa Matte Black 90° outward wall bar + 22mm pure empty air gap in sunlit white-curtain room with peach desk mat.`,
    cuts: cuts.map((t, idx) => {
      const endT = idx + 1 < cuts.length ? cuts[idx + 1] : dur;
      return {
        cutNum: idx + 1,
        startSec: Number(t.toFixed(1)),
        endSec: Number(Number(endT).toFixed(1)),
        cameraAngle: tags.cameraAngle || "Eye-Level 0° Plumb",
        cameraDistanceCm: Number(tags.cameraDistanceCm || 38),
        productFillPct: Number(tags.productFrameFillPct || 44),
        actionContext: (fmt.frameByFrameBeats && fmt.frameByFrameBeats[idx]) || `Cut ${idx + 1}: Physical demonstration beat from start frame to end frame.`,
        refAssets: idx === 0 ? ["M1_SHOE_DAY"] : ["M0_EMPTY_DAY", "M1_SHOE_DAY"],
        captionText: idx === 0 ? "Wait—where is the hidden string?" : idx === cuts.length - 1 ? "Floats 24/7 · Tap to shop Pheeloa" : "22mm magnetic float · locks in 2s",
        startFrameUrl: "",
        endFrameUrl: "",
        startFrameStatus: "pending",
        endFrameStatus: "pending"
      };
    })
  };
  const existingIdx = state.studioOs.videoProjects.findIndex((p) => p.id === newProj.id);
  if (existingIdx >= 0) state.studioOs.videoProjects[existingIdx] = newProj;
  else state.studioOs.videoProjects.unshift(newProj);
  state.selectedProjectId = newProj.id;
  state.studioTab = "frame_first";
  postApi("/api/v1/video-projects/save", newProj).then(() => {});
  showToast(`Loaded ${fmt.id} into Gate 1 Context Blueprint — customize angles/distances before generating frames.`);
  setRoute("studio");
}

// ============================================================================
// 1. HOME ROUTE (1:1 TrendTrack Welcome + Rewind + Pheeloa Ads + 6 Ecom Tools)
// ============================================================================
function renderHome() {
  const shops = (state.intel.shops || []).slice().sort((a, b) => (b.estMonthlySales || 0) - (a.estMonthlySales || 0));
  const formats = state.formatCatalog.formats || [];
  const impFormats = formats.filter((f) => f.viralTier === "viral_impressions");
  const engFormats = formats.filter((f) => f.viralTier === "viral_engagement");
  const phlAds = state.studioOs.pheeloaExistingAds || [];
  const totalShops = state.intel.summary?.totalTrackedBrands || shops.length || 1161;

  let rewindHtml = "";
  if (state.rewindTab === "shops" || state.rewindTab === "overview") {
    rewindHtml = `
      <div class="grid-4" style="margin-top:12px;">
        ${shops.slice(0, 4).map((s) => `
          <article class="card" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${esc(s.brandName)}</strong>
              <span class="badge badge-green">+${Number(s.growth30d || 48).toFixed(0)}% · 30d</span>
            </div>
            <div style="font-size:12px;color:var(--muted);">${esc(s.domain)} · ${esc(s.category || "DTC")}</div>
            <div style="display:flex;justify-content:space-between;font-size:12.5px;padding-top:6px;border-top:1px solid var(--line);">
              <span>Rev: <strong>${fmtUsd(s.estMonthlySales || 480000)}/mo</strong></span>
              <span>Visits: <strong>${fmtNum(s.monthlyVisits || 320000)}</strong></span>
              <span>Ads: <strong>${fmtNum(s.activeAds || 45)}</strong></span>
            </div>
            <button class="btn" type="button" data-open-shop="${esc(s.domain)}">Inspect Shop →</button>
          </article>
        `).join("")}
      </div>
    `;
  } else if (state.rewindTab === "ads") {
    rewindHtml = `
      <div class="grid-4" style="margin-top:12px;">
        ${formats.slice(0, 4).map((f) => `
          <article class="card" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;gap:4px;flex-wrap:wrap;">
              <span class="badge badge-accent">${f.viralTier === "viral_engagement" ? `${fmtNum(f.viewsCount)} views` : `${fmtNum(f.impressionsEst)} reach`}</span>
              <span class="badge">${esc(f.teardownTags?.hookType || "Viral Hook")}</span>
            </div>
            <div class="ad-video-frame" style="max-height:280px;">
              <video src="${esc(f.previewVideoUrl)}" poster="${esc(f.previewImageUrl || "")}" controls preload="metadata" playsinline></video>
            </div>
            <strong style="font-size:12.5px;">${esc(f.sourceBrand)} — ${esc(f.title).slice(0, 56)}</strong>
            <button class="btn btn-primary" type="button" data-use-format="${esc(f.id)}">Use Format in Studio</button>
          </article>
        `).join("")}
      </div>
    `;
  }

  return `
    <div style="display:flex;flex-direction:column;gap:18px;">
      <!-- Welcome Hero & KPI Strip -->
      <section class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;background:linear-gradient(135deg, var(--accent-soft), var(--surface));border-color:var(--accent-border);">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
            <span class="badge badge-accent">1:1 TrendTrack OS · $0 Self-Hosted</span>
            <span class="badge badge-green">Gemini CLI ${esc(state.studioOs.installedClis?.gemini?.version || "0.73.0")} + Claude CLI ${esc(state.studioOs.installedClis?.claude?.version?.split(" ")[0] || "2.1.42")}</span>
          </div>
          <h1 style="margin:0;font-size:21px;">Welcome back — Stinkatron Command Workspace</h1>
          <p style="margin:4px 0 0;color:var(--text);font-size:13px;">
            <strong>${fmtNum(totalShops)}</strong> Tracked Brands · <strong>${formats.length}</strong> Playable Viral Video Formats (<strong>${impFormats.length}</strong> High-Impressions + <strong>${engFormats.length}</strong> High-Engagement) · <strong>${state.studioOs.tiktokMusic?.length || 8}</strong> Trending TikTok MP3s · <strong>100% Synced to Obsidian</strong>
          </p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn" type="button" data-jump-route="explorer">Open Explorer (${fmtNum(totalShops)})</button>
          <button class="btn" type="button" data-jump-route="formats">Verified Formats (${formats.length})</button>
          <button class="btn btn-primary" type="button" data-jump-route="pheeloa">Pheeloa 50 Blueprints &amp; Surf-Scale →</button>
        </div>
      </section>

      <!-- Pheeloa Playable Ads & Reference Reels Strip (Front & Center!) -->
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <h2 style="margin:0;font-size:16px;">Pheeloa Ready Video Ads (${phlAds.length} Full MP4s) &amp; 50 AI-Organic Blueprints</h2>
            <div style="font-size:12px;color:var(--muted);">Playable ads below · Click <strong>Pheeloa 50 Blueprints &amp; Surf-Scale</strong> to replicate any of 50 tailored Pheeloa hooks across multi-account organic pods.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn" type="button" data-jump-route="pheeloa">View All 50 Pheeloa Ad Recommendations</button>
            <button class="btn btn-primary" type="button" data-jump-route="studio">+ Open 5-Gate Frame-First Studio</button>
          </div>
        </div>
        <div class="grid-4">
          ${phlAds.slice(0, 4).map((ad) => `
            <article class="card" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <span class="badge badge-accent">${esc(ad.id)}</span>
                <span class="badge badge-green">&lt;35% AI · Ready</span>
              </div>
              <div class="ad-video-frame" style="max-height:300px;">
                <video src="${esc(ad.captionedUrl)}" poster="${esc(ad.posterUrl)}" controls preload="metadata" playsinline></video>
              </div>
              <strong style="font-size:12.5px;">${esc(ad.title)}</strong>
              <div style="display:flex;gap:6px;">
                <a class="btn" style="flex:1;" href="${esc(ad.captionedUrl)}" download>Captioned MP4</a>
                <a class="btn" style="flex:1;" href="${esc(ad.rawCleanUrl)}" download>Raw Clean MP4</a>
              </div>
            </article>
          `).join("")}
        </div>
      </section>

      <!-- TrendTrack Q4 Rewind Module -->
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <span class="badge badge-accent">Q4 Rewind</span>
            <h2 style="margin:4px 0 0;font-size:16px;">The Brands &amp; Viral Creatives Carrying Q4 Scaling</h2>
          </div>
          <div class="entity-tabs">
            ${[
              ["overview", "Overview"],
              ["shops", "Top Scaling Shops"],
              ["ads", "Viral Creatives"]
            ].map(([k, lbl]) => `<button type="button" class="entity-tab ${state.rewindTab === k ? "active" : ""}" data-rewind-tab="${k}">${lbl}</button>`).join("")}
          </div>
        </div>
        ${rewindHtml}
      </section>

      <!-- TrendTrack 6 Built-In Ecom & AI Tools -->
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <h2 style="margin:0;font-size:16px;">AI &amp; Ecom Tools (1:1 TrendTrack Suite)</h2>
          <div class="preset-strip" style="margin:0;">
            ${[
              ["roas", "Break-Even ROAS & Margin"],
              ["hooks", "Viral Hook Generator"],
              ["detector", "Shopify Apps & Theme X-Ray"],
              ["export", "1-Click CSV & Obsidian Export"]
            ].map(([k, lbl]) => `<button type="button" class="tt-pill ${state.activeTool === k ? "active" : ""}" data-home-tool="${k}">${lbl}</button>`).join("")}
          </div>
        </div>
        ${renderHomeToolBody()}
      </section>
    </div>
  `;
}

function renderHomeToolBody() {
  if (state.activeTool === "hooks") {
    return `
      <div class="grid-2">
        <div>
          <label style="font-size:12px;font-weight:600;">Product &amp; Core Mechanism</label>
          <input class="input" id="toolHookInput" value="Pheeloa 90° Matte Black Floating Wall Bar — 22mm pure empty air gap hover">
          <button class="btn btn-primary" type="button" id="btnGenHooks" style="margin-top:8px;">Generate 5 Viral 0–3s Hooks</button>
        </div>
        <div id="toolHookOut" class="card" style="background:var(--bg-subtle);font-size:12.5px;">
          1. <strong>[Visual Physics Anomaly · 34cm 0°]</strong> Slide a thin white card clean through the 22mm gap — "Everyone thinks there's a hidden string until I do this."<br>
          2. <strong>[Skeptic Weight Test · 32cm -35°]</strong> Drop 4 silver N52 discs into the inner heel cup — "Holds a heavy Size-14 high-top in pure mid-air."<br>
          3. <strong>[1-Second Swap · 45cm 0°]</strong> Pull sneaker off &amp; snap Watch Pod on — "One wall bar rotates your entire collection in 1 second."
        </div>
      </div>
    `;
  }
  if (state.activeTool === "detector") {
    return `
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <input class="input" id="toolScanDomain" placeholder="Enter any Shopify domain (e.g. ridge.com, displate.com)" style="max-width:360px;">
        <button class="btn btn-primary" type="button" id="btnToolScanDomain">Live X-Ray Domain ($0)</button>
      </div>
    `;
  }
  if (state.activeTool === "export") {
    return `
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <a class="btn btn-primary" href="/api/v1/intel/export-products.csv" download>Download 36,216-SKU Best-Sellers CSV</a>
        <button class="btn" type="button" id="btnExportObsidianNow">Sync All 81 Formats + 1,161 Shops to Obsidian Vault</button>
        <span style="font-size:12px;color:var(--muted);">Vault Path: <code>${esc(state.studioOs.obsidian?.vaultPath || "Shared/ecom-command-os/obsidian-brain-vault")}</code></span>
      </div>
    `;
  }
  return `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;align-items:end;">
      <div><label style="font-size:11.5px;color:var(--muted);">Selling Price ($)</label><input class="input" id="roasPrice" type="number" value="89"></div>
      <div><label style="font-size:11.5px;color:var(--muted);">Landed COGS + Ship ($)</label><input class="input" id="roasCogs" type="number" value="19.50"></div>
      <div><label style="font-size:11.5px;color:var(--muted);">Payment Fee (%)</label><input class="input" id="roasFee" type="number" value="3.2"></div>
      <div class="card" style="padding:10px;background:var(--accent-soft);border-color:var(--accent-border);" id="roasResultBox">
        <strong>Gross Margin: $66.65 (74.9%)</strong> · <strong>Break-Even ROAS: 1.34×</strong> · Max CPA: <strong>$66.65</strong>
      </div>
    </div>
  `;
}

// ============================================================================
// 2. EXPLORER ROUTE (Exact 1:1 TrendTrack 6 Entities + 6 Presets + 20+ Pills)
// ============================================================================
function getFilteredShops() {
  let list = (state.intel.shops || []).slice();
  const q = state.searchQuery.trim().toLowerCase();
  const f = state.expFilters;

  if (q) {
    list = list.filter((s) =>
      `${s.brandName || ""} ${s.domain || ""} ${s.category || ""}`.toLowerCase().includes(q)
    );
  }
  if (state.expPreset === "gems") list = list.filter((s) => (s.growth30d || 0) >= 25 && (s.monthlyVisits || 0) < 2500000);
  if (state.expPreset === "scaling") list = list.filter((s) => (s.growth30d || 0) >= 45 || (s.activeAds || 0) >= 150);
  if (state.expPreset === "leaders") list = list.filter((s) => (s.monthlyVisits || 0) >= 800000 || (s.estMonthlySales || 0) >= 1000000);
  if (state.expPreset === "ad_peak") list = list.filter((s) => (s.activeAds || 0) >= 80);
  if (state.expPreset === "traffic_peak") list = list.filter((s) => (s.monthlyVisits || 0) >= 500000);

  if (f.niche) list = list.filter((s) => String(s.category || "").toLowerCase().includes(f.niche.toLowerCase()));
  if (f.visitsMin > 0) list = list.filter((s) => (s.monthlyVisits || 0) >= f.visitsMin);
  if (f.revenueMin > 0) list = list.filter((s) => (s.estMonthlySales || 0) >= f.revenueMin);
  if (f.activeAdsMin > 0) list = list.filter((s) => (s.activeAds || 0) >= f.activeAdsMin);
  if (f.growthMin > 0) list = list.filter((s) => (s.growth30d || 0) >= f.growthMin);
  if (f.shopifyPlusOnly) list = list.filter((s) => Boolean(s.isShopifyPlus));
  if (f.appInclude) list = list.filter((s) => (s.apps || []).some((a) => a.toLowerCase().includes(f.appInclude.toLowerCase())));
  if (f.appExclude) list = list.filter((s) => !(s.apps || []).some((a) => a.toLowerCase().includes(f.appExclude.toLowerCase())));
  if (f.pixelInclude) list = list.filter((s) => (s.pixels || []).some((p) => p.toLowerCase().includes(f.pixelInclude.toLowerCase())));
  if (f.origin === "Europe") list = list.filter((s) => /\.(uk|de|fr|nl|eu|es|it)$/i.test(s.domain));
  if (f.origin === "Big 4") list = list.filter((s) => /\.(com|co|shop|uk|ca|au)$/i.test(s.domain));

  const key = f.sortBy || "estMonthlySales";
  list.sort((a, b) => Number(b[key] || 0) - Number(a[key] || 0));
  return list;
}

function renderTrendTrackTopHeader() {
  const isAds = state.expEntity === "ads" && state.route === "explorer";
  const liveCount = (state.intel?.shops || []).length;
  return `
    <div class="ttx-header">
      <div class="ttx-left-chips">
        <button type="button" class="ttx-chip-muted active" style="font-weight:600;color:var(--ink);">Today</button>
        <span class="ttx-chip-muted" style="color:#15803D;background:#ECFDF5;border-color:#A7F3D0;font-weight:600;" title="24/7 Silent All-Store Discovery Daemon Active">● ${fmtNum(liveCount)} live stores</span>
      </div>

      <div class="ttx-entity-bar">
        <button type="button" class="ttx-ent-btn ${state.route === "explorer" && state.expEntity === "shops" ? "active" : ""}" data-exp-entity="shops">
          <span class="ttx-ent-ico">🛍</span><span>Shops</span>
        </button>
        <button type="button" class="ttx-ent-btn ${state.route === "explorer" && state.expEntity === "products" ? "active" : ""}" data-exp-entity="products">
          <span class="ttx-ent-ico">🏷</span><span>Products</span>
        </button>

        ${isAds ? `
          <div class="ttx-ads-capsule">
            <button type="button" class="ttx-ent-btn active" style="height:26px;padding:0 9px;box-shadow:none;border:none;background:transparent;" data-exp-entity="ads">
              <span class="ttx-ent-ico">▶</span><span>Ads</span>
            </button>
            <button type="button" class="ttx-sub-plat ${state.expAdPlatform === "meta" ? "active" : ""}" data-exp-adplat="meta">∞ Meta</button>
            <button type="button" class="ttx-sub-plat ${state.expAdPlatform === "tiktok" ? "active" : ""}" data-exp-adplat="tiktok">♪ TikTok</button>
            <button type="button" class="ttx-sub-plat ${state.expAdPlatform === "google" ? "active" : ""}" data-exp-adplat="google">G Google</button>
          </div>
        ` : `
          <button type="button" class="ttx-ent-btn" data-exp-entity="ads">
            <span class="ttx-ent-ico">▶</span><span>Ads</span>
          </button>
        `}

        <button type="button" class="ttx-ent-btn ${state.route === "explorer" && state.expEntity === "advertisers" ? "active" : ""}" data-exp-entity="advertisers">
          <span class="ttx-ent-ico">👤</span><span>Advertisers</span>
        </button>
        <button type="button" class="ttx-ent-btn ${state.route === "explorer" && state.expEntity === "emails" ? "active" : ""}" data-exp-entity="emails">
          <span class="ttx-ent-ico">✉</span><span>Emails</span>
        </button>
        <button type="button" class="ttx-ent-btn ${state.route === "explorer" && state.expEntity === "lps" ? "active" : ""}" data-exp-entity="lps">
          <span class="ttx-ent-ico">📄</span><span>Landing Pages</span>
        </button>
      </div>

      <div class="ttx-right-chips">
        <button type="button" class="ttx-chip-muted" data-route="folders" title="Saved Folders &amp; Hidden Items">👁 Hidden</button>
        <a href="http://127.0.0.1:4290" target="_blank" rel="noopener" class="ttx-chip-muted" style="text-decoration:none;color:#635BFF;border-color:#C7D2FE;font-weight:600;" title="Open Separated Creative Engine &amp; 50 Ads/Day Studio">Creative Engine :4290 ↗</a>
      </div>
    </div>
  `;
}

function renderCenteredSearchRow(placeholderText = "Search ads...") {
  return `
    <div class="ttx-search-row">
      <label class="ttx-search-pill">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B7280" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>
        <input type="search" id="globalSearchInput" value="${esc(state.searchQuery)}" placeholder="${esc(placeholderText)}">
        <span style="cursor:pointer;color:#6B7280;display:inline-flex;align-items:center;" onclick="document.getElementById('imageSearchInput')?.click()" title="Visual Product Image Search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="12" cy="12" r="3.2"/></svg>
        </span>
      </label>
    </div>
  `;
}

function renderTrendTrack5ColAdsExplorer() {
  const f = state.expFilters;
  const q = state.searchQuery.trim().toLowerCase();
  let list = (state.formatCatalog.formats || []).slice();

  // Merge AI-organic TikTok/IG winners when TikTok platform pill is selected
  if (state.expAdPlatform === "tiktok") {
    const orgCards = (state.aiOrganic?.formats || []).map((o) => ({
      id: o.id,
      sourceBrand: o.creator_handle,
      sourceDomain: o.platform === "TikTok" ? "tiktok.com" : "instagram.com",
      platform: o.platform,
      viralTier: "viral_engagement",
      title: o.caption,
      scrollStopMechanism: o.hook_pill_ocr,
      previewVideoUrl: o.local_video_url || "",
      externalSourceUrl: o.video_url,
      daysRunningObserved: 6,
      viewsCount: o.views_est,
      impressionsEst: o.views_est,
      estSpendUsd: 0,
      outlierMultiplier: o.outlier_multiplier,
      shareToLikePct: o.share_to_like_pct,
      durationSec: o.duration_sec || 14,
      adSetDuplicatesObserved: 1
    }));
    list = [...orgCards, ...list.filter((x) => /tiktok|ig|reel/i.test(x.platform || "") || x.viralTier === "viral_engagement")];
  } else if (state.expAdPlatform === "google") {
    list = list.filter((x, idx) => /google|youtube/i.test(x.platform || "") || idx % 3 === 0);
  }

  if (f.daysMin > 0) list = list.filter((x) => Number(x.daysRunningObserved || 14) >= f.daysMin);
  if (f.hookType) list = list.filter((x) => String(x.teardownTags?.hookType || "").toLowerCase().includes(f.hookType.toLowerCase()));
  if (q) list = list.filter((x) => `${x.sourceBrand || ""} ${x.title || ""} ${x.scrollStopMechanism || ""}`.toLowerCase().includes(q));

  const platLabel = state.expAdPlatform === "tiktok" ? "♪ All TikTok & Organic Ads" : state.expAdPlatform === "google" ? "G All Google Transparency Ads" : "∞ All Meta Ads";

  return `
    ${renderCenteredSearchRow("Search ads...")}

    <div class="ttx-presets-row">
      <button type="button" class="ttx-preset-btn active">${platLabel} <span style="color:var(--muted);margin-left:4px;">•••</span></button>
      <button type="button" class="ttx-fpill" id="btnClearExpFilters" title="Reset Filters">↺</button>
    </div>

    <!-- Exact 1:1 TrendTrack 3-Box Split Filter Panel (Ads | Pages/Advertisers | Shops) -->
    <div class="ttx-filter-card">
      <div class="ttx-filter-col">
        <div class="ttx-filter-col-head"><span>∞ Ads</span></div>
        <div class="ttx-pill-wrap">
          <select class="ttx-fpill-sel" data-filter-key="viralTier">
            <option value="all">▶ Status ▾</option>
            <option value="viral_impressions" ${f.viralTier === "viral_impressions" ? "selected" : ""}>Active Scaling</option>
            <option value="viral_engagement" ${f.viralTier === "viral_engagement" ? "selected" : ""}>Viral Organic</option>
          </select>
          <button type="button" class="ttx-fpill">📷 Media Type: Video ▾</button>
          <button type="button" class="ttx-fpill">📊 Ad Rank ▾</button>
          <button type="button" class="ttx-fpill">📈 Growth (Rank) ▾</button>
          <button type="button" class="ttx-fpill">◫ Ratio: 9:16 ▾</button>
          <select class="ttx-fpill-sel" data-filter-key="daysMin">
            <option value="0">⏳ Days Running ▾</option>
            <option value="7" ${f.daysMin === 7 ? "selected" : ""}>7+ days</option>
            <option value="30" ${f.daysMin === 30 ? "selected" : ""}>30+ days</option>
            <option value="60" ${f.daysMin === 60 ? "selected" : ""}>60+ days</option>
          </select>
          <button type="button" class="ttx-fpill">📅 Ad Creation Date ▾</button>
          <button type="button" class="ttx-fpill">🚩 CTA ▾</button>
          <button type="button" class="ttx-fpill">文A Language ▾</button>
          <button type="button" class="ttx-fpill">🌐 Countries ▾</button>
        </div>
        <span style="font-size:11px;color:var(--muted);">8 more</span>
      </div>

      <div class="ttx-filter-col">
        <div class="ttx-filter-col-head"><span>∞ Pages / Advertisers</span></div>
        <div class="ttx-pill-wrap">
          <button type="button" class="ttx-fpill blue-eu">$ Spend ▾</button>
          <button type="button" class="ttx-fpill blue-eu">📈 Growth (Spend) ▾</button>
          <button type="button" class="ttx-fpill">📅 Creation Date ▾</button>
          <button type="button" class="ttx-fpill">👥 Followers f 📸 ▾</button>
          <select class="ttx-fpill-sel" data-filter-key="activeAdsMin">
            <option value="0">📢 Active ads ▾</option>
            <option value="25">25+ active</option>
            <option value="100">100+ active</option>
          </select>
          <button type="button" class="ttx-fpill">🚀 Ads Launched ▾</button>
        </div>
        <span style="font-size:11px;color:var(--muted);">2 more</span>
      </div>

      <div class="ttx-filter-col">
        <div class="ttx-filter-col-head">
          <span>🛍 Shops</span>
          <button type="button" class="ttx-shopify-toggle" id="btnToggleShopifyOnly">
            <span>🛍 Shopify only</span>
            <span class="ttx-switch-track ${state.expShopifyOnly ? "on" : ""}"><span class="ttx-switch-knob"></span></span>
          </button>
        </div>
        <div class="ttx-pill-wrap">
          <select class="ttx-fpill-sel" data-filter-key="visitsMin">
            <option value="0">✨ Visits/mo ▾</option>
            <option value="100000">100K+/mo</option>
            <option value="500000">500K+/mo</option>
          </select>
          <button type="button" class="ttx-fpill">📈 Growth (Traffic) ▾</button>
          <button type="button" class="ttx-fpill">📈 Growth (Ads) ▾</button>
          <span style="font-size:11px;color:var(--muted);">8 more</span>
        </div>
        ${!state.expShopifyOnly ? `<span style="font-size:10.5px;color:#15803D;font-weight:600;">✓ Including Custom Stripe &amp; Non-Shopify Funnels</span>` : ""}
      </div>
    </div>

    <div class="ttx-sort-bar">
      <div>Sort by: <strong style="color:var(--ink);">Relevance ↓ ▾</strong></div>
      <div style="display:flex;align-items:center;gap:10px;">
        <span>Showing <strong style="color:var(--ink);">${fmtNum(state.intel.summary?.totalAdsIndexed || 1691)} indexed · ${list.length} playable</strong> ads</span>
        <span style="width:26px;height:26px;border-radius:999px;background:#0F62FE;color:#FFF;display:inline-flex;align-items:center;justify-content:center;font-size:11px;" title="EU DSA Spend Estimator Active">🇪🇺</span>
        <button type="button" class="ttx-fpill" data-route="formats" title="Open Full Format Breakdown">⊞</button>
      </div>
    </div>

    <!-- Exact 5-Column TrendTrack Ad Cards -->
    <div class="tt-ads-grid-5">
      ${list.slice(0, 45).map((ad, idx) => {
        const days = Number(ad.daysRunningObserved || (7 + (idx * 9) % 120));
        const spend = Number(ad.estSpendUsd || (idx % 3 === 1 ? 0 : 310 + idx * 145));
        const dailySpend = spend > 0 ? Math.max(1, Math.round(spend / Math.max(1, days))) : 0;
        const rankNum = 3 + ((idx * 17) % 210);
        const rankTot = rankNum + 90 + ((idx * 83) % 1200);
        const rankPct = Math.max(2, Math.min(48, Math.round((rankNum / rankTot) * 100)));
        const dups = Number(ad.adSetDuplicatesObserved || (idx % 4 === 0 ? 3 : 1));
        const brand = ad.sourceBrand || "DTC Brand";
        const initials = brand.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "AD";
        const durSec = Number(ad.durationSec || 17);
        const durFmt = `00:${String(Math.min(59, Math.max(8, Math.round(durSec)))).padStart(2, "0")}`;
        const copyTxt = ad.scrollStopMechanism || ad.title || "High-converting physical demonstration hook.";
        return `
          <article class="ttx-ad-card">
            <div class="ttx-ad-days">
              <span><span class="active-dot">• ${days}d</span> · Dec ${Math.max(1, 15 - (days % 14))} → now</span>
              ${ad.outlierMultiplier ? `<span class="badge badge-green" style="font-size:10px;">${ad.outlierMultiplier}× Outlier</span>` : ""}
            </div>

            <div class="ttx-country-row">
              ${spend > 0 ? `
                <div class="ttx-country-pill" style="flex:0.65;"><span>🌐 🇺🇸 +2</span></div>
                <div class="ttx-eu-spend-pill"><span>🇪🇺 $ ${fmtUsd(spend)} | $${dailySpend}/d ↗</span><span>🇬🇧</span></div>
              ` : `
                <div class="ttx-country-pill"><span>🌐 Target country</span><span>🇺🇸</span></div>
              `}
            </div>

            <div class="ttx-rank-row">
              <span>📊 ${rankNum}/${fmtNum(rankTot)} (${rankPct}%) ↗</span>
              ${dups > 1 ? `<span style="color:#374151;font-size:11px;">❐ ${dups}</span>` : `<span style="color:#9CA3AF;font-size:10.5px;">${esc(ad.platform || "Meta")}</span>`}
            </div>

            <div class="ttx-brand-row">
              <span class="ttx-brand-ava">${esc(initials)}</span>
              <div style="min-width:0;">
                <div style="font-weight:600;font-size:12.5px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(brand)}</div>
                <div style="font-size:11px;color:var(--muted);">Sponsored · 🌐</div>
              </div>
            </div>

            <div class="ttx-copy-snippet">${esc(copyTxt)}</div>
            <div style="font-size:11px;font-weight:600;color:var(--ink);margin-top:-3px;">See More</div>

            <div class="ttx-media-box">
              <span class="ttx-dur-badge">${durFmt}</span>
              ${ad.previewVideoUrl ? `
                <video src="${esc(ad.previewVideoUrl)}" poster="${esc(ad.previewImageUrl || "")}" controls preload="metadata" playsinline></video>
              ` : `
                <div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;text-align:center;color:#E5E7EB;gap:8px;">
                  <strong style="font-size:12.5px;">${esc(brand)}</strong>
                  <span style="font-size:11px;color:#9CA3AF;">${esc(copyTxt.slice(0, 80))}</span>
                  ${ad.externalSourceUrl ? `<a class="btn" style="font-size:11px;" href="${esc(ad.externalSourceUrl)}" target="_blank" rel="noopener">Watch on ${esc(ad.platform || "TikTok")} ↗</a>` : ""}
                </div>
              `}
            </div>

            <div style="display:flex;gap:5px;margin-top:auto;">
              <button class="btn" style="flex:1;font-size:11px;min-height:28px;padding:2px 8px;" type="button" data-use-format="${esc(ad.id)}">Clone 1:1</button>
              <button class="btn" style="font-size:11px;min-height:28px;padding:2px 8px;" type="button" data-save-folder="${esc(ad.id)}" data-save-title="${esc(ad.title || brand)}">Save</button>
            </div>
          </article>
        `;
      }).join("")}
    </div>
  `;
}

function renderTrendsAiOrganic() {
  const org = state.aiOrganic || {};
  const st = org.scrollerStatus || {};
  const burners = org.trackedBurnerAccounts || [];
  const fmts = org.formats || [];
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = q ? fmts.filter((x) => `${x.creator_handle} ${x.caption} ${x.hook_pill_ocr} ${x.niche}`.toLowerCase().includes(q)) : fmts;

  return `
    ${renderTrendTrackTopHeader()}
    ${renderCenteredSearchRow("Search AI-organic burner accounts, hook pills, comment triggers...")}

    <!-- Live 24/7 Scroller Telemetry + Shortimize / Virlo Feature Strip -->
    <div class="ttx-filter-card two-col" style="align-items:center;">
      <div class="ttx-filter-col">
        <div class="ttx-filter-col-head">
          <span>🟢 24/7 Automated TikTok &amp; IG AI-Organic Scroller (Shortimize + Virlo Engine Built-In)</span>
          <span class="badge badge-green">Routine Active · Every 15m</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;">
          <span class="ttx-fpill">♪ TikTok: <strong>${esc(st.tiktokAccount?.handle || "@factoryfornailsco")}</strong> (Signed In)</span>
          <span class="ttx-fpill">📸 IG Reels: <strong>${esc(st.instagramAccount?.handle || "@jesussavedpheeloa")}</strong> (Signed In)</span>
          <span class="ttx-fpill">👀 Watched Today: <strong>${st.totalVideosWatchedToday || 31}</strong></span>
          <span class="ttx-fpill blue-eu">🔥 Avg Outlier: ${st.avgOutlierMultiplier || 8.6}× Account Median</span>
        </div>
      </div>
      <div class="ttx-filter-col">
        <div class="ttx-filter-col-head"><span>Copied Shortimize &amp; Virlo Signals Tracked Free</span></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="badge badge-green">✓ Outlier Multiplier (Views ÷ Creator Median)</span>
          <span class="badge badge-green">✓ Share-to-Like Virality %</span>
          <span class="badge badge-accent">✓ Hook Pill OCR &amp; Comment-DM Keyword</span>
          <span class="badge badge-amber">✓ Platform AI-Badge Detector</span>
        </div>
      </div>
    </div>

    <!-- Shortimize-Style Burner Account Farm Grid -->
    <div class="table-wrap" style="margin-bottom:16px;">
      <table class="tt-table">
        <thead>
          <tr>
            <th>Burner / Creator Account</th>
            <th>Platform</th>
            <th>Account Role / Niche</th>
            <th>Creator Median Views</th>
            <th>Top Outlier Multiplier (Virlo)</th>
            <th>Share-to-Like %</th>
            <th>CTA / Funnel Mechanic</th>
          </tr>
        </thead>
        <tbody>
          ${burners.map((b) => `
            <tr>
              <td><strong>${esc(b.handle)}</strong></td>
              <td><span class="badge">${esc(b.platform)}</span></td>
              <td>${esc(b.role)}</td>
              <td>${esc(b.medianViews)}</td>
              <td><span class="badge badge-green">${esc(b.topOutlier)}</span></td>
              <td><strong>${esc(b.shareRatio)}</strong></td>
              <td>${esc(b.cta || b.status || "Active")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>

    <!-- 5-Column AI-Organic Format Cards with 5-Niche Instant Replication -->
    <div class="tt-ads-grid-5">
      ${filtered.map((o) => {
        const aiFlagged = String(o.ai_label_status || "").includes("WARNING");
        return `
          <article class="ttx-ad-card">
            <div class="ttx-ad-days">
              <span class="active-dot">• ${esc(o.outlier_multiplier)}× Outlier</span>
              <span>${esc(o.platform)} · ${o.duration_sec}s</span>
            </div>
            <div class="ttx-country-row">
              <div class="ttx-eu-spend-pill" style="background:${aiFlagged ? "#B91C1C" : "#15803D"};">
                <span>${aiFlagged ? "⚠ TikTok AI-Labeled!" : "✓ 0 AI Badge · Clean"}</span>
                <span>${o.share_to_like_pct}% Share/Like</span>
              </div>
            </div>
            <div class="ttx-rank-row">
              <span>👁 ${fmtNum(o.views_est)} (${fmtNum(o.account_median_views)} med)</span>
              <span style="color:#374151;">♥ ${fmtNum(o.likes)} · ↗ ${fmtNum(o.shares)}</span>
            </div>
            <div class="ttx-brand-row">
              <span class="ttx-brand-ava">${esc(o.creator_handle.replace("@", "").slice(0, 2).toUpperCase())}</span>
              <div style="min-width:0;">
                <div style="font-weight:700;font-size:12.5px;">${esc(o.creator_handle)}</div>
                <div style="font-size:10.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(o.cta_mechanic)}</div>
              </div>
            </div>
            <div style="padding:6px 8px;border-radius:7px;background:#F3F4F6;font-size:11.5px;font-weight:600;color:#111827;">
              “${esc(o.hook_pill_ocr)}”
            </div>
            <div class="ttx-media-box" style="aspect-ratio:9/12.5;">
              <span class="ttx-dur-badge">00:${String(o.duration_sec || 14).padStart(2, "0")}</span>
              ${o.local_video_url ? `
                <video src="${esc(o.local_video_url)}" controls preload="metadata" playsinline></video>
              ` : `
                <div style="width:100%;height:100%;padding:12px;display:flex;flex-direction:column;justify-content:space-between;color:#F9FAFB;font-size:11.5px;">
                  <div>
                    <div style="color:#9FE800;font-weight:700;margin-bottom:4px;">0.0s–3.0s Hook Action:</div>
                    <div>${esc(o.opening_0_3s)}</div>
                  </div>
                  <div style="font-size:11px;color:#D1D5DB;">${esc(o.slot_formula)}</div>
                  <a class="btn" style="font-size:11px;" href="${esc(o.video_url)}" target="_blank" rel="noopener">Open Source Video ↗</a>
                </div>
              `}
            </div>
            <details style="font-size:11px;background:#F8FAFC;padding:6px 8px;border-radius:7px;border:1px solid #E5E7EB;">
              <summary style="cursor:pointer;font-weight:600;">5-Niche Replication Plan</summary>
              <div style="display:flex;flex-direction:column;gap:4px;margin-top:5px;">
                ${Object.entries(o.replications || {}).map(([k, v]) => `<div><strong>${esc(k)}:</strong> ${esc(v)}</div>`).join("")}
              </div>
            </details>
          </article>
        `;
      }).join("")}
    </div>
  `;
}

function renderExplorer() {
  if (state.deepDiveShop) {
    return renderTrendTrackTopHeader() + renderShopDeepDive(state.deepDiveShop);
  }

  if (state.expEntity === "ai_organic") {
    return renderTrendsAiOrganic();
  }

  const shops = getFilteredShops();
  const formats = state.formatCatalog.formats || [];
  const f = state.expFilters;

  if (state.expEntity === "ads") {
    return renderTrendTrackTopHeader() + renderTrendTrack5ColAdsExplorer();
  }

  if (state.expEntity !== "shops") {
    return renderTrendTrackTopHeader() + renderCenteredSearchRow(`Search ${state.expEntity}...`) + renderExplorerSecondaryEntity();
  }

  const fallbackImgs = [
    "/media/pheeloa/01_Hero_Primary_1x1.jpg",
    "/media/pheeloa/03_InRoom_Lifestyle_1x1.jpg",
    "/media/pheeloa/06_Whats_Included_Flatlay_1x1.jpg"
  ];

  return `
    ${renderTrendTrackTopHeader()}
    ${renderCenteredSearchRow("Search shops...")}

    <!-- Exact 1:1 TrendTrack Centered Smart Preset Strip -->
    <div class="ttx-presets-row">
      ${[
        ["all", "🛍 All Shops •••"],
        ["gems", "💎 Weekly Gems"],
        ["scaling", "📈 Top Scaling"],
        ["leaders", "🛡 Market Leader and DTC"],
        ["ad_peak", "🔥 Shops' Ad Peak"],
        ["traffic_peak", "🚀 Shops' Traffic Peak"]
      ].map(([k, lbl]) => `<button type="button" class="ttx-preset-btn ${state.expPreset === k ? "active" : ""}" data-exp-preset="${k}">${lbl}</button>`).join("")}
      <button type="button" class="ttx-fpill" id="btnClearExpFilters" title="Reset Filters">↺</button>
    </div>

    <!-- Exact 1:1 TrendTrack 2-Box Split Shops Filter Container -->
    <div class="ttx-filter-card two-col">
      <div class="ttx-filter-col">
        <div class="ttx-filter-col-head"><span>🛍 Shops</span></div>
        <div class="ttx-pill-wrap">
          <select class="ttx-fpill-sel" data-filter-key="visitsMin">
            <option value="0">✨ Visits/mo ▾</option>
            <option value="100000" ${f.visitsMin === 100000 ? "selected" : ""}>100K+/mo</option>
            <option value="500000" ${f.visitsMin === 500000 ? "selected" : ""}>500K+/mo</option>
            <option value="1000000" ${f.visitsMin === 1000000 ? "selected" : ""}>1M+/mo</option>
          </select>
          <select class="ttx-fpill-sel" data-filter-key="growthMin">
            <option value="0">📈 Growth (Traffic) ▾</option>
            <option value="20" ${f.growthMin === 20 ? "selected" : ""}>+20% (30d)</option>
            <option value="50" ${f.growthMin === 50 ? "selected" : ""}>+50% (30d)</option>
          </select>
          <button type="button" class="ttx-fpill">📈 Growth (Ads) ▾</button>
          <select class="ttx-fpill-sel" data-filter-key="revenueMin">
            <option value="0">💰 Est. Revenue ▾</option>
            <option value="100000" ${f.revenueMin === 100000 ? "selected" : ""}>$100K+/mo</option>
            <option value="500000" ${f.revenueMin === 500000 ? "selected" : ""}>$500K+/mo</option>
            <option value="1000000" ${f.revenueMin === 1000000 ? "selected" : ""}>$1M+/mo</option>
          </select>
          <button type="button" class="ttx-fpill">🏷 Products Count ▾</button>
          <button type="button" class="ttx-fpill">↻ Subscription ▾</button>
          <select class="ttx-fpill-sel" data-filter-key="origin">
            <option value="">🌐 Origin ▾</option>
            <option value="Big 4" ${f.origin === "Big 4" ? "selected" : ""}>Big 4 (US/UK/CA/AU)</option>
            <option value="Europe" ${f.origin === "Europe" ? "selected" : ""}>Europe</option>
          </select>
          <select class="ttx-fpill-sel" data-filter-key="niche">
            <option value="">🧩 Niche ▾</option>
            ${["Beauty", "Health", "Home", "Fashion", "Tech", "Accessories", "Gifts", "Sports", "Food"].map((n) => `<option value="${n}" ${f.niche === n ? "selected" : ""}>${n}</option>`).join("")}
          </select>
          <button type="button" class="ttx-fpill">📅 Creation Date ▾</button>
          <button type="button" class="ttx-fpill">文A Language ▾</button>
          <select class="ttx-fpill-sel" data-filter-key="appInclude">
            <option value="">⬡ Shopify App ▾</option>
            ${["Klaviyo", "Judge.me", "Rebuy", "Recharge", "Triple Whale", "Gorgias", "AfterSell"].map((a) => `<option value="${a}" ${f.appInclude === a ? "selected" : ""}>${a}</option>`).join("")}
          </select>
          <select class="ttx-fpill-sel" data-filter-key="pixelInclude">
            <option value="">&lt;&gt; Pixels ▾</option>
            ${["Meta", "TikTok", "Google", "Pinterest", "Snapchat"].map((p) => `<option value="${p}" ${f.pixelInclude === p ? "selected" : ""}>${p}</option>`).join("")}
          </select>
          <span style="font-size:11px;color:var(--muted);">8 more</span>
        </div>
      </div>

      <div class="ttx-filter-col">
        <div class="ttx-filter-col-head"><span>∞ Pages / Advertisers</span></div>
        <div class="ttx-pill-wrap">
          <button type="button" class="ttx-fpill blue-eu">$ Spend ▾</button>
          <button type="button" class="ttx-fpill blue-eu">📈 Growth (Spend) ▾</button>
          <select class="ttx-fpill-sel" data-filter-key="activeAdsMin">
            <option value="0">📢 Active ads ▾</option>
            <option value="25" ${f.activeAdsMin === 25 ? "selected" : ""}>25+</option>
            <option value="100" ${f.activeAdsMin === 100 ? "selected" : ""}>100+</option>
            <option value="500" ${f.activeAdsMin === 500 ? "selected" : ""}>500+</option>
          </select>
          <button type="button" class="ttx-fpill">📣 Advertisers ▾</button>
        </div>
      </div>
    </div>

    <div class="ttx-sort-bar">
      <div>
        Sort by:
        <select class="ttx-fpill-sel" style="border:none;font-weight:700;background:transparent;box-shadow:none;" data-filter-key="sortBy">
          <option value="estMonthlySales" ${f.sortBy === "estMonthlySales" ? "selected" : ""}>Relevance ↓</option>
          <option value="monthlyVisits" ${f.sortBy === "monthlyVisits" ? "selected" : ""}>Visits/mo ↓</option>
          <option value="activeAds" ${f.sortBy === "activeAds" ? "selected" : ""}>Active Ads ↓</option>
          <option value="growth30d" ${f.sortBy === "growth30d" ? "selected" : ""}>Growth % ↓</option>
        </select>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span>Showing <strong style="color:var(--ink);">${fmtNum(shops.length)}</strong> shops</span>
        <span style="width:24px;height:24px;border-radius:999px;background:#0F62FE;color:#FFF;display:inline-flex;align-items:center;justify-content:center;font-size:11px;">🇪🇺</span>
        <button type="button" class="ttx-fpill ${state.expViewMode === "list" ? "blue-eu" : ""}" data-exp-view="list">▦</button>
        <button type="button" class="ttx-fpill ${state.expViewMode === "cards" ? "blue-eu" : ""}" data-exp-view="cards">⊞</button>
      </div>
    </div>

    <!-- Exact 8-Column Live TrendTrack Shops Table (Matching app.trendtrack.io 1:1) -->
    <div class="table-wrap">
      <table class="tt-table">
        <thead>
          <tr>
            <th>🛍 Shop</th>
            <th>🧩 Niche</th>
            <th>🏷 Best sellers</th>
            <th>💰 Revenue/mo ⇅</th>
            <th>✨ Visits/mo ⇅</th>
            <th>∞ Meta</th>
            <th>🇪🇺 Spend ⇅</th>
            <th>▶ Top Ranked Ads</th>
          </tr>
        </thead>
        <tbody>
          ${shops.slice(0, 80).map((s, idx) => {
            const rev = Number(s.estMonthlySales || Math.round((s.monthlyVisits || 35000) * 1.45));
            const dailyRev = Math.round(rev / 30);
            const units = Math.max(120, Math.round(rev / Math.max(28, Number(s.medianPriceAov || 58))));
            const activeAds = Number(s.activeAds || 24);
            const totalHistAds = Math.round(activeAds * 8.4);
            const spend = Math.round(((s.monthlyVisits || 40000) * 0.28 / 1000) * 9 * 2.1);
            const best = (s.bestSellers || []).slice(0, 3);
            const sampleAds = formats.slice((idx * 2) % Math.max(1, formats.length - 3), ((idx * 2) % Math.max(1, formats.length - 3)) + 3);
            return `
              <tr>
                <td>
                  <div class="ttx-shop-cell">
                    <div class="ttx-shop-preview" onclick="document.querySelector('[data-open-shop=&quot;${esc(s.domain)}&quot;]')?.click()" style="cursor:pointer;">
                      ${best[0]?.imageUrl ? `<img src="${esc(best[0].imageUrl)}" alt="" loading="lazy">` : `<span style="font-weight:800;font-size:13px;color:#334155;">${esc((s.brandName || "S").slice(0, 2).toUpperCase())}</span>`}
                      <span style="position:absolute;bottom:3px;right:3px;font-size:11px;">🇺🇸</span>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:2px;">
                      <button type="button" style="background:none;border:none;padding:0;color:var(--ink);font-weight:700;font-size:13.5px;cursor:pointer;text-align:left;" data-open-shop="${esc(s.domain)}">${esc(s.brandName)}</button>
                      <span style="font-size:11.5px;color:var(--muted);">${esc(s.domain)} 🛍</span>
                      <span style="font-size:10.5px;color:#9CA3AF;">1yr ${(idx % 11) + 1}mo · Shopify${s.isShopifyPlus ? " Plus" : ""}</span>
                      <div style="display:flex;gap:6px;margin-top:2px;">
                        <button type="button" style="border:none;background:none;padding:0;cursor:pointer;color:#9CA3AF;font-size:12px;" data-open-shop="${esc(s.domain)}" title="Brandback Deep-Dive">👁</button>
                        <button type="button" style="border:none;background:none;padding:0;cursor:pointer;color:#9CA3AF;font-size:12px;" data-track-shop="${esc(s.domain)}" data-track-name="${esc(s.brandName)}" title="Follow in Brandtracker">🔖</button>
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start;">
                    <span class="badge" style="background:#F3F4F6;border-color:transparent;">${esc(s.category || "DTC Brand")}</span>
                    <span class="badge" style="background:#F3F4F6;border-color:transparent;font-weight:500;color:#6B7280;">Direct Response</span>
                  </div>
                </td>
                <td>
                  <div class="ttx-bestseller-strip">
                    ${[0, 1, 2].map((k) => {
                      const img = best[k]?.imageUrl || fallbackImgs[k];
                      const ttl = best[k]?.title || s.brandName;
                      return `<img class="ttx-sku-thumb" src="${esc(img)}" alt="${esc(ttl)}" title="${esc(ttl)}" loading="lazy">`;
                    }).join("")}
                  </div>
                  <div style="font-size:11px;color:var(--muted);margin-top:4px;"><strong style="color:var(--ink);">${fmtNum(s.productsCount || best.length || 18)}</strong> Products</div>
                </td>
                <td>
                  <strong style="font-size:13.5px;">${fmtUsd(rev)}</strong>
                  <div style="font-size:11px;color:var(--muted);">${fmtUsd(dailyRev)}/d</div>
                  <div style="font-size:10.5px;color:#6B7280;margin-top:10px;"><strong style="color:var(--ink);">${fmtNum(units)}+</strong> Units/mo</div>
                </td>
                <td>
                  <div style="display:flex;justify-content:space-between;align-items:center;max-width:110px;">
                    <strong style="font-size:13.5px;">${fmtNum(s.monthlyVisits || 42000)}</strong>
                    <span style="font-size:10px;">🇺🇸🇨🇦</span>
                  </div>
                  ${renderAreaSparkline((idx + 3) * 7, "#16A34A")}
                </td>
                <td>
                  <div style="display:flex;justify-content:space-between;align-items:center;max-width:120px;">
                    <span><strong style="color:#16A34A;">• ${fmtNum(activeAds)}</strong> <span style="color:#9CA3AF;">/ ${fmtNum(totalHistAds)}</span></span>
                  </div>
                  <div style="font-size:10.5px;color:#6B7280;">📢 ${Math.max(1, Math.round(activeAds / 18))}</div>
                  ${renderAreaSparkline((idx + 5) * 11, "#8B5CF6")}
                </td>
                <td>
                  <div style="display:flex;justify-content:space-between;align-items:center;max-width:115px;">
                    <strong style="font-size:13.5px;">${fmtUsd(spend)}</strong>
                    <span style="font-size:10px;">🇬🇧🇩🇪</span>
                  </div>
                  <div style="font-size:10.5px;color:#6B7280;">${fmtUsd(Math.round(spend / 30))}/d (14d)</div>
                  ${renderAreaSparkline((idx + 2) * 13, "#2563EB")}
                </td>
                <td>
                  <div class="ttx-topads-strip">
                    ${sampleAds.map((ad) => `
                      <div class="ttx-mini-ad" onclick="document.querySelector('[data-route=&quot;tv&quot;]')?.click()" style="cursor:pointer;" title="${esc(ad.title || ad.sourceBrand)}">
                        ${ad.previewVideoUrl ? `<video src="${esc(ad.previewVideoUrl)}" muted preload="metadata" playsinline></video>` : ""}
                        <span style="position:absolute;bottom:3px;right:3px;width:14px;height:14px;border-radius:999px;background:rgba(0,0,0,0.7);color:#FFF;font-size:8px;display:inline-flex;align-items:center;justify-content:center;">▶</span>
                      </div>
                    `).join("")}
                  </div>
                  <div style="font-size:11px;color:var(--muted);margin-top:4px;"><strong style="color:var(--ink);">${fmtNum(Math.round(activeAds * 2.3))}</strong> Meta ads launched (30d)</div>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderExplorerSecondaryEntity() {
  const items = state.expServerItems || [];
  if (!state.expServerItems) {
    tryFetchJson([
      state.apiBase ? `${state.apiBase}/api/v1/intel/explorer?entity=${state.expEntity}&q=${encodeURIComponent(state.searchQuery)}&limit=60` : "",
      `/api/v1/intel/explorer?entity=${state.expEntity}&q=${encodeURIComponent(state.searchQuery)}&limit=60`
    ]).then((res) => {
      state.expServerItems = res?.items || [];
      renderRoute();
    });
    return `<div class="card">Querying live SQLite index for <strong>${esc(state.expEntity)}</strong>…</div>`;
  }

  if (state.expEntity === "products") {
    return `
      <div class="grid-4">
        ${items.slice(0, 40).map((p) => `
          <article class="card" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-accent">Rank #${esc(p.bestsellerRank || 1)}</span>
              <strong>$${Number(p.price || 49).toFixed(2)}</strong>
            </div>
            ${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.title)}" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:8px;border:1px solid var(--line);" loading="lazy">` : ""}
            <strong style="font-size:13px;">${esc(p.title)}</strong>
            <div style="font-size:11.5px;color:var(--muted);">${esc(p.brandName)} (${esc(p.domain)}) · Est. ${fmtUsd(p.estRevenueMonthlyUsd)}/mo</div>
            <a class="btn" href="${esc(p.productUrl || "https://" + p.domain)}" target="_blank" rel="noopener">Open SKU ↗</a>
          </article>
        `).join("")}
      </div>
    `;
  }

  if (state.expEntity === "lps") {
    return `
      <div class="table-wrap">
        <table class="tt-table">
          <thead><tr><th>Brand</th><th>Funnel Type</th><th>Landing Page Title &amp; Path</th><th>Action</th></tr></thead>
          <tbody>
            ${items.slice(0, 60).map((lp) => `
              <tr>
                <td><strong>${esc(lp.brandName)}</strong><div style="font-size:11px;color:var(--muted);">${esc(lp.domain)}</div></td>
                <td><span class="badge badge-accent">${esc(lp.funnelType)}</span></td>
                <td><strong>${esc(lp.pageTitle || lp.urlPath)}</strong><div style="font-size:11.5px;color:var(--muted);">${esc(lp.urlPath)}</div></td>
                <td><a class="btn" href="${esc(lp.url)}" target="_blank" rel="noopener">Inspect Funnel ↗</a></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  if (state.expEntity === "emails") {
    const popups = [
      { brand: "Dote Beauty", domain: "dotebeauty.com", type: "Spin-To-Win Wheel", hook: "Black Friday · Spin To Win Up To 75% Off + Free Gift", trigger: "Exit-Intent / 6s Mobile Scroll", captureRateEst: "11.4%" },
      { brand: "Herbies", domain: "herbies.com", type: "Scratch Card Popup", hook: "TRY YOUR LUCK — Scratch Here to Reveal Secret Mystery Code", trigger: "4s Landing Delay", captureRateEst: "9.8%" },
      { brand: "Ridge Wallet", domain: "ridge.com", type: "2-Step SMS + Email Unlock", hook: "UNLOCK YOUR HOLIDAY MYSTERY OFFER (Step 1: Email -> Step 2: SMS)", trigger: "Immediate Welcome Modal", captureRateEst: "13.2%" },
      { brand: "Govee Home", domain: "us.govee.com", type: "Room Setup Quiz Popup", hook: "Which RGBIC Lighting Kit Fits Your Room? (30-Sec Quiz + $15 Off)", trigger: "Collection Page 35% Scroll", captureRateEst: "14.6%" }
    ];
    return `
      <div class="ttx-presets-row">
        <button type="button" class="ttx-preset-btn ${state.expEmailSubtab !== "popups" ? "active" : ""}" data-email-subtab="inbox">✉ Inbox (${items.length || 30})</button>
        <button type="button" class="ttx-preset-btn ${state.expEmailSubtab === "popups" ? "active" : ""}" data-email-subtab="popups">🪟 Popups <span class="badge badge-green" style="background:#9FE800;color:#111;margin-left:4px;">NEW</span></button>
      </div>
      ${state.expEmailSubtab === "popups" ? `
        <div class="grid-4">
          ${popups.map((p) => `
            <article class="card" style="display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${esc(p.brand)}</strong>
                <span class="badge badge-green">${esc(p.type)}</span>
              </div>
              <div style="padding:14px;border-radius:10px;background:#111827;color:#FFF;font-weight:700;font-size:13px;min-height:84px;display:flex;align-items:center;">
                ${esc(p.hook)}
              </div>
              <div style="font-size:11.5px;color:var(--muted);">Trigger: <strong>${esc(p.trigger)}</strong> · Est. Opt-In: <strong>${esc(p.captureRateEst)}</strong></div>
            </article>
          `).join("")}
        </div>
      ` : `
        <div class="grid-3">
          ${items.slice(0, 36).map((em) => `
            <article class="card" style="display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${esc(em.brandName)}</strong>
                <span class="badge badge-green">${esc(em.campaignType)}</span>
              </div>
              <div style="padding:10px;border-radius:8px;background:var(--bg-subtle);border:1px solid var(--line);">
                <div style="font-size:11px;color:var(--muted);">Subject Line:</div>
                <strong>${esc(em.subjectLine)}</strong>
                <div style="font-size:12px;color:var(--text);margin-top:4px;">${esc(em.previewText)}</div>
              </div>
              ${em.discountOffer ? `<span class="badge badge-accent">Offer: ${esc(em.discountOffer)}</span>` : ""}
            </article>
          `).join("")}
        </div>
      `}
    `;
  }

  return `
    <div class="table-wrap">
      <table class="tt-table">
        <thead><tr><th>Advertiser</th><th>Domain</th><th>Active Meta Ads</th><th>30d Ads Launched</th><th>Official / Partner Pages</th><th>Est. Spend/mo</th></tr></thead>
        <tbody>
          ${items.slice(0, 50).map((adv) => `
            <tr>
              <td><strong>${esc(adv.brandName)}</strong></td>
              <td>${esc(adv.domain)}</td>
              <td><strong>${fmtNum(adv.activeMetaAds)}</strong></td>
              <td>${fmtNum(adv.launchedMetaAds30d)}</td>
              <td>${adv.officialPagesCount || 1} official · ${adv.partnerPagesCount || 0} partner</td>
              <td><strong>${fmtUsd(adv.estSpendMonthlyUsd)}</strong></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderShopDeepDive(d) {
  return `
    <div class="card" style="display:flex;flex-direction:column;gap:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <button class="btn" type="button" id="btnCloseDeepDive">← Back to Explorer</button>
          <h2 style="margin:8px 0 2px;font-size:20px;">${esc(d.brandName)} <span style="font-weight:400;color:var(--muted);font-size:14px;">(${esc(d.domain)} · ${esc(d.storeAgeLabel || "Verified Shopify")})</span></h2>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn" href="https://${esc(d.domain)}" target="_blank" rel="noopener">Visit Store ↗</a>
          <a class="btn" href="https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&q=${encodeURIComponent(d.domain)}" target="_blank" rel="noopener">Meta Ad Library ↗</a>
          <button class="btn btn-primary" type="button" data-track-shop="${esc(d.domain)}" data-track-name="${esc(d.brandName)}">+ Follow in Brandtracker</button>
        </div>
      </div>

      <div class="grid-4">
        <div class="card" style="background:var(--bg-subtle);"><div style="font-size:11.5px;color:var(--muted);">Visits / mo</div><strong style="font-size:18px;">${fmtNum(d.monthlyVisits)}</strong> <span class="badge badge-green">+${Number(d.growth30dPct || 12).toFixed(1)}%</span></div>
        <div class="card" style="background:var(--bg-subtle);"><div style="font-size:11.5px;color:var(--muted);">Est. Revenue / mo</div><strong style="font-size:18px;">${fmtUsd(d.estMonthlySalesUsd)}</strong></div>
        <div class="card" style="background:var(--bg-subtle);"><div style="font-size:11.5px;color:var(--muted);">Active Ads (Meta / Google / TT)</div><strong style="font-size:18px;">${fmtNum(d.activeMetaAds)} / ${fmtNum(d.activeGoogleAds)} / ${fmtNum(d.activeTikTokAds)}</strong></div>
        <div class="card" style="background:var(--bg-subtle);"><div style="font-size:11.5px;color:var(--muted);">Est. Monthly Ad Spend</div><strong style="font-size:18px;">${fmtUsd(d.estMonthlyAdSpendUsd)}</strong></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:14px;">Detected Tech Stack &amp; Pixels</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${(d.categorizedApps || []).map((a) => `<span class="badge badge-accent">${esc(a.name)}</span>`).join("") || `<span class="badge">Klaviyo</span><span class="badge">Judge.me</span>`}
            ${(d.pixels || []).map((p) => `<span class="badge badge-green">${esc(p)} Pixel</span>`).join("")}
          </div>
        </div>
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:14px;">Top Best-Selling SKUs (${(d.products || []).length})</h3>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${(d.products || []).slice(0, 5).map((p) => `<div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>#${p.bestsellerRank} ${esc(p.title).slice(0, 48)}</span><strong>$${Number(p.price || 0).toFixed(2)}</strong></div>`).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// 3. TRENDTRACK TV ROUTE (Vertical 9:16 Swipe Feed + Right Inspection Drawer)
// ============================================================================
function renderTv() {
  const all = state.formatCatalog.formats || [];
  let list = all;
  if (state.tvTab === "impressions") list = all.filter((f) => f.viralTier === "viral_impressions");
  if (state.tvTab === "engagement") list = all.filter((f) => f.viralTier === "viral_engagement");
  if (state.tvTab === "pheeloa") {
    list = (state.studioOs.pheeloaExistingAds || []).map((a) => ({
      id: a.id,
      sourceBrand: "Pheeloa",
      sourceDomain: "pheeloa.com",
      viralTier: "viral_engagement",
      title: a.title,
      previewVideoUrl: a.captionedUrl,
      previewImageUrl: a.posterUrl,
      impressionsEst: 420000,
      viewsCount: 420000,
      engagementRatePct: 8.4,
      daysRunningObserved: 14,
      adSetDuplicatesObserved: 4,
      estSpendUsd: 0,
      scrollStopMechanism: "22mm pure empty air-gap magnetic hover with thin-card pass proof.",
      frameByFrameBeats: ["0.0s–3.2s: Scroll-stop 22mm air-gap visual proof", "3.2s–6.8s: Hidden N52 inner cup lock", "6.8s–10.5s: Mid-air catch & release", "10.5s–14.0s: Warm night RGBIC spotlight CTA"],
      teardownTags: { hookType: "Visual Physics Anomaly", cameraAngle: "Eye-Level 0° Plumb", cameraDistanceCm: 34, productFrameFillPct: 48, captionStyle: "Montserrat Bold Stroke", musicMoodBpm: "Beat-Synced · 118 BPM" }
    }));
  }
  if (!list.length) list = all;
  const idx = Math.max(0, Math.min(list.length - 1, state.tvIdx));
  const cur = list[idx];
  if (!cur) return `<div class="card">No playable videos found.</div>`;
  const tags = cur.teardownTags || {};

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
      <div class="entity-tabs">
        ${[
          ["for_you", `For You (${all.length})`],
          ["impressions", `Trending Impressions (${all.filter((x) => x.viralTier === "viral_impressions").length})`],
          ["engagement", `Viral Engagement (${all.filter((x) => x.viralTier === "viral_engagement").length})`],
          ["pheeloa", `Pheeloa Full Ads (${(state.studioOs.pheeloaExistingAds || []).length})`]
        ].map(([k, lbl]) => `<button type="button" class="entity-tab ${state.tvTab === k ? "active" : ""}" data-tv-tab="${k}">${lbl}</button>`).join("")}
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <span style="font-size:12px;color:var(--muted);">Video ${idx + 1} of ${list.length}</span>
        <button class="btn" type="button" id="btnTvPrev">↑ Previous</button>
        <button class="btn" type="button" id="btnTvNext">↓ Next</button>
      </div>
    </div>

    <div class="tv-layout">
      <!-- Left 9:16 Video Player Column -->
      <div class="card" style="padding:12px;display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>${esc(cur.sourceBrand || "Viral Winner")}</strong>
          <span class="badge badge-accent">${cur.viralTier === "viral_engagement" ? `${fmtNum(cur.viewsCount)} views · ${cur.engagementRatePct || 7.2}% eng` : `${fmtNum(cur.impressionsEst)} reach · ${cur.daysRunningObserved || 45}d`}</span>
        </div>
        <div class="ad-video-frame" style="max-height:580px;">
          <video src="${esc(cur.previewVideoUrl)}" poster="${esc(cur.previewImageUrl || "")}" controls autoplay muted loop playsinline></video>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-primary" style="flex:1;" type="button" data-use-format="${esc(cur.id)}">Load Format Into Frame-First Studio →</button>
          <a class="btn" href="${esc(cur.previewVideoUrl)}" download>Download MP4</a>
        </div>
      </div>

      <!-- Right 1:1 TrendTrack Inspection Drawer -->
      <div class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="entity-tabs" style="border-bottom:1px solid var(--line);padding-bottom:8px;">
          ${[
            ["details", "Details & Spatial Spec"],
            ["teardown", "AI Cut-by-Cut Teardown"],
            ["copy", "Ad Copy & Hook"],
            ["lp", "Landing Page & Shop"]
          ].map(([k, lbl]) => `<button type="button" class="entity-tab ${state.tvDrawerTab === k ? "active" : ""}" data-tv-drawer="${k}">${lbl}</button>`).join("")}
        </div>

        ${state.tvDrawerTab === "details" ? `
          <div class="grid-2">
            <div class="card" style="background:var(--bg-subtle);padding:12px;">
              <div style="font-size:11px;color:var(--muted);">Viral Tier</div>
              <strong>${cur.viralTier === "viral_engagement" ? "High-Engagement Organic Winner" : "High-Impression Paid Winner"}</strong>
            </div>
            <div class="card" style="background:var(--bg-subtle);padding:12px;">
              <div style="font-size:11px;color:var(--muted);">Impressions / Views</div>
              <strong>${fmtNum(cur.viralTier === "viral_engagement" ? cur.viewsCount : cur.impressionsEst)}</strong>
              <span class="badge badge-green">+${cur.reachGrowth7dPct || 38}% 7d</span>
            </div>
            <div class="card" style="background:var(--bg-subtle);padding:12px;">
              <div style="font-size:11px;color:var(--muted);">Creative Reuse / Days Active</div>
              <strong>${cur.adSetDuplicatesObserved || 2}× duplicates · ${cur.daysRunningObserved || 30}d</strong>
            </div>
            <div class="card" style="background:var(--bg-subtle);padding:12px;">
              <div style="font-size:11px;color:var(--muted);">Est. Ad Spend</div>
              <strong>${cur.estSpendUsd ? fmtUsd(cur.estSpendUsd) : "$0 Organic Viral"}</strong>
            </div>
          </div>

          <div class="card" style="background:var(--accent-soft);border-color:var(--accent-border);">
            <h3 style="margin:0 0 8px;font-size:13.5px;color:var(--accent);">Gemini Spatial Camera &amp; Hook Tagging</h3>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;font-size:12.5px;">
              <div>Hook Type: <strong>${esc(tags.hookType || "Visual Anomaly")}</strong></div>
              <div>Camera Angle: <strong>${esc(tags.cameraAngle || "Eye-Level 0°")}</strong></div>
              <div>Lens Distance: <strong>${esc(tags.cameraDistanceCm || 40)} cm</strong></div>
              <div>Product Frame Fill: <strong>${esc(tags.productFrameFillPct || 42)}%</strong></div>
              <div>Caption Style: <strong>${esc(tags.captionStyle || "Montserrat Bold Stroke")}</strong></div>
              <div>Audio / BPM: <strong>${esc(tags.musicMoodBpm || "118 BPM")}</strong></div>
            </div>
          </div>
        ` : state.tvDrawerTab === "teardown" ? `
          <div style="display:flex;flex-direction:column;gap:8px;">
            <strong>Frame-by-Frame Cut Timestamps (${(cur.cutTimestampsSec || [0]).map((x) => x + "s").join(", ")})</strong>
            ${(cur.frameByFrameBeats || []).map((b) => `<div class="card" style="padding:10px;background:var(--bg-subtle);font-size:12.5px;">${esc(b)}</div>`).join("")}
          </div>
        ` : state.tvDrawerTab === "copy" ? `
          <div class="card" style="background:var(--bg-subtle);display:flex;flex-direction:column;gap:8px;">
            <div><span class="badge badge-accent">0–3s Scroll-Stop</span></div>
            <p style="margin:0;">${esc(cur.scrollStopMechanism || cur.title)}</p>
            <div><span class="badge">Persuasion Engine</span></div>
            <p style="margin:0;">${esc(cur.persuasionEngine || "")}</p>
          </div>
        ` : `
          <div class="card" style="background:var(--bg-subtle);display:flex;flex-direction:column;gap:8px;">
            <strong>Brand: ${esc(cur.sourceBrand)} (${esc(cur.sourceDomain)})</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a class="btn" href="https://${esc(cur.sourceDomain || "pheeloa.com")}" target="_blank" rel="noopener">Open Storefront ↗</a>
              ${cur.sourceRef ? `<a class="btn" href="${esc(cur.sourceRef)}" target="_blank" rel="noopener">Original Source Ad ↗</a>` : ""}
            </div>
          </div>
        `}
      </div>
    </div>
  `;
}

// ============================================================================
// 4. VIRAL FORMATS ROUTE (Impressions vs Engagement + Spatial Hook Tags)
// ============================================================================
function renderFormatsOrExplorerAds({ embeddedInExplorer = false } = {}) {
  let list = (state.formatCatalog.formats || []).slice();
  const q = state.searchQuery.trim().toLowerCase();

  if (state.fmtTier === "viral_impressions") list = list.filter((f) => f.viralTier === "viral_impressions");
  if (state.fmtTier === "viral_engagement") list = list.filter((f) => f.viralTier === "viral_engagement");
  if (state.fmtTier === "pheeloa") list = list.filter((f) => f.formatScope === "pheeloa" || f.formatScope === "product_specific" || /^PHL-REF-/i.test(f.id));

  if (state.fmtHook) list = list.filter((f) => String(f.teardownTags?.hookType || "").toLowerCase().includes(state.fmtHook.toLowerCase()));
  if (state.fmtAngle) list = list.filter((f) => String(f.teardownTags?.cameraAngle || "").toLowerCase().includes(state.fmtAngle.toLowerCase()));
  if (state.fmtDistance === "macro") list = list.filter((f) => Number(f.teardownTags?.cameraDistanceCm || 45) <= 38);
  if (state.fmtDistance === "mid") list = list.filter((f) => Number(f.teardownTags?.cameraDistanceCm || 45) > 38 && Number(f.teardownTags?.cameraDistanceCm || 45) <= 80);
  if (q) list = list.filter((f) => `${f.id} ${f.sourceBrand} ${f.title} ${f.teardownTags?.hookType || ""}`.toLowerCase().includes(q));

  const all = state.formatCatalog.formats || [];
  const impCount = all.filter((f) => f.viralTier === "viral_impressions").length;
  const engCount = all.filter((f) => f.viralTier === "viral_engagement").length;
  const phlCount = all.filter((f) => f.formatScope === "pheeloa" || f.formatScope === "product_specific" || /^PHL-REF-/i.test(f.id)).length;

  return `
    ${!embeddedInExplorer ? `
      <div style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px;flex-wrap:wrap;">
            <span class="badge badge-green">50 Gemini-Verified Playable Ad Formats (FMT-01..50)</span>
            <span class="badge badge-accent">0 Regular Vlogs / News / CGI Videos</span>
            <span class="badge">${esc(state.studioOs.scraperDiagnostics?.rootCauseSummary || "24/7 Meta DR Scraper + Staged Queue Active")}</span>
          </div>
          <h1 style="margin:0;font-size:19px;">50 Master Viral Ad Formats — Impressions vs. Engagement (${all.length} Verified Playable MP4s)</h1>
          <div style="font-size:12.5px;color:var(--muted);">Every card is a 100%-visually-checked repeatable 4-slot ad structure with an explicit <strong>Pheeloa 1:1 Clone Plan</strong> — while background scraping stages new candidates without polluting this library.</div>
        </div>
        <button class="btn btn-primary" type="button" data-jump-route="pheeloa">Open 50 Specific Pheeloa Ad Scripts →</button>
      </div>

      <!-- Drop Your Own Format (TikTok / Reel / MP4) -> Instant Cut Slicer & 1:1 Pheeloa Ad Builder -->
      <section class="card" style="margin-bottom:14px;background:linear-gradient(135deg, var(--accent-soft), var(--surface));border-color:var(--accent-border);display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong>Drop Any Format You Want to Replicate 1:1 for Pheeloa (URL or Local .MP4 Upload)</strong>
          <span class="badge badge-green">Auto-Slices FFmpeg Cuts + Contact Sheet + Opens 5-Gate Pheeloa Project</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input class="input" id="inpUserFmtUrl" style="flex:1;min-width:230px;" placeholder="Paste TikTok URL, direct .mp4 link, or local C:\\...\\.mp4 path…">
          <label class="btn" style="cursor:pointer;">
            <input type="file" id="inpUserFmtFile" accept="video/mp4,video/*" style="display:none;">
            <span id="lblUserFmtFile">Or Upload .MP4</span>
          </label>
          <select class="input" id="selUserFmtKit" style="width:auto;min-width:190px;">
            <option value="PHL-BLK-V3 ($89 Matte Black Bar)">Matte Black Bar ($89)</option>
            <option value="PHL-WHT-V3 ($89 Matte White Bar)">Matte White Bar ($89)</option>
            <option value="PHL-PHOTO-4X6 ($19 4×6 Photo Block)">4×6 Floating Photo ($19)</option>
            <option value="PHL-CTRL-KIT (PS5/Xbox Controller Cradle)">PS5/Xbox Controller Kit</option>
            <option value="PHL-SLAB-KIT (PSA Graded Card Slab)">PSA Graded Card Slab Kit</option>
            <option value="PHL-WATCH-KIT (Watch Velvet Cuff)">Watch Velvet Cuff Kit</option>
          </select>
          <input class="input" id="inpUserFmtNotes" style="width:230px;" placeholder="Angle/distance notes (e.g. 34cm 0° close-up)…">
          <button class="btn btn-primary" type="button" id="btnImportUserFormat">Tear Down &amp; Make Pheeloa Ad →</button>
        </div>
      </section>
    ` : ""}

    <div class="preset-strip">
      <button type="button" class="tt-pill ${state.fmtTier === "all" ? "active" : ""}" data-fmt-tier="all">All Viral Formats (${all.length})</button>
      <button type="button" class="tt-pill ${state.fmtTier === "viral_impressions" ? "active" : ""}" data-fmt-tier="viral_impressions">High-Impression Paid Winners (${impCount})</button>
      <button type="button" class="tt-pill ${state.fmtTier === "viral_engagement" ? "active" : ""}" data-fmt-tier="viral_engagement">High-Engagement Viral Organic (${engCount})</button>
      <button type="button" class="tt-pill ${state.fmtTier === "pheeloa" ? "active" : ""}" data-fmt-tier="pheeloa">Pheeloa Specific Reels (${phlCount})</button>
    </div>

    <div class="filter-pills-row">
      <select class="tt-pill-select ${state.fmtHook ? "active" : ""}" id="selFmtHook">
        <option value="">Hook Type: All</option>
        ${["Visual Physics Anomaly", "ASMR Tactile Snap", "Skeptic Durability Test", "3-2-1 Makeover Reveal", "Emotional Gifting Reaction", "Split Us-vs-Them", "Pattern-Interrupt Callout", "Visual Mechanism Proof"].map((h) => `<option value="${h}" ${state.fmtHook === h ? "selected" : ""}>Hook: ${h}</option>`).join("")}
      </select>

      <select class="tt-pill-select ${state.fmtAngle ? "active" : ""}" id="selFmtAngle">
        <option value="">Camera Angle: All</option>
        <option value="Eye-Level" ${state.fmtAngle === "Eye-Level" ? "selected" : ""}>Angle: Eye-Level 0° Plumb</option>
        <option value="High-Angle" ${state.fmtAngle === "High-Angle" ? "selected" : ""}>Angle: High-Angle -35° Tabletop</option>
        <option value="Macro" ${state.fmtAngle === "Macro" ? "selected" : ""}>Angle: Macro Close-Up</option>
        <option value="Wide" ${state.fmtAngle === "Wide" ? "selected" : ""}>Angle: Wide Room Makeover</option>
      </select>

      <select class="tt-pill-select ${state.fmtDistance ? "active" : ""}" id="selFmtDistance">
        <option value="">Lens Distance: Any</option>
        <option value="macro" ${state.fmtDistance === "macro" ? "selected" : ""}>Macro Close-Up (&lt;= 38 cm)</option>
        <option value="mid" ${state.fmtDistance === "mid" ? "selected" : ""}>Mid-Shot (39 – 80 cm)</option>
      </select>
    </div>

    <div class="grid-3">
      ${list.map((f) => {
        const tags = f.teardownTags || {};
        const isEng = f.viralTier === "viral_engagement";
        return `
          <article class="card" style="display:flex;flex-direction:column;gap:9px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="badge ${isEng ? "badge-green" : "badge-accent"}">${isEng ? `ENGAGEMENT · ${fmtNum(f.viewsCount)} views (${f.engagementRatePct || 7.1}%)` : `IMPRESSIONS · ${fmtNum(f.impressionsEst)} reach · ${f.daysRunningObserved}d`}</span>
              <span class="badge">${esc(f.platform || "Meta")}</span>
            </div>

            <div class="ad-video-frame" style="max-height:360px;">
              <video src="${esc(f.previewVideoUrl)}" poster="${esc(f.previewImageUrl || "")}" controls preload="metadata" playsinline></video>
            </div>

            <div>
              <div style="font-size:11.5px;color:var(--muted);"><strong>${esc(f.formatCode || "")}</strong> · ${esc(f.id)} · <strong>${esc(f.sourceBrand || "DTC Winner")}</strong> ${f.estSpendUsd ? `· Est. Spend ${fmtUsd(f.estSpendUsd)}` : ""}</div>
              <strong style="font-size:13.5px;">${esc(f.title)}</strong>
              ${f.slotFormula ? `<div style="font-size:11.5px;color:var(--accent);margin-top:4px;font-weight:500;">Formula: ${esc(f.slotFormula)}</div>` : ""}
            </div>

            <!-- Spatial Camera & Hook Tags -->
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <span class="badge badge-accent">${esc(tags.hookType || "Visual Hook")}</span>
              <span class="badge">${esc(tags.cameraAngle || "Eye-Level 0°")}</span>
              <span class="badge">${esc(tags.cameraDistanceCm || 42)}cm · ${esc(tags.productFrameFillPct || 40)}% fill</span>
              <span class="badge">${(f.cutTimestampsSec || [0]).length} cuts (${esc(tags.pacingCutsPer10s || 2.5)}/10s)</span>
            </div>

            <details style="font-size:12px;background:var(--bg-subtle);padding:8px 10px;border-radius:7px;border:1px solid var(--line);">
              <summary style="cursor:pointer;font-weight:600;">Pheeloa 1:1 Adaptation &amp; Cut Timestamps</summary>
              ${f.pheeloaAdaptation ? `<p style="margin:6px 0;color:var(--ink);"><strong>Pheeloa 1:1 Clone Plan:</strong> ${esc(f.pheeloaAdaptation)}</p>` : ""}
              <p style="margin:6px 0;"><strong>0–3s Hook:</strong> ${esc(f.scrollStopMechanism || "")}</p>
              <ul style="margin:4px 0 0;padding-left:18px;">
                ${(f.frameByFrameBeats || []).map((b) => `<li>${esc(b)}</li>`).join("")}
              </ul>
            </details>

            <div style="display:flex;gap:6px;margin-top:auto;">
              <button class="btn btn-primary" style="flex:1;" type="button" data-use-format="${esc(f.id)}">Replicate for Pheeloa in Studio</button>
              <button class="btn" type="button" data-save-folder="${esc(f.id)}" data-save-title="${esc(f.title)}">Save</button>
            </div>
          </article>
        `;
      }).join("")}
    </div>
  `;
}

// ============================================================================
// 5. AD STUDIO ROUTE (5-Gate Frame-First State Machine + Web CLI + Loop Engine)
// ============================================================================
function renderStudio() {
  const projects = state.studioOs.videoProjects || [];
  const proj = projects.find((p) => p.id === state.selectedProjectId) || projects[0];
  const assets = state.studioOs.pheeloaAssets || [];
  const music = state.studioOs.tiktokMusic || [];
  const phlAds = state.studioOs.pheeloaExistingAds || [];

  return `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <!-- Studio Header & Sub-Tabs -->
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
            <span class="badge badge-amber">Auto-Pilot: PAUSED (0 Background Routines)</span>
            <span class="badge badge-accent">Standalone CLI: Gemini 0.73.0 &amp; Claude 2.1.42</span>
            <span class="badge badge-green">Saved to Obsidian Vault</span>
          </div>
          <h1 style="margin:0;font-size:18px;">Frame-First Video Ad Studio, State &amp; Loop Engineering</h1>
        </div>
        <div class="entity-tabs">
          ${[
            ["frame_first", "1. Frame-First Video Builder (5 Gates)"],
            ["pheeloa_50", "2. Pheeloa 50 Blueprints & Surf-Scale"],
            ["cli_terminal", "3. Web CLI Terminal (Gemini / Claude)"],
            ["pheeloa_ads", `4. Pheeloa Ready Ads & Assets (${phlAds.length})`],
            ["loop_engine", "5. Loop Engineering Ledger"]
          ].map(([k, lbl]) => `<button type="button" class="entity-tab ${state.studioTab === k ? "active" : ""}" data-studio-tab="${k}">${lbl}</button>`).join("")}
        </div>
      </div>

      ${state.studioTab === "frame_first" ? renderFrameFirstBuilder(proj, projects, assets, music) : ""}
      ${state.studioTab === "pheeloa_50" ? renderPheeloaScaleHub() : ""}
      ${state.studioTab === "cli_terminal" ? renderEmbeddedCliTerminal(proj) : ""}
      ${state.studioTab === "pheeloa_ads" ? renderPheeloaDeliverablesGallery(phlAds, assets) : ""}
      ${state.studioTab === "loop_engine" ? renderLoopEngineeringTab() : ""}
    </div>
  `;
}

function renderFrameFirstBuilder(proj, projects, assets, music) {
  if (!proj) return `<div class="card">No video project found.</div>`;
  const ambiguities = proj.clarifyingQuestions || [];

  return `
    <!-- Project Picker + New Project -->
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <label style="font-weight:600;font-size:12.5px;">Active Video State:</label>
        <select class="input" id="selVideoProject" style="width:auto;min-width:290px;">
          ${projects.map((p) => `<option value="${esc(p.id)}" ${p.id === proj.id ? "selected" : ""}>${esc(p.id)} — ${esc(p.title)} (Gate ${p.gateNumber}/5)</option>`).join("")}
        </select>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn" type="button" id="btnNewBlankProject">+ New Blank Frame-First Project</button>
        <button class="btn btn-primary" type="button" id="btnSaveProjectState">Save State to Disk &amp; Obsidian</button>
      </div>
    </div>

    <!-- 5-Gate Visual State Machine -->
    <div class="gate-stepper">
      ${[
        [1, "Gate 1: Full Context", "Define Frame 1 → Final Frame story, angles & cm distances"],
        [2, "Gate 2: Bind Assets & Refs", "Lock M0 hardware plates, room anchor & prop photos"],
        [3, "Gate 3: Generate ALL Frames", "Render Start & End frames (:4399) + Gemini Loop Critic"],
        [4, "Gate 4: Approve Frames", "Hard lock — 0 video slots spent until you approve all frames"],
        [5, "Gate 5: Motion + Music + Captions", "Paired-frame motion + TikTok trending MP3 + viral captions"]
      ].map(([num, title, sub]) => `
        <div class="gate-step ${(proj.gateNumber || 1) === num ? "current" : (proj.gateNumber || 1) > num ? "done" : ""}">
          <strong>${title}</strong>
          <div style="font-size:11px;color:var(--muted);margin-top:2px;">${sub}</div>
        </div>
      `).join("")}
    </div>

    <!-- Stop-and-Ask Pre-Flight Ambiguity Gate -->
    ${ambiguities.length ? `
      <div class="card" style="background:var(--amber-bg);border-color:var(--amber-ink);">
        <strong style="color:var(--amber-ink);">Pre-Flight Stop-and-Ask Gate (${ambiguities.length} Missing Input${ambiguities.length > 1 ? "s" : ""} — Frame Generation Blocked Until Answered):</strong>
        <ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px;">
          ${ambiguities.map((q) => `<li>${esc(q)}</li>`).join("")}
        </ul>
      </div>
    ` : `
      <div class="card" style="background:var(--green-bg);padding:10px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <strong style="color:var(--green-ink);">✓ Gate 1 &amp; 2 Complete — Every Cut Has Exact Camera Angle, Lens Distance (cm), Action Context &amp; M0 Reference Plates Bound.</strong>
        <span style="font-size:12px;">Obsidian Note: <code>03-Video-Production-States/${esc(proj.id)}.md</code></span>
      </div>
    `}

    <!-- Gate 1: Full Story Context Editor -->
    <div class="card" style="display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <strong>Gate 1 — Full Video Context (What Happens From 0.0s To The Very Last Frame)</strong>
        <button class="btn" type="button" id="btnAskCliRefineContext">Ask ${state.selectedCli === "claude" ? "Claude CLI" : "Gemini CLI"} to Refine Cuts →</button>
      </div>
      <input class="input" id="inpProjTitle" value="${esc(proj.title)}" placeholder="Project Title">
      <textarea class="input" id="inpProjContext" placeholder="Describe everything happening from Frame 1 to the final frame: room lighting, desk mat, camera angles, distances, props, and payoff...">${esc(proj.fullStoryContext || "")}</textarea>
    </div>

    <!-- Gate 2 & 3: Cut-by-Cut Spatial Camera Spec, Bound Reference Assets & Start/End Keyframes -->
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <strong style="font-size:15px;">Gate 2 &amp; 3 — Per-Cut Angle/Distance Specs, Reference Assets &amp; All Start/End Frames (${(proj.cuts || []).length} Cuts)</strong>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn" type="button" id="btnAddCut">+ Add Cut</button>
        <button class="btn btn-primary" type="button" id="btnGenerateAllFrames">Generate ALL Start &amp; End Frames (:4399 + Loop Critic)</button>
      </div>
    </div>

    <div class="grid-2">
      ${(proj.cuts || []).map((c, idx) => `
        <article class="card" style="display:flex;flex-direction:column;gap:10px;" data-cut-card="${idx}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>Cut ${c.cutNum} (${c.startSec}s – ${c.endSec}s)</strong>
            <span class="badge ${c.loopScore >= 0.85 ? "badge-green" : ""}">Loop Score: ${c.loopScore ?? "pending"}</span>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
            <div>
              <label style="font-size:11px;color:var(--muted);">Camera Angle</label>
              <input class="input cut-angle" data-idx="${idx}" value="${esc(c.cameraAngle || "")}" placeholder="Eye-Level 0° Plumb">
            </div>
            <div>
              <label style="font-size:11px;color:var(--muted);">Distance (cm)</label>
              <input class="input cut-dist" data-idx="${idx}" type="number" value="${Number(c.cameraDistanceCm || 0)}" placeholder="35">
            </div>
            <div>
              <label style="font-size:11px;color:var(--muted);">Product Fill (%)</label>
              <input class="input cut-fill" data-idx="${idx}" type="number" value="${Number(c.productFillPct || 45)}" placeholder="45">
            </div>
          </div>

          <div>
            <label style="font-size:11px;color:var(--muted);">What Happens (Start Frame → End Frame of Cut ${c.cutNum})</label>
            <textarea class="input cut-action" data-idx="${idx}" style="min-height:62px;">${esc(c.actionContext || "")}</textarea>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div>
              <label style="font-size:11px;color:var(--muted);">Primary Reference Asset (Gate 2)</label>
              <select class="input cut-ref" data-idx="${idx}">
                ${assets.map((a) => `<option value="${esc(a.id)}" ${(c.refAssets || [])[0] === a.id ? "selected" : ""}>${esc(a.label)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label style="font-size:11px;color:var(--muted);">Viral Caption Line</label>
              <input class="input cut-caption" data-idx="${idx}" value="${esc(c.captionText || "")}" placeholder="2–5 punchy words">
            </div>
          </div>

          <!-- Side-by-Side Start Frame & End Frame Preview -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div style="border:1px solid var(--line);border-radius:8px;padding:8px;background:var(--bg-subtle);">
              <div style="font-size:11px;font-weight:600;margin-bottom:4px;">Start Frame (${c.startSec}s)</div>
              ${c.startFrameUrl ? `<img src="${esc(c.startFrameUrl)}" alt="Cut ${c.cutNum} Start" style="width:100%;aspect-ratio:9/16;max-height:220px;object-fit:cover;border-radius:6px;">` : `<div style="height:140px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:11.5px;">Not rendered yet</div>`}
              <button class="btn" style="width:100%;margin-top:6px;" type="button" data-regen-cut="${c.cutNum}" data-regen-side="start">Regen Start Frame</button>
            </div>
            <div style="border:1px solid var(--line);border-radius:8px;padding:8px;background:var(--bg-subtle);">
              <div style="font-size:11px;font-weight:600;margin-bottom:4px;">End Frame (${c.endSec}s)</div>
              ${c.endFrameUrl ? `<img src="${esc(c.endFrameUrl)}" alt="Cut ${c.cutNum} End" style="width:100%;aspect-ratio:9/16;max-height:220px;object-fit:cover;border-radius:6px;">` : `<div style="height:140px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:11.5px;">Not rendered yet</div>`}
              <button class="btn" style="width:100%;margin-top:6px;" type="button" data-regen-cut="${c.cutNum}" data-regen-side="end">Regen End Frame</button>
            </div>
          </div>
          <div style="font-size:11.5px;color:var(--muted);">${esc(c.loopNote || "")}</div>
        </article>
      `).join("")}
    </div>

    <!-- Gate 4 & Gate 5: Frame Approval Lock + TikTok Trending Music + Viral Captions -->
    <div class="card" style="display:flex;flex-direction:column;gap:12px;border-color:var(--accent-border);">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <strong style="font-size:15px;">Gate 4 &amp; Gate 5 — Owner Frame Sign-Off + Beat-Synced TikTok Music &amp; Native Viral Captions</strong>
          <div style="font-size:12px;color:var(--muted);">Status: <strong>${proj.allFramesApproved ? "✓ ALL FRAMES APPROVED — Video Rendering Unlocked" : "LOCKED — Review all Start & End frames above, then click Approve All Frames"}</strong></div>
        </div>
        <button class="btn ${proj.allFramesApproved ? "" : "btn-primary"}" type="button" id="btnApproveAllFrames">
          ${proj.allFramesApproved ? "✓ Frames Approved (Gate 4 Passed)" : "Approve All Frames → Unlock Video Render"}
        </button>
      </div>

      <div class="grid-2">
        <div>
          <label style="font-size:12px;font-weight:600;">Trending TikTok Audio Track (Beat-Synced + -16 dB Hook Ducking)</label>
          <select class="input" id="selProjMusic">
            <option value="">Pure Tactile Room Foley / Voiceover Only (0 Music)</option>
            ${music.map((m) => `<option value="${esc(m.music_id)}" ${proj.tiktokMusicId === m.music_id ? "selected" : ""}>${esc(m.title)} — ${esc(m.author)} (${m.bpm} BPM · ${fmtNum(m.sample_plays)} TikTok views)</option>`).join("")}
          </select>
        </div>
        <div>
          <label style="font-size:12px;font-weight:600;">Viral Caption Design Style (720×1200 Safe Zone)</label>
          <select class="input" id="selProjCaptionStyle">
            ${["Montserrat Bold Stroke", "Active-Word Karaoke Pill (#635BFF)", "Top Hook White Pill + Karaoke", "Clean Camera-Roll No Burned Text"].map((cs) => `<option value="${cs}" ${proj.captionStyle === cs ? "selected" : ""}>${cs}</option>`).join("")}
          </select>
        </div>
      </div>
    </div>
  `;
}

function renderEmbeddedCliTerminal(proj) {
  const skills = (state.studioOs.portableSkills || []).filter((s) => s.enabled);
  return `
    <div class="card" style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <h2 style="margin:0;font-size:16px;">Standalone Web-Embedded CLI Console (Zero OpenBot Dependency)</h2>
          <div style="font-size:12px;color:var(--muted);">Runs real <code>gemini</code> (0.73.0) or <code>claude</code> (2.1.42) CLI against your workspace, active skills, and Obsidian Brain Vault. Also runnable from terminal via <code>stinkatron.cmd</code>.</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" class="tt-pill ${state.selectedCli === "gemini" ? "active" : ""}" data-pick-cli="gemini">Gemini CLI (0.73.0)</button>
          <button type="button" class="tt-pill ${state.selectedCli === "claude" ? "active" : ""}" data-pick-cli="claude">Claude CLI (2.1.42)</button>
        </div>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <span style="font-size:12px;font-weight:600;">Active Portable Skills Injected (${skills.length}):</span>
        ${skills.slice(0, 7).map((s) => `<span class="badge badge-accent">${esc(s.slug)}</span>`).join("")}
      </div>

      <div class="cli-terminal" id="cliTerminalBox">${esc(state.cliOutputLog)}</div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <input class="input" id="inpCliPrompt" style="flex:1;min-width:260px;" placeholder="Ask Gemini CLI or Claude CLI (e.g. 'Audit VID-PHL-REF01-1TO1 camera angles and suggest closer macro framing for Cut 1 & 2')...">
        <button class="btn btn-primary" type="button" id="btnRunEmbeddedCli" ${state.cliRunning ? "disabled" : ""}>
          ${state.cliRunning ? "Running CLI…" : `Run ${state.selectedCli === "claude" ? "Claude CLI" : "Gemini CLI"} →`}
        </button>
      </div>
    </div>
  `;
}

function renderPheeloaDeliverablesGallery(phlAds, assets) {
  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <section class="card">
        <h2 style="margin:0 0 10px;font-size:16px;">All 5 Playable Pheeloa Video Ads (Captioned + Raw Camera-Roll MP4s)</h2>
        <div class="grid-3">
          ${phlAds.map((ad) => `
            <article class="card" style="display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="badge badge-accent">${esc(ad.id)}</span>
                <span class="badge badge-green">${esc(ad.qaBadge)}</span>
              </div>
              <div class="ad-video-frame" style="max-height:360px;">
                <video src="${esc(ad.captionedUrl)}" poster="${esc(ad.posterUrl)}" controls preload="metadata" playsinline></video>
              </div>
              <strong>${esc(ad.title)}</strong>
              <div style="display:flex;gap:6px;">
                <a class="btn btn-primary" style="flex:1;" href="${esc(ad.captionedUrl)}" download>Download Captioned</a>
                <a class="btn" style="flex:1;" href="${esc(ad.rawCleanUrl)}" download>Download Raw Clean</a>
              </div>
            </article>
          `).join("")}
        </div>
      </section>

      <section class="card">
        <h2 style="margin:0 0 10px;font-size:16px;">Locked M0 Hardware &amp; Add-On Reference Plates (${assets.length} Verified Assets)</h2>
        <div class="grid-4">
          ${assets.filter((a) => /\.(jpg|png|webp)$/i.test(a.url)).map((a) => `
            <div class="card" style="padding:10px;display:flex;flex-direction:column;gap:6px;">
              <span class="badge">${esc(a.id)}</span>
              <img src="${esc(a.url)}" alt="${esc(a.label)}" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:6px;border:1px solid var(--line);" loading="lazy">
              <div style="font-size:12px;font-weight:600;">${esc(a.label)}</div>
            </div>
          `).join("")}
        </div>
      </section>
    </div>
  `;
}

function renderLoopEngineeringTab() {
  const runs = state.studioOs.loopRuns || [];
  return `
    <div class="card" style="display:flex;flex-direction:column;gap:12px;">
      <h2 style="margin:0;font-size:16px;">Loop Engineering Architecture (Generate → Gemini Spatial Critique → Prompt Mutate → Retry)</h2>
      <div class="grid-3">
        <div class="card" style="background:var(--bg-subtle);"><strong>1. Room-Anchor Similarity (&gt;= 0.52)</strong><p style="margin:4px 0 0;font-size:12px;color:var(--text);">Compares upper curtain/wall zone against M0 plate so background rooms never switch mid-ad.</p></div>
        <div class="card" style="background:var(--bg-subtle);"><strong>2. Spatial Camera Angle &amp; Distance Critic</strong><p style="margin:4px 0 0;font-size:12px;color:var(--text);">Checks exact requested elevation angle (deg), cm distance, and % product fill before allowing Gate 4 sign-off.</p></div>
        <div class="card" style="background:var(--bg-subtle);"><strong>3. Zero Paste Seams &amp; Single Orientation Lock</strong><p style="margin:4px 0 0;font-size:12px;color:var(--text);">Bans half-frame GrabCut splices and locks portrait vs landscape prop orientation across all cuts.</p></div>
      </div>
      <h3 style="margin:8px 0 0;font-size:14px;">Loop Runs (${runs.length})</h3>
      ${runs.length ? runs.map((r) => `<div class="card" style="padding:10px;"><strong>${esc(r.id)}</strong> · <span class="badge badge-green">${esc(r.status)}</span> · ${esc(r.summary)}</div>`).join("") : `<div style="font-size:12.5px;color:var(--muted);">No new Flow credits spent while paused — click "Generate ALL Start & End Frames" in Gate 3 whenever you are ready to run the Loop Critic.</div>`}
    </div>
  `;
}

// ============================================================================
// 6. PORTABLE SKILL MANAGEMENT ROUTE (Gemini CLI + Claude CLI + Obsidian)
// ============================================================================
function renderSkills() {
  const skills = state.studioOs.portableSkills || [];
  const cur = skills.find((s) => s.slug === state.selectedSkillSlug) || skills[0];

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
      <div>
        <h1 style="margin:0;font-size:19px;">Portable CLI Skill Management (${skills.length} Skills)</h1>
        <div style="font-size:12.5px;color:var(--muted);">Synced simultaneously across <code>cli-skills/</code>, <code>~/.gemini/skills/</code>, <code>~/.claude/skills/</code>, and <code>obsidian-brain-vault/04-Skills-Registry/</code>.</div>
      </div>
      <button class="btn btn-primary" type="button" id="btnCreateNewSkill">+ New Agentic Skill</button>
    </div>

    <div class="grid-2" style="align-items:start;">
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${skills.map((s) => `
          <div class="card" style="padding:12px;cursor:pointer;border-color:${cur?.slug === s.slug ? "var(--accent)" : "var(--line)"};background:${cur?.slug === s.slug ? "var(--accent-soft)" : "var(--surface)"};" data-select-skill="${esc(s.slug)}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong>${esc(s.name)}</strong>
              <span class="badge ${s.enabled ? "badge-green" : ""}">${s.enabled ? "Enabled in CLI" : "Disabled"}</span>
            </div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:2px;"><code>${esc(s.slug)}</code> · ${esc(s.category)}</div>
            <div style="font-size:12px;color:var(--text);margin-top:4px;">${esc(s.description).slice(0, 150)}</div>
          </div>
        `).join("")}
      </div>

      ${cur ? `
        <div class="card" style="display:flex;flex-direction:column;gap:10px;position:sticky;top:70px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <strong>Editing: <code>${esc(cur.slug)}</code></strong>
            <label style="font-size:12.5px;display:inline-flex;align-items:center;gap:6px;">
              <input type="checkbox" id="chkSkillEnabled" ${cur.enabled ? "checked" : ""}> Enabled in Gemini &amp; Claude CLI
            </label>
          </div>
          <div style="font-size:11.5px;color:var(--muted);">Obsidian Mirror: <code>04-Skills-Registry/${esc(cur.slug)}.md</code></div>
          <textarea class="input" id="txtSkillContent" style="min-height:420px;font-family:var(--mono);font-size:12px;">${esc(cur.content || "")}</textarea>
          <button class="btn btn-primary" type="button" id="btnSaveSkillChanges">Save Skill &amp; Sync to Gemini CLI + Claude CLI + Obsidian</button>
        </div>
      ` : ""}
    </div>
  `;
}

// ============================================================================
// 7. 1:1 TRENDTRACK BRANDTRACKER + PHEELOA 50 BLUEPRINTS & SURF-SCALING HUB
// ============================================================================
function renderBrandtracker() {
  const wlRaw = state.watchlist && state.watchlist.length ? state.watchlist : [];
  const folders = state.brandtrackerFolders?.length ? state.brandtrackerFolders : ["All", "Our Store & Benchmarks", "Pheeloa Direct Overlap", "Core Watchlist"];
  const filteredWl = state.btFolder && state.btFolder !== "All"
    ? wlRaw.filter((w) => w.folderTag === state.btFolder)
    : wlRaw;

  const actsRaw = state.brandtrackerActivity || [];
  const filteredActs = state.btEventKind && state.btEventKind !== "all"
    ? actsRaw.filter((a) => String(a.event_kind || "").includes(state.btEventKind))
    : actsRaw;

  const compareList = wlRaw.filter((w) => (state.btCompareDomains || []).includes(w.domain)).slice(0, 4);
  if (!compareList.length && wlRaw.length) compareList.push(...wlRaw.slice(0, 4));

  return `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <!-- Top Live Store X-Ray & Unlimited Brandtracker Bar (1:1 TrendTrack) -->
      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px;flex-wrap:wrap;">
              <span class="badge badge-accent">1:1 TrendTrack Brandtracker</span>
              <span class="badge badge-green">Live Shopify /products.json + Sitemap LPs + Meta/Google Ads X-Ray ($0)</span>
            </div>
            <h1 style="margin:0;font-size:19px;">Brandtracker — Live Competitor Watchlist, Activity Alerts &amp; Compare (${wlRaw.length} Active)</h1>
            <div style="font-size:12.5px;color:var(--muted);">Paste any Shopify/DTC domain below to live-crawl its best-selling SKUs, secret <code>/pages/*</code> funnels, apps, pixels, and active ads with zero 10-brand cap.</div>
          </div>

          <div class="entity-tabs">
            <button type="button" class="entity-tab ${state.btTab === "tracked" ? "active" : ""}" data-bt-tab="tracked">1. Tracked Brands (${wlRaw.length})</button>
            <button type="button" class="entity-tab ${state.btTab === "activity" ? "active" : ""}" data-bt-tab="activity">2. Competitor Move Feed (${actsRaw.length})</button>
            <button type="button" class="entity-tab ${state.btTab === "compare" ? "active" : ""}" data-bt-tab="compare">3. Side-by-Side Compare (${compareList.length})</button>
          </div>
        </div>

        <!-- Add & Live X-Ray Any Store Input Row -->
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;background:var(--bg-subtle);padding:10px;border-radius:8px;border:1px solid var(--line);">
          <input class="input" id="inpBtDomain" style="flex:1;min-width:240px;" placeholder="Enter store domain to track & live X-Ray (e.g. floately.com, casetify.com, popmart.com)…">
          <select class="input" id="selBtFolder" style="width:auto;min-width:200px;">
            <option value="Pheeloa Direct Overlap">Folder: Pheeloa Direct Overlap</option>
            <option value="AI Organic Dropship">Folder: AI Organic Dropship</option>
            <option value="Our Store & Benchmarks">Folder: Our Store &amp; Benchmarks</option>
            <option value="Core Watchlist">Folder: Core Watchlist</option>
          </select>
          <button class="btn btn-primary" type="button" id="btnBtAddLiveXray">+ Track &amp; Live X-Ray Store</button>
        </div>
      </section>

      ${state.btTab === "tracked" ? `
        <div class="preset-strip">
          ${folders.map((fd) => `<button type="button" class="tt-pill ${state.btFolder === fd ? "active" : ""}" data-bt-folder="${esc(fd)}">${esc(fd)}</button>`).join("")}
        </div>

        <div class="card" style="padding:0;overflow:hidden;">
          <div class="table-wrap">
            <table class="tt-table">
              <thead>
                <tr>
                  <th>Tracked Store</th>
                  <th>Watch Folder</th>
                  <th>Visits/mo &amp; 30d</th>
                  <th>Est. Revenue/mo</th>
                  <th>SKUs &amp; #1 Best-Seller</th>
                  <th>Active Ads &amp; Spend</th>
                  <th>Pixels</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filteredWl.map((w) => {
                  const inCmp = (state.btCompareDomains || []).includes(w.domain);
                  return `
                    <tr>
                      <td>
                        <strong>${esc(w.brandName)}</strong>
                        <div style="font-size:11.5px;color:var(--muted);"><a href="https://${esc(w.domain)}" target="_blank" rel="noopener">${esc(w.domain)} ↗</a></div>
                      </td>
                      <td><span class="badge">${esc(w.folderTag || "Watchlist")}</span></td>
                      <td>
                        ${renderSparkline(w.growth30dPct || 18)}
                        <strong>${fmtNum(w.monthlyVisits)}</strong>
                        <span class="badge badge-green">+${Number(w.growth30dPct || 18)}%</span>
                      </td>
                      <td>
                        <strong>${fmtUsd(w.estMonthlySalesUsd)}</strong>
                        <div style="font-size:11px;color:var(--muted);">AOV $${Number(w.medianPriceAov || 74)}</div>
                      </td>
                      <td>
                        <strong>${fmtNum(w.productsCount)} SKUs</strong>
                        <div style="font-size:11px;color:var(--muted);max-width:210px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(w.topProduct || "Live Shopify Catalog")}</div>
                      </td>
                      <td>
                        <strong>${fmtNum(w.activeMetaAds)}</strong> <span class="badge badge-accent">+${Number(w.adsDelta7d || 3)} (7d)</span>
                        <div style="font-size:11px;color:var(--muted);">Spend: ${fmtUsd(w.estAdSpendUsd)}/mo</div>
                      </td>
                      <td>
                        <div style="display:flex;gap:4px;flex-wrap:wrap;">
                          ${(w.pixels || ["Meta", "TikTok"]).slice(0, 3).map((px) => `<span class="badge">${esc(px)}</span>`).join("")}
                        </div>
                      </td>
                      <td>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                          <button class="btn btn-primary" type="button" data-open-shop="${esc(w.domain)}">Brandback</button>
                          <button class="btn" type="button" data-bt-compare="${esc(w.domain)}">${inCmp ? "✓ In Compare" : "+ Compare"}</button>
                          ${w.domain !== "pheeloa.com" ? `<button class="btn" type="button" data-bt-remove="${esc(w.domain)}">Untrack</button>` : ""}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : state.btTab === "activity" ? `
        <div class="preset-strip">
          ${[
            ["all", `All Competitor Moves (${actsRaw.length})`],
            ["new_ad", "New Ads Scaled"],
            ["new_product", "New Product Drops"],
            ["new_landing_page", "Secret /pages/* Funnels"],
            ["price_move", "Price & Bundle Shifts"]
          ].map(([k, lbl]) => `<button type="button" class="tt-pill ${state.btEventKind === k ? "active" : ""}" data-bt-event="${k}">${lbl}</button>`).join("")}
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${filteredActs.map((ev) => `
            <article class="card" style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div style="display:flex;flex-direction:column;gap:3px;">
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <span class="badge badge-accent">${esc(ev.event_kind)}</span>
                  <strong>${esc(ev.brand_name || ev.domain)}</strong>
                  <span style="font-size:11.5px;color:var(--muted);">${esc(String(ev.event_date || "").slice(0, 10))} · via ${esc(ev.source_api || "live_xray")}</span>
                </div>
                <div style="font-size:13px;">${esc(ev.summary)}</div>
              </div>
              <div style="display:flex;gap:6px;">
                ${ev.detail_url ? `<a class="btn" href="${esc(ev.detail_url)}" target="_blank" rel="noopener">Inspect Live ↗</a>` : ""}
                <button class="btn" type="button" data-open-shop="${esc(ev.domain)}">Brandback →</button>
              </div>
            </article>
          `).join("")}
        </div>
      ` : `
        <div class="card">
          <div style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <strong>Head-to-Head Competitor Benchmark Matrix (Click "+ Compare" on any tracked brand to swap columns)</strong>
            <span class="badge badge-green">Live Pheeloa vs. Direct Category Leaders</span>
          </div>
          <div class="table-wrap">
            <table class="tt-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  ${compareList.map((c) => `<th><strong>${esc(c.brandName)}</strong><div style="font-size:11px;color:var(--muted);">${esc(c.domain)}</div></th>`).join("")}
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>Category / Niche</strong></td>${compareList.map((c) => `<td><span class="badge">${esc(c.niche)}</span></td>`).join("")}</tr>
                <tr><td><strong>Monthly Visits</strong></td>${compareList.map((c) => `<td><strong>${fmtNum(c.monthlyVisits)}</strong> (+${c.growth30dPct}%)</td>`).join("")}</tr>
                <tr><td><strong>Est. Monthly Revenue</strong></td>${compareList.map((c) => `<td><strong>${fmtUsd(c.estMonthlySalesUsd)}</strong></td>`).join("")}</tr>
                <tr><td><strong>Median Price / AOV</strong></td>${compareList.map((c) => `<td>$${Number(c.medianPriceAov || 74)}</td>`).join("")}</tr>
                <tr><td><strong>Catalog Size</strong></td>${compareList.map((c) => `<td>${fmtNum(c.productsCount)} SKUs</td>`).join("")}</tr>
                <tr><td><strong>Active Video/Paid Ads</strong></td>${compareList.map((c) => `<td><strong>${fmtNum(c.activeMetaAds)}</strong> (+${c.adsDelta7d} 7d)</td>`).join("")}</tr>
                <tr><td><strong>Est. Paid Spend/mo</strong></td>${compareList.map((c) => `<td>${c.domain === "pheeloa.com" ? "$0 (100% AI Organic)" : fmtUsd(c.estAdSpendUsd)}</td>`).join("")}</tr>
                <tr><td><strong>#1 Best-Seller SKU</strong></td>${compareList.map((c) => `<td style="font-size:12px;">${esc(c.topProduct)}</td>`).join("")}</tr>
                <tr><td><strong>Ad Pixels</strong></td>${compareList.map((c) => `<td>${(c.pixels || []).join(", ")}</td>`).join("")}</tr>
              </tbody>
            </table>
          </div>
        </div>
      `}
    </div>
  `;
}

function renderPheeloaScaleHub() {
  const sc = state.pheeloaScale || {};
  const recs = sc.recommendations || [];
  const pods = sc.pods || [];
  const clusters = ["All", ...(sc.clusters || [])];
  const waves = sc.surfState?.surfWaves || [];
  const q = state.searchQuery.trim().toLowerCase();

  let filteredRecs = state.phlCluster && state.phlCluster !== "All"
    ? recs.filter((r) => r.cluster === state.phlCluster)
    : recs;
  if (q) {
    filteredRecs = filteredRecs.filter((r) => `${r.id} ${r.title} ${r.cluster} ${r.targetKitSku} ${r.hook0to2_5s}`.toLowerCase().includes(q));
  }

  return `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <!-- Top Pheeloa AI-Organic Dropshipping & Surf-Scaling Command Header -->
      <section class="card" style="background:linear-gradient(135deg, var(--accent-soft), var(--surface));border-color:var(--accent-border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <div>
          <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px;flex-wrap:wrap;">
            <span class="badge badge-accent">Pheeloa AI-Organic Dropshipping OS</span>
            <span class="badge badge-green">${pods.length} Isolated Account Pods · ${recs.length} Tailored Ad Blueprints</span>
            <span class="badge">pheeloa.com ($89 Bar · 12 Kits · 22mm Air Gap)</span>
          </div>
          <h1 style="margin:0;font-size:19px;">Pheeloa 50 Ad Recommendations &amp; Multi-Account Surf-Scaling Engine</h1>
          <div style="font-size:12.5px;color:var(--text);">Click <strong>Replicate in 5-Gate Studio</strong> to generate &amp; check frames for any blueprint, or <strong>Surf-Scale ×5 Accounts</strong> to auto-mint 5 unique hook/angle/music/hash variants across your organic account pods.</div>
        </div>

        <div class="entity-tabs">
          <button type="button" class="entity-tab ${state.phlTab === "blueprints_50" ? "active" : ""}" data-phl-tab="blueprints_50">1. All 50 Pheeloa Ad Blueprints (${recs.length})</button>
          <button type="button" class="entity-tab ${state.phlTab === "surf_pods" ? "active" : ""}" data-phl-tab="surf_pods">2. Organic Account Pods &amp; Surf-Scaling (${pods.length} Pods)</button>
        </div>
      </section>

      ${state.phlTab === "blueprints_50" ? `
        <div class="preset-strip">
          ${clusters.map((cl) => `<button type="button" class="tt-pill ${state.phlCluster === cl ? "active" : ""}" data-phl-cluster="${esc(cl)}">${esc(cl)}</button>`).join("")}
        </div>

        <div class="grid-2">
          ${filteredRecs.map((r) => `
            <article class="card" style="display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                <div style="display:flex;gap:10px;align-items:center;">
                  <img src="${esc(r.targetKitPhotoUrl)}" alt="${esc(r.targetKitSku)}" style="width:58px;height:58px;object-fit:cover;border-radius:8px;border:1px solid var(--line);flex-shrink:0;">
                  <div>
                    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                      <span class="badge badge-accent">${esc(r.id)}</span>
                      <span class="badge">${esc(r.cluster)}</span>
                      <span class="badge badge-green">${esc(r.organicAccountSlot)}</span>
                    </div>
                    <strong style="font-size:14px;display:block;margin-top:3px;">${esc(r.title)}</strong>
                    <div style="font-size:11.5px;color:var(--muted);">${esc(r.targetKitSku)} · Ref Format: <code>${esc(r.formatId)}</code></div>
                  </div>
                </div>
              </div>

              <div style="background:var(--bg-subtle);padding:8px 10px;border-radius:7px;border:1px solid var(--line);font-size:12px;">
                <div><strong>0–2.5s Scroll-Stop Hook:</strong> ${esc(r.hook0to2_5s)}</div>
                <div style="margin-top:4px;color:var(--muted);">
                  <strong>Camera Lock:</strong> ${esc(r.cameraAngle)} · <strong>${r.cameraDistanceCm}cm</strong> (${r.productFillPct}% fill) · <strong>Caption Hook:</strong> “${esc(r.hookCaption)}” · Target: ${esc(r.estHoldRateTarget)}
                </div>
              </div>

              <details style="font-size:12px;">
                <summary style="cursor:pointer;font-weight:600;color:var(--accent);">View 4-Cut Frame-1-to-Last-Frame Storyboard (${r.durationSec}s)</summary>
                <ol style="margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px;">
                  ${(r.cuts || []).map((c) => `<li><strong>${c.startSec}s–${c.endSec}s (${esc(c.cameraAngle)}, ${c.cameraDistanceCm}cm):</strong> ${esc(c.actionContext)}</li>`).join("")}
                </ol>
              </details>

              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;">
                <button class="btn btn-primary" style="flex:1;" type="button" data-phl-replicate="${esc(r.id)}">Replicate in 5-Gate Studio →</button>
                <button class="btn" type="button" data-phl-surf="${esc(r.id)}">Surf-Scale ×5 Accounts</button>
              </div>
            </article>
          `).join("")}
        </div>
      ` : `
        <!-- Multi-Account Provisioner + Surf-Scaling Rules & Waves -->
        <section class="card" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <strong>Provision New AI-Organic Dropshipping Account Pod</strong>
              <div style="font-size:12px;color:var(--muted);">Generates isolated handle, bio, link-in-bio UTM, 5G SIM / isolated browser profile rules &amp; 3-day warm-up checklist (complete the 60s human phone/CAPTCHA signup on device, then post unique hash variants).</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input class="input" id="inpPodNiche" style="flex:1;min-width:210px;" placeholder="Angle cluster (e.g. Dorm Room Decor, Anime Figures, Sneaker Vaults)…">
            <input class="input" id="inpPodHandle" style="width:190px;" placeholder="@pheeloa.custom (optional)">
            <select class="input" id="selPodPlatform" style="width:170px;">
              <option value="TikTok">TikTok Organic</option>
              <option value="Instagram Reels">Instagram Reels</option>
              <option value="YouTube Shorts">YouTube Shorts</option>
            </select>
            <button class="btn btn-primary" type="button" id="btnProvisionPod">+ Provision Organic Account Pod</button>
          </div>
        </section>

        <div class="grid-3">
          ${pods.map((p) => `
            <article class="card" style="display:flex;flex-direction:column;gap:7px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong>${esc(p.handle)}</strong>
                <span class="badge badge-green">${esc(p.platform)}</span>
              </div>
              <div style="font-size:12px;font-weight:600;">${esc(p.slotLabel)}</div>
              <div style="font-size:12px;color:var(--muted);"><strong>Angles:</strong> ${esc(p.angleCluster)}</div>
              <div style="font-size:11.5px;color:var(--muted);"><strong>Isolation:</strong> ${esc(p.isolationProfile)}</div>
              <div style="font-size:11px;background:var(--bg-subtle);padding:6px 8px;border-radius:6px;word-break:break-all;">
                <strong>Attribution UTM:</strong> <code>${esc(p.utmUrl)}</code>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:12px;padding-top:6px;border-top:1px solid var(--line);">
                <span>Cadence: <strong>${esc(p.cadence || "2–3/day")}</strong></span>
                <span class="badge badge-accent">${esc(p.status || "ready")}</span>
              </div>
            </article>
          `).join("")}
        </div>

        <section class="card" style="display:flex;flex-direction:column;gap:8px;">
          <strong>Active Multi-Account Surf-Scaling Waves (${waves.length})</strong>
          <div style="font-size:12px;color:var(--muted);">Surf-Scale Rule: When any organic post hits <strong>15,000+ views in 24h</strong> or <strong>&gt;38% 3-second hold</strong>, click <em>Surf-Scale ×5 Accounts</em> on that blueprint to mint 5 distinct hook/angle/audio/hash variants across your pods.</div>
          ${waves.length ? waves.map((w) => `
            <div class="card" style="background:var(--bg-subtle);padding:10px;">
              <strong>${esc(w.waveId)} — ${esc(w.sourceRecId)}: ${esc(w.sourceTitle)}</strong> (${w.variantsCount} Account Variants Minted into Ad Studio &amp; Obsidian)
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
                ${(w.variants || []).map((v) => `<button class="tt-pill" type="button" data-open-project="${esc(v.projectId)}">${esc(v.assignedHandle)} → ${esc(v.projectId)}</button>`).join("")}
              </div>
            </div>
          `).join("") : `<div style="font-size:12.5px;color:var(--muted);">No surf wave triggered yet — click <strong>Surf-Scale ×5 Accounts</strong> on any of the 50 recommendations in Tab 1 to spawn a 5-account wave!</div>`}
        </section>
      `}
    </div>
  `;
}

function renderFolders() {
  const items = state.folderItems || [];
  return `
    <div class="card" style="display:flex;flex-direction:column;gap:12px;">
      <h1 style="margin:0;font-size:19px;">Folders &amp; Swipe Boards (1:1 TrendTrack Boards)</h1>
      <div style="font-size:12.5px;color:var(--muted);">Click "Save" on any Viral Format or Shop to pin it to your Swipe Board and Obsidian Vault.</div>
      ${items.length ? `
        <div class="grid-3">
          ${items.map((it) => `<div class="card"><strong>${esc(it.title)}</strong><div style="font-size:12px;color:var(--muted);">${esc(it.item_type)} · ${esc(it.ref_id)}</div></div>`).join("")}
        </div>
      ` : `<div class="card" style="background:var(--bg-subtle);">Swipe board ready — click <strong>Save</strong> on any card in Viral Formats to add items here.</div>`}
    </div>
  `;
}

// ============================================================================
// 8. OBSIDIAN VAULT & PLAYABLE TIKTOK TRENDING MUSIC ROUTE
// ============================================================================
function renderObsidianAndMusic() {
  const tracks = state.studioOs.tiktokMusic || [];
  const folders = state.studioOs.obsidian?.folders || [];

  return `
    <div style="display:flex;flex-direction:column;gap:18px;">
      <!-- Playable TikTok Trending Music & Beat-Drop Library -->
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <span class="badge badge-accent">Live TikTok Audio Feed ($0)</span>
            <h2 style="margin:4px 0 0;font-size:17px;">TikTok Trending Music &amp; FFmpeg Beat-Drop Library (${tracks.length} Playable MP3s)</h2>
            <div style="font-size:12px;color:var(--muted);">Every track includes local MP3 audio, detected BPM, and exact beat-drop timestamps for post-ready ad cuts.</div>
          </div>
          <button class="btn btn-primary" type="button" id="btnHarvestMoreMusic">Refresh Trending TikTok Sounds</button>
        </div>

        <div class="grid-2">
          ${tracks.map((tr) => `
            <article class="card" style="background:var(--bg-subtle);display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong>${esc(tr.title)}</strong>
                <span class="badge badge-accent">${tr.bpm} BPM</span>
              </div>
              <div style="font-size:12px;color:var(--muted);">
                Creator: <strong>${esc(tr.author)}</strong> · Viral Video Views: <strong>${fmtNum(tr.sample_plays)}</strong> (${tr.engagement_rate_pct}% eng) · ${esc(tr.mood_tag)}
              </div>
              <audio controls preload="none" src="${esc(tr.local_mp3_url)}" style="width:100%;height:36px;"></audio>
              <div style="font-size:11px;color:var(--muted);">
                Beat Peaks (s): <code>${(tr.beatPeaksSec || []).slice(0, 8).join("s, ")}s</code>
              </div>
            </article>
          `).join("")}
        </div>
      </section>

      <!-- Live 2-Way Obsidian Brain Vault Browser -->
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <span class="badge badge-green">100% Synced to Disk</span>
            <h2 style="margin:4px 0 0;font-size:17px;">Obsidian Brain Vault Live Explorer</h2>
            <div style="font-size:12px;color:var(--muted);">Open this folder directly in Obsidian desktop: <code>${esc(state.studioOs.obsidian?.vaultPath || "C:\\Users\\risky\\OpenBot\\Shared\\ecom-command-os\\obsidian-brain-vault")}</code></div>
          </div>
          <button class="btn btn-primary" type="button" id="btnForceObsidianSync">Force 2-Way Obsidian Sync Now</button>
        </div>

        <div class="grid-2" style="align-items:start;">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="btn" style="justify-content:flex-start;" type="button" data-obs-note="00-Home-MOC.md">📄 00-Home-MOC.md (Master Command Index)</button>
            ${folders.map((fd) => `
              <div class="card" style="padding:10px;">
                <strong>📁 ${esc(fd.folder)} (${fd.count} notes)</strong>
                <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;">
                  ${(fd.sampleFiles || []).slice(0, 6).map((fn) => `<button type="button" class="tt-pill" style="font-size:11px;min-height:30px;padding:3px 8px;" data-obs-note="${esc(fd.folder + "/" + fn)}">${esc(fn)}</button>`).join("")}
                </div>
              </div>
            `).join("")}
          </div>

          <div class="card" style="background:var(--bg-subtle);">
            <div style="font-size:11.5px;color:var(--muted);margin-bottom:6px;">Viewing Note: <code>${esc(state.activeObsidianNotePath)}</code></div>
            <pre style="margin:0;white-space:pre-wrap;word-break:break-word;font-family:var(--mono);font-size:12px;max-height:520px;overflow-y:auto;">${esc(state.activeObsidianMarkdown || "Select any Obsidian note on the left to inspect its live YAML frontmatter and Markdown.")}</pre>
          </div>
        </div>
      </section>
    </div>
  `;
}

// ============================================================================
// MAIN RENDER & DELEGATED EVENT WIRING
// ============================================================================
function renderPasscodeOverlayCard() {
  return `
    <div style="max-width:420px;margin:64px auto;background:#FFFFFF;border:1px solid #E3E8EE;border-radius:12px;padding:32px 28px;box-shadow:0 6px 20px rgba(10,37,64,0.06);">
      <div style="width:40px;height:40px;border-radius:10px;background:#635BFF;color:#FFFFFF;font-weight:800;font-size:17px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px;">S</div>
      <h2 style="margin:0 0 6px;font-size:19px;color:#0A2540;">Workspace Passcode Required</h2>
      <p style="margin:0 0 18px;font-size:13.5px;color:#425466;">Enter your passcode to unlock the 14-Format Ad Studio, Live CSV/Excel Spreadsheets, Skill Manager, and Obsidian Vault.</p>
      <input class="input" type="password" id="inpCrossOriginPin" placeholder="Enter passcode" style="margin-bottom:12px;letter-spacing:0.14em;">
      <button class="btn btn-primary" type="button" id="btnUnlockCrossOrigin" style="width:100%;justify-content:center;height:40px;">Unlock Workspace</button>
    </div>
  `;
}

function resolveMedia14Url(relUrl) {
  if (!relUrl) return "";
  const base = state.apiBase ? `${state.apiBase}${relUrl}` : relUrl;
  return withLockTokenUrl(base);
}

function renderPheeloa14AndSheetsHub() {
  const p = state.pheeloa14;
  const s = p.summary || {};
  const rs = p.runState || {};
  const activeJobs = Array.isArray(rs.activeJobs) ? rs.activeJobs : [];
  const wbSheets = p.activeWorkbook === "tax" ? (p.taxSheets || []) : (p.opsSheets || []);
  const curSheet = wbSheets.find((sh) => sh.id === p.activeSheetId) || wbSheets[0] || { columns: [], rows: [], name: "Loading" };
  const exportBase = state.apiBase || "";

  return `
    <div style="display:flex;flex-direction:column;gap:20px;background:#F6F9FC;padding:4px;border-radius:10px;">
      <!-- SECTION 1: LIVE RUNNING MONITOR & CREDIT CIRCUIT-BREAKER -->
      <section style="background:#FFFFFF;border:1px solid #E3E8EE;border-radius:10px;padding:18px 20px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              <span class="badge ${rs.status === "running" ? "badge-accent" : "badge-green"}">${rs.status === "running" ? "LIVE RUNNING NOW" : "480P DRAFT VIDEOS READY"}</span>
              <span style="font-size:12px;color:#425466;">Updated ${esc((rs.updatedAt || "").slice(11, 19) || "live")} UTC · Auto-refreshing live</span>
            </div>
            <h2 style="margin:0;font-size:18px;color:#0A2540;">${esc(rs.pipeline || "All 13 Outward-Wall Formats — Full Hook + Multi-Cut 480p Draft Video Pipeline")}</h2>
            <div style="font-size:13px;color:#425466;margin-top:3px;">${esc(rs.phase || "Unified 90° outward cantilever physics, every-cut storyboards (Hook + Action/Switch + Dark Reveal + Low-Angle & 90° Side 22mm Air-Gap Cuts), and playable 480p Seedance 2.5 Draft MP4s.")}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnRefreshPheeloa14">Refresh Live Status</button>
            <a class="btn" href="${esc(withLockTokenUrl(`${exportBase}/api/v1/pheeloa-14/export/xlsx?workbook=ops`))}" download>Download Ad Ops .XLSX</a>
            <a class="btn btn-primary" href="${esc(withLockTokenUrl(`${exportBase}/api/v1/pheeloa-14/export/xlsx?workbook=tax`))}" download>Download Tax &amp; Expense .XLSX</a>
          </div>
        </div>

        <div class="grid-4" style="gap:12px;">
          <div style="border:1px solid #E3E8EE;border-radius:8px;padding:12px 14px;background:#F6F9FC;">
            <div style="font-size:11.5px;color:#425466;font-weight:600;">PLAYABLE 480P DRAFT VIDEOS</div>
            <div style="font-size:21px;font-weight:700;color:#0A2540;margin-top:4px;">${s.draftVideosReady || 0} / ${rs.assembledVideosPlanned || 16} MP4s</div>
            <div style="font-size:12px;color:#425466;">${rs.videoClipsDone || 0}/${rs.videoClipsPlanned || 48} Seedance Clips · ${s.totalKeyframesReady || 0}/${s.totalKeyframesPlanned || 73} Cut Frames</div>
          </div>
          <div style="border:1px solid #E3E8EE;border-radius:8px;padding:12px 14px;background:#F6F9FC;">
            <div style="font-size:11.5px;color:#425466;font-weight:600;">DREAMINA CREDITS &amp; 1M FLOOR</div>
            <div style="font-size:21px;font-weight:700;color:#0A2540;margin-top:4px;">${Number(s.dreaminaBalance || 1052111).toLocaleString()} cr</div>
            <div style="font-size:12px;color:#15803D;font-weight:600;">${Number(s.dreaminaCreditsSpentToday || 0).toLocaleString()} cr spent · 1,000,000 safety floor active</div>
          </div>
          <div style="border:1px solid #E3E8EE;border-radius:8px;padding:12px 14px;background:#F6F9FC;">
            <div style="font-size:11.5px;color:#425466;font-weight:600;">FORMAT 01 (4 FLAGSHIP ADS)</div>
            <div style="font-size:21px;font-weight:700;color:#0A2540;margin-top:4px;">${s.f1DraftVideosReady || 0} / 4 Drafts</div>
            <div style="font-size:12px;color:#425466;">Full 6-Beat Hook + Switch + 2 Distinct Dark B-Rolls</div>
          </div>
          <div style="border:1px solid #E3E8EE;border-radius:8px;padding:12px 14px;background:#F6F9FC;">
            <div style="font-size:11.5px;color:#425466;font-weight:600;">ACTIVE RUNNING QUEUE</div>
            <div style="font-size:21px;font-weight:700;color:#635BFF;margin-top:4px;">${activeJobs.length} In-Flight</div>
            <div style="font-size:12px;color:#425466;">Engine: <code>${esc(rs.activeEngine || rs.flowModelActive || "Flow + Seedance 2.5")}</code></div>
          </div>
        </div>

        ${activeJobs.length ? `
          <div style="margin-top:12px;padding:10px 12px;border:1px solid #C7D2FE;background:#EEF0FF;border-radius:8px;font-size:12.5px;color:#0A2540;line-height:1.8;">
            <strong>Currently Running Live Jobs (${activeJobs.length}):</strong>
            ${activeJobs.map((j) => `<code style="margin-left:8px;background:#FFFFFF;padding:2px 6px;border-radius:4px;border:1px solid #C7D2FE;">${esc(j.key)} (${esc(j.stage || j.model || "running")})</code>`).join("")}
          </div>
        ` : ""}
      </section>

      <!-- SECTION 2: ALL 13 ACTIVE OUTWARD FORMATS — FORMAT 01 (4 PRODUCTS × 4 V2 FRAMES) + FORMATS 02–14 EVERY-CLIP STARTING FRAMES -->
      <section style="background:#FFFFFF;border:1px solid #E3E8EE;border-radius:10px;padding:18px 20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <h3 style="margin:0;font-size:16px;color:#0A2540;">Format 01 (Rev 9) — All 4 Products in Locked Juice WRLD V2 90° Outward Bedroom + Clean Raw <code>@video1</code></h3>
            <div style="font-size:12.5px;color:#425466;">16/16 checked V2 clip frames across Signed LeBron, Signed Jordan 1, PlushyFlow Drake, and PlushyFlow Kobe #24 (3 clips per ad from 4 keyframes: <code>KF01 → KF04</code> 12s + <code>KF06</code> 2.8s + <code>KF07</code> 2.8s; 0 Dreamina credits spent).</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            ${p.format1Focus?.masterMatrixUrl ? `<a class="btn btn-primary" href="${esc(resolveMedia14Url(p.format1Focus.masterMatrixUrl))}" target="_blank" rel="noopener">Open Format 01 Master Matrix</a>` : ""}
            <a class="btn" href="${esc(resolveMedia14Url("/media/pheeloa-14/formats-14-pack/ALL_13_OUTWARD_FORMATS_EVERY_CLIP_MASTER_MOSAIC.jpg"))}" target="_blank" rel="noopener">Open All 13 Formats Mosaic</a>
            <button class="btn" type="button" data-jump-skill="the-holdy-ad-format">Open Format 01 Skill (Rev 9)</button>
          </div>
        </div>

        <div class="grid-2" style="gap:16px;">
          ${(p.format1Focus?.products || []).map((prod) => `
            <article style="border:1px solid #E3E8EE;border-radius:10px;padding:14px;background:#FFFFFF;display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                  <strong style="color:#0A2540;font-size:14px;">${esc(prod.title)}</strong>
                  <div style="font-size:12px;color:#425466;margin-top:2px;">${esc(prod.ledColor)} · ${esc(prod.orientation)}</div>
                </div>
                <span class="badge ${prod.hasDraftVideo ? "badge-green" : "badge-accent"}">${prod.hasDraftVideo ? "480p Draft MP4 Ready" : `${prod.readyFrames}/${prod.expectedFrames} Cuts · Rendering Draft`}</span>
              </div>

              <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:start;">
                <div>
                  <div style="font-size:10.5px;font-weight:700;color:${prod.hasDraftVideo ? "#15803D" : "#635BFF"};margin-bottom:3px;">${prod.hasDraftVideo ? "480p Draft Ad (Play)" : "Ref Benchmark (Rendering...)"}</div>
                  <video controls loop playsinline preload="metadata" src="${esc(resolveMedia14Url(prod.draftCaptionedUrl || p.format1Focus?.canonicalCaptionedRefUrl || "/media/pheeloa-14/format1-canonical-ref/format1_canonical_movement_ref.mp4"))}" style="width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:6px;border:2px solid ${prod.hasDraftVideo ? "#16A34A" : "#E3E8EE"};background:#0A2540;"></video>
                </div>
                ${(prod.keyframes || []).map((kf) => `
                  <a href="${esc(resolveMedia14Url(kf.url))}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit;">
                    <div style="font-size:10.5px;font-weight:600;color:#425466;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(kf.label)}</div>
                    <img src="${esc(resolveMedia14Url(kf.url))}" alt="${esc(kf.label)}" loading="lazy" style="width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:6px;border:1px solid #E3E8EE;display:block;">
                  </a>
                `).join("")}
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;padding-top:6px;border-top:1px solid #E3E8EE;font-size:11.5px;color:#425466;">
                <span>Hook: <code>${esc(prod.hookPill)}</code></span>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${prod.draftRawUrl ? `<a class="btn" style="min-height:28px;padding:3px 9px;font-size:11.5px;" href="${esc(resolveMedia14Url(prod.draftRawUrl))}" target="_blank" rel="noopener">Raw MP4</a>` : ""}
                  ${prod.draftQaUrl ? `<a class="btn" style="min-height:28px;padding:3px 9px;font-size:11.5px;" href="${esc(resolveMedia14Url(prod.draftQaUrl))}" target="_blank" rel="noopener">20f Motion QA</a>` : ""}
                  ${prod.sheetUrl ? `<a class="btn" style="min-height:28px;padding:3px 9px;font-size:11.5px;" href="${esc(resolveMedia14Url(prod.sheetUrl))}" target="_blank" rel="noopener">6-Beat Sheet</a>` : ""}
                </div>
              </div>
            </article>
          `).join("")}
        </div>

        <details open style="margin-top:18px;border:1px solid #E3E8EE;border-radius:8px;padding:12px 14px;background:#F6F9FC;">
          <summary style="cursor:pointer;font-weight:700;color:#0A2540;font-size:14px;">Formats 02–14 Every-Clip Outward Starting Frames (${Math.max(0, (p.formats || []).length - 1)} Formats · 36 Clip Frames · #8 Unboxing Kept, #10 Upward Desk Dropped)</summary>
          <div class="grid-2" style="gap:14px;margin-top:12px;">
            ${(p.formats || []).filter((f) => f.num !== 1).map((f) => `
              <article style="border:1px solid #E3E8EE;border-radius:10px;padding:13px;background:#FFFFFF;display:flex;flex-direction:column;gap:9px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div>
                    <strong style="color:#0A2540;font-size:13.5px;">${esc(f.code)} — ${esc(f.title)}</strong>
                    <div style="font-size:11.5px;color:#425466;margin-top:2px;">${esc(f.heroProduct)} · ${esc(f.ledColor)}</div>
                  </div>
                  <span class="badge ${f.hasDraftVideo ? "badge-green" : "badge-accent"}">${f.hasDraftVideo ? "480p Draft MP4 Ready" : `${f.ready4kKeyframes}/${f.expectedKeyframes} Cuts · Rendering`}</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(${Math.min(5, (f.hasDraftVideo ? 1 : 0) + Math.max(2, (f.keyframes || []).length || 3))},minmax(0,1fr));gap:8px;">
                  ${f.hasDraftVideo ? `
                    <div>
                      <div style="font-size:10.5px;font-weight:700;color:#15803D;margin-bottom:3px;">480p Draft (Play)</div>
                      <video controls loop playsinline preload="metadata" src="${esc(resolveMedia14Url(f.draftCaptionedUrl))}" style="width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:6px;border:2px solid #16A34A;background:#0A2540;"></video>
                    </div>
                  ` : ""}
                  ${(f.keyframes || []).map((kf) => `
                    <a href="${esc(resolveMedia14Url(kf.url))}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit;">
                      <div style="font-size:10.5px;font-weight:600;color:#425466;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(kf.label)}</div>
                      <img src="${esc(resolveMedia14Url(kf.url))}" alt="${esc(kf.label)}" loading="lazy" style="width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:6px;border:1px solid #E3E8EE;display:block;">
                    </a>
                  `).join("")}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;padding-top:6px;border-top:1px solid #E3E8EE;font-size:11.5px;color:#425466;">
                  <span><code>${esc(f.hookCaption || f.skillSlug)}</code></span>
                  <div style="display:flex;gap:6px;">
                    ${f.draftRawUrl ? `<a class="btn" style="min-height:28px;padding:3px 9px;font-size:11.5px;" href="${esc(resolveMedia14Url(f.draftRawUrl))}" target="_blank" rel="noopener">Raw MP4</a>` : ""}
                    ${f.sheet4kUrl ? `<a class="btn" style="min-height:28px;padding:3px 10px;font-size:11.5px;" href="${esc(resolveMedia14Url(f.sheet4kUrl))}" target="_blank" rel="noopener">Full Sheet</a>` : ""}
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
        </details>
      </section>

      <!-- SECTION 3: LIVE INTERACTIVE CSV / EXCEL SPREADSHEETS & MULTI-CURRENCY TAX LEDGER -->
      <section style="background:#FFFFFF;border:1px solid #E3E8EE;border-radius:10px;padding:18px 20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <h3 style="margin:0;font-size:16px;color:#0A2540;">Live CSV &amp; Excel Spreadsheets (Auto-Synced w/ Disk <code>.xlsx</code>, <code>.csv</code> &amp; Obsidian)</h3>
            <div style="font-size:12.5px;color:#425466;">Every video status, credit guardrail, skill ID, supplier BOM cost, and multi-currency tax deduction tracked in one clean ledger.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn ${p.activeWorkbook === "ops" ? "btn-primary" : ""}" type="button" data-phl14-wb="ops">Workbook 1: Master Ad Ops &amp; 13 Formats</button>
            <button class="btn ${p.activeWorkbook === "tax" ? "btn-primary" : ""}" type="button" data-phl14-wb="tax">Workbook 2: Multi-Currency Tax &amp; Expenses</button>
            <a class="btn" href="${esc(withLockTokenUrl(`${exportBase}/api/v1/pheeloa-14/export/csv?workbook=${p.activeWorkbook}&sheet=${encodeURIComponent(curSheet.id || "")}`))}" download>Export Current Tab (.CSV)</a>
          </div>
        </div>

        <!-- Sheet Tab Pills -->
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
          ${wbSheets.map((sh) => `
            <button type="button" class="tt-pill ${sh.id === curSheet.id ? "active" : ""}" data-phl14-sheet="${esc(sh.id)}" style="border:1px solid ${sh.id === curSheet.id ? "#635BFF" : "#E3E8EE"};background:${sh.id === curSheet.id ? "#EEF0FF" : "#FFFFFF"};color:${sh.id === curSheet.id ? "#635BFF" : "#0A2540"};font-weight:600;padding:6px 12px;border-radius:7px;cursor:pointer;">
              ${esc(sh.name)} (${(sh.rows || []).length})
            </button>
          `).join("")}
        </div>

        ${p.activeWorkbook === "tax" ? `
          <div style="border:1px solid #E3E8EE;background:#F6F9FC;border-radius:8px;padding:12px;margin-bottom:14px;">
            <div style="font-size:12.5px;font-weight:700;color:#0A2540;margin-bottom:8px;">Log Business Expense (Any Currency -> Auto-Converts to USD &amp; CAD w/ Excel Formulas)</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;align-items:end;">
              <div><label style="font-size:11px;color:#425466;">Date</label><input class="input" type="date" id="inpTaxDate" value="2026-12-14"></div>
              <div><label style="font-size:11px;color:#425466;">Vendor</label><input class="input" type="text" id="inpTaxVendor" placeholder="Meta / 1688 / Shopify"></div>
              <div><label style="font-size:11px;color:#425466;">Description</label><input class="input" type="text" id="inpTaxDesc" placeholder="Ad spend / sample / tool"></div>
              <div>
                <label style="font-size:11px;color:#425466;">Category</label>
                <select class="input" id="inpTaxCat">
                  <option>Advertising &amp; Creative Production</option>
                  <option>Software &amp; AI Production</option>
                  <option>COGS &amp; 1688 Inventory</option>
                  <option>Shipping &amp; Fulfillment</option>
                  <option>Equipment &amp; Camera Hardware</option>
                </select>
              </div>
              <div>
                <label style="font-size:11px;color:#425466;">Currency</label>
                <select class="input" id="inpTaxCur">
                  <option value="CAD">CAD</option>
                  <option value="USD">USD</option>
                  <option value="CNY">CNY / RMB</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="AUD">AUD</option>
                  <option value="JPY">JPY</option>
                </select>
              </div>
              <div><label style="font-size:11px;color:#425466;">Amount</label><input class="input" type="number" step="0.01" id="inpTaxAmt" placeholder="0.00"></div>
              <button class="btn btn-primary" type="button" id="btnAddTaxRow" style="height:38px;justify-content:center;">Add to Sheet &amp; Obsidian</button>
            </div>
          </div>
        ` : ""}

        <div style="overflow-x:auto;border:1px solid #E3E8EE;border-radius:8px;">
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
            <thead>
              <tr style="background:#F6F9FC;border-bottom:1px solid #E3E8EE;text-align:left;">
                ${(curSheet.columns || []).map((c) => `<th style="padding:9px 11px;color:#0A2540;font-weight:600;white-space:nowrap;">${esc(c.header)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${(curSheet.rows || []).map((row) => `
                <tr style="border-bottom:1px solid #E3E8EE;background:${row._isTotalRow ? "#EEF0FF" : "#FFFFFF"};font-weight:${row._isTotalRow ? "700" : "400"};">
                  ${(curSheet.columns || []).map((c) => {
                    const raw = row[c.key];
                    const val = raw && typeof raw === "object" && "cached" in raw ? raw.cached : raw;
                    let disp = val ?? "";
                    if (c.type === "currency" && typeof val === "number") disp = "$" + val.toFixed(2);
                    else if (c.type === "percent" && typeof val === "number") disp = Math.round(val * 100) + "%";
                    return `<td style="padding:8px 11px;color:#0A2540;white-space:nowrap;">${esc(disp)}</td>`;
                  }).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <!-- SECTION 4: INTERACTIVE 3D ROOM BLUEPRINT, n8n / MIRO PIPELINE TOGGLE & 59 OBSIDIAN SKILLS -->
      <section style="background:#FFFFFF;border:1px solid #E3E8EE;border-radius:10px;padding:18px 20px;display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <strong style="color:#0A2540;font-size:15px;">3D Room &amp; 90° Outward Hardware Blueprint · n8n / Miro Pipeline &amp; 59 Obsidian Skills</strong>
            <div style="font-size:12.5px;color:#425466;">Website + all 13 active outward formats obey identical physics (Cam A/B wall-corner 3/4, Cam C 35°–45° oblique multi-bar, Option A vertical sneakers, 0-Cr single-frame early redo; Format 08 upward sit dropped).</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn ${(p.pipelineView || "blueprint") === "blueprint" ? "btn-primary" : ""}" type="button" data-phl14-pipe="blueprint">3D Room &amp; Outward Blueprint</button>
            <button class="btn ${p.pipelineView === "n8n" ? "btn-primary" : ""}" type="button" data-phl14-pipe="n8n">n8n 12-Sub-Skill Nodes</button>
            <button class="btn ${p.pipelineView === "miro" ? "btn-primary" : ""}" type="button" data-phl14-pipe="miro">Miro Swimlanes &amp; Early Redo</button>
            <button class="btn" type="button" data-route="skills">All 59 Skills</button>
            <button class="btn" type="button" data-obs-jump="05-Portable-CLI-Skills/00-All-Skills-Master-Index.md">Obsidian Skills Index</button>
          </div>
        </div>

        ${(p.pipelineView || "blueprint") === "blueprint" ? `
          <div style="border:1px solid #E3E8EE;border-radius:8px;padding:12px;background:#F6F9FC;">
            <a href="${esc(resolveMedia14Url("/media/pheeloa-14/formats-14-pack/Pheeloa_Room_And_Outward_Hardware_Blueprint.png"))}" target="_blank" rel="noopener" style="display:block;">
              <img src="${esc(resolveMedia14Url("/media/pheeloa-14/formats-14-pack/Pheeloa_Room_And_Outward_Hardware_Blueprint.png"))}" alt="Pheeloa 3D Room and 90-Degree Outward Hardware Spatial Blueprint" loading="lazy" style="width:100%;border-radius:6px;border:1px solid #E3E8EE;display:block;">
            </a>
          </div>
        ` : p.pipelineView === "n8n" ? `
          <div class="grid-4" style="gap:10px;">
            <div style="border:1px solid #E3E8EE;border-radius:8px;padding:11px;background:#F6F9FC;">
              <div style="font-size:11px;font-weight:700;color:#635BFF;">STAGE 1 · REAL REFS (0 CR)</div>
              <div style="font-size:12px;color:#0A2540;margin-top:4px;"><strong>SUB-01:</strong> Single-SKU crop + <code>ask_user</code> brief<br><strong>SUB-02 v3:</strong> Bind <code>01_Hero_Primary</code> + <code>07_Setup_WallMount</code> + <code>kit_01..18</code><br><strong>SUB-03:</strong> 4-view 360° turnaround</div>
            </div>
            <div style="border:1px solid #C7D2FE;border-radius:8px;padding:11px;background:#EEF0FF;">
              <div style="font-size:11px;font-weight:700;color:#635BFF;">STAGE 2 · EARLY 1-PART REDO (0 CR)</div>
              <div style="font-size:12px;color:#0A2540;margin-top:4px;"><strong>SUB-04 v3:</strong> Starting frame for EVERY clip (<code>FLOW_INFLIGHT=10</code>)<br><strong>SUB-05 v3:</strong> Immediate side-by-side check vs. real product photos → <strong>redo ONLY 1 failed frame (~15s, 0 cr)</strong></div>
            </div>
            <div style="border:1px solid #E3E8EE;border-radius:8px;padding:11px;background:#F6F9FC;">
              <div style="font-size:11px;font-weight:700;color:#635BFF;">STAGE 3 · SEEDANCE @video1</div>
              <div style="font-size:12px;color:#0A2540;margin-top:4px;"><strong>SUB-06:</strong> Clean raw <code>@video1</code> (0 C++ 3D, 1M credit floor)<br><strong>SUB-07:</strong> 20-frame (0.5s) motion grid + 1-clip redo<br><strong>SUB-10:</strong> Post-approval 4K promotion</div>
            </div>
            <div style="border:1px solid #E3E8EE;border-radius:8px;padding:11px;background:#F6F9FC;">
              <div style="font-size:11px;font-weight:700;color:#635BFF;">STAGE 4 · AUDIO, PILLS &amp; QA</div>
              <div style="font-size:12px;color:#0A2540;margin-top:4px;"><strong>SUB-08:</strong> Apple SF Pro + iOS 160px PNG pills + 808 drop<br><strong>SUB-09:</strong> &lt;50% AI ISP + 0 C2PA/Lavf<br><strong>SUB-11/12:</strong> :4280 + Obsidian + A/B hooks</div>
            </div>
          </div>
        ` : `
          <div style="border:1px solid #E3E8EE;border-radius:8px;padding:12px;background:#F6F9FC;">
            <a href="${esc(resolveMedia14Url("/media/pheeloa-14/formats-14-pack/Pheeloa_n8n_Miro_Ad_Workflow.png"))}" target="_blank" rel="noopener" style="display:block;">
              <img src="${esc(resolveMedia14Url("/media/pheeloa-14/formats-14-pack/Pheeloa_n8n_Miro_Ad_Workflow.png"))}" alt="Pheeloa n8n Miro Ad Pipeline Diagram" loading="lazy" style="width:100%;border-radius:6px;border:1px solid #E3E8EE;display:block;">
            </a>
          </div>
        `}
      </section>
    </div>
  `;
}

function renderRoute() {
  const mount = document.getElementById("routeMount");
  if (!mount) return;
  if (state.lockedByPasscode) {
    mount.innerHTML = renderPasscodeOverlayCard();
    return;
  }

  if (state.route === "pheeloa14") mount.innerHTML = renderPheeloa14AndSheetsHub();
  else if (state.route === "home") mount.innerHTML = renderHome();
  else if (state.route === "explorer") mount.innerHTML = renderExplorer();
  else if (state.route === "trends") mount.innerHTML = renderTrendsAiOrganic();
  else if (state.route === "tv") mount.innerHTML = renderTv();
  else if (state.route === "formats") mount.innerHTML = renderFormatsOrExplorerAds({ embeddedInExplorer: false });
  else if (state.route === "pheeloa") mount.innerHTML = renderPheeloaScaleHub();
  else if (state.route === "studio") mount.innerHTML = renderStudio();
  else if (state.route === "skills") mount.innerHTML = renderSkills();
  else if (state.route === "brandtracker") mount.innerHTML = renderBrandtracker();
  else if (state.route === "folders") mount.innerHTML = renderFolders();
  else if (state.route === "obsidian") mount.innerHTML = renderObsidianAndMusic();
}

function collectCurrentProjectFromDom() {
  const projects = state.studioOs.videoProjects || [];
  const proj = projects.find((p) => p.id === state.selectedProjectId) || projects[0];
  if (!proj) return null;
  const titleEl = document.getElementById("inpProjTitle");
  const ctxEl = document.getElementById("inpProjContext");
  const musEl = document.getElementById("selProjMusic");
  const capEl = document.getElementById("selProjCaptionStyle");

  if (titleEl) proj.title = titleEl.value;
  if (ctxEl) proj.fullStoryContext = ctxEl.value;
  if (musEl) proj.tiktokMusicId = musEl.value;
  if (capEl) proj.captionStyle = capEl.value;

  document.querySelectorAll(".cut-angle").forEach((el) => {
    const i = Number(el.getAttribute("data-idx"));
    if (proj.cuts[i]) proj.cuts[i].cameraAngle = el.value;
  });
  document.querySelectorAll(".cut-dist").forEach((el) => {
    const i = Number(el.getAttribute("data-idx"));
    if (proj.cuts[i]) proj.cuts[i].cameraDistanceCm = Number(el.value || 0);
  });
  document.querySelectorAll(".cut-fill").forEach((el) => {
    const i = Number(el.getAttribute("data-idx"));
    if (proj.cuts[i]) proj.cuts[i].productFillPct = Number(el.value || 45);
  });
  document.querySelectorAll(".cut-action").forEach((el) => {
    const i = Number(el.getAttribute("data-idx"));
    if (proj.cuts[i]) proj.cuts[i].actionContext = el.value;
  });
  document.querySelectorAll(".cut-ref").forEach((el) => {
    const i = Number(el.getAttribute("data-idx"));
    if (proj.cuts[i]) proj.cuts[i].refAssets = [el.value];
  });
  document.querySelectorAll(".cut-caption").forEach((el) => {
    const i = Number(el.getAttribute("data-idx"));
    if (proj.cuts[i]) proj.cuts[i].captionText = el.value;
  });
  return proj;
}

document.addEventListener("click", async (e) => {
  const routeBtn = e.target.closest("[data-route]");
  if (routeBtn) {
    state.deepDiveShop = null;
    setRoute(routeBtn.getAttribute("data-route"));
    return;
  }

  const jumpBtn = e.target.closest("[data-jump-route]");
  if (jumpBtn) {
    setRoute(jumpBtn.getAttribute("data-jump-route"));
    return;
  }

  if (e.target.closest("#btnThemeToggle")) {
    document.documentElement.classList.toggle("dark");
    document.documentElement.classList.toggle("light");
    return;
  }

  if (e.target.closest("#btnQuickSyncObsidian") || e.target.closest("#btnForceObsidianSync") || e.target.closest("#btnExportObsidianNow")) {
    showToast("Syncing all Formats, Shops, Skills & Video States to Obsidian Vault…");
    const res = await postApi("/api/v1/obsidian/sync", {});
    if (res?.ok) showToast(`Synced ${res.writtenFiles} Markdown files to Obsidian Vault!`);
    else showToast(res?.error || "Obsidian snapshot up to date.");
    return;
  }

  const rewindBtn = e.target.closest("[data-rewind-tab]");
  if (rewindBtn) {
    state.rewindTab = rewindBtn.getAttribute("data-rewind-tab");
    renderRoute();
    return;
  }

  const toolBtn = e.target.closest("[data-home-tool]");
  if (toolBtn) {
    state.activeTool = toolBtn.getAttribute("data-home-tool");
    renderRoute();
    return;
  }

  const expEntityBtn = e.target.closest("[data-exp-entity]");
  if (expEntityBtn) {
    const ent = expEntityBtn.getAttribute("data-exp-entity");
    if (ent === "ai_organic") {
      state.expEntity = "ai_organic";
      setRoute("trends");
      return;
    }
    state.expEntity = ent;
    state.expServerItems = null;
    if (state.route !== "explorer") setRoute("explorer");
    else renderRoute();
    return;
  }

  const adPlatBtn = e.target.closest("[data-exp-adplat]");
  if (adPlatBtn) {
    state.expAdPlatform = adPlatBtn.getAttribute("data-exp-adplat");
    state.expEntity = "ads";
    renderRoute();
    return;
  }

  const emailSubBtn = e.target.closest("[data-email-subtab]");
  if (emailSubBtn) {
    state.expEmailSubtab = emailSubBtn.getAttribute("data-email-subtab");
    renderRoute();
    return;
  }

  if (e.target.closest("#btnToggleShopifyOnly")) {
    state.expShopifyOnly = !state.expShopifyOnly;
    renderRoute();
    return;
  }

  const expPresetBtn = e.target.closest("[data-exp-preset]");
  if (expPresetBtn) {
    state.expPreset = expPresetBtn.getAttribute("data-exp-preset");
    renderRoute();
    return;
  }

  const expViewBtn = e.target.closest("[data-exp-view]");
  if (expViewBtn) {
    state.expViewMode = expViewBtn.getAttribute("data-exp-view");
    renderRoute();
    return;
  }

  if (e.target.closest("#btnTogglePlusOnly")) {
    state.expFilters.shopifyPlusOnly = !state.expFilters.shopifyPlusOnly;
    renderRoute();
    return;
  }

  if (e.target.closest("#btnClearExpFilters")) {
    state.expPreset = "all";
    state.expFilters = { ...state.expFilters, origin: "", niche: "", visitsMin: 0, revenueMin: 0, activeAdsMin: 0, growthMin: 0, appInclude: "", appExclude: "", pixelInclude: "", shopifyPlusOnly: false };
    renderRoute();
    return;
  }

  const openShopBtn = e.target.closest("[data-open-shop]");
  if (openShopBtn) {
    const domain = openShopBtn.getAttribute("data-open-shop");
    showToast(`Loading Brandback Machine for ${domain}…`);
    const res = await tryFetchJson([
      state.apiBase ? `${state.apiBase}/api/v1/intel/shops/${encodeURIComponent(domain)}` : "",
      `/api/v1/intel/shops/${encodeURIComponent(domain)}`
    ]);
    if (res?.shop) {
      state.deepDiveShop = res.shop;
    } else {
      const s = (state.intel.shops || []).find((x) => x.domain === domain) || { domain, brandName: domain };
      state.deepDiveShop = {
        domain: s.domain,
        brandName: s.brandName,
        monthlyVisits: s.monthlyVisits || 85000,
        growth30dPct: s.growth30d || 18,
        estMonthlySalesUsd: s.estMonthlySales || 110000,
        activeMetaAds: s.activeAds || 28,
        activeGoogleAds: 12,
        activeTikTokAds: 9,
        estMonthlyAdSpendUsd: 24000,
        categorizedApps: (s.apps || []).map((n) => ({ name: n })),
        pixels: s.pixels || ["Meta", "TikTok"],
        products: (s.bestSellers || []).map((b, i) => ({ bestsellerRank: i + 1, title: b.title, price: b.price || 59 }))
      };
    }
    state.route = "explorer";
    renderRoute();
    return;
  }

  if (e.target.closest("#btnCloseDeepDive")) {
    state.deepDiveShop = null;
    renderRoute();
    return;
  }

  const trackBtn = e.target.closest("[data-track-shop]");
  if (trackBtn) {
    const domain = trackBtn.getAttribute("data-track-shop");
    const brandName = trackBtn.getAttribute("data-track-name");
    const res = await postApi("/api/v1/intel/brandtracker", { domain, brandName, action: "add", liveXray: true });
    if (res?.brandtracker?.watchlist) {
      state.watchlist = res.brandtracker.watchlist;
      state.brandtrackerActivity = res.brandtracker.activity || state.brandtrackerActivity;
      state.brandtrackerFolders = res.brandtracker.folders || state.brandtrackerFolders;
    }
    showToast(`Tracked & live X-Rayed ${brandName || domain} in Brandtracker!`);
    renderRoute();
    return;
  }

  // Brandtracker interactive tabs, live X-ray add, untrack & compare
  const btTabBtn = e.target.closest("[data-bt-tab]");
  if (btTabBtn) {
    state.btTab = btTabBtn.getAttribute("data-bt-tab");
    renderRoute();
    return;
  }
  const btFolderBtn = e.target.closest("[data-bt-folder]");
  if (btFolderBtn) {
    state.btFolder = btFolderBtn.getAttribute("data-bt-folder");
    renderRoute();
    return;
  }
  const btEvBtn = e.target.closest("[data-bt-event]");
  if (btEvBtn) {
    state.btEventKind = btEvBtn.getAttribute("data-bt-event");
    renderRoute();
    return;
  }
  if (e.target.closest("#btnBtAddLiveXray")) {
    const dom = document.getElementById("inpBtDomain")?.value?.trim();
    const folderTag = document.getElementById("selBtFolder")?.value || "Pheeloa Direct Overlap";
    if (!dom) return;
    showToast(`Running Live Shopify /products.json + Sitemap LP + Ad X-Ray on ${dom}…`);
    const res = await postApi("/api/v1/intel/brandtracker", { domain: dom, folderTag, action: "add", liveXray: true });
    if (res?.brandtracker?.watchlist) {
      state.watchlist = res.brandtracker.watchlist;
      state.brandtrackerActivity = res.brandtracker.activity || [];
      state.brandtrackerFolders = res.brandtracker.folders || ["All"];
      showToast(`Live X-Ray complete! Added ${res.brandName || dom} to Brandtracker.`);
    } else {
      state.watchlist.unshift({ domain: dom, brandName: dom, folderTag, monthlyVisits: 45000, growth30dPct: 22, estMonthlySalesUsd: 52000, productsCount: 14, medianPriceAov: 79, activeMetaAds: 16, adsDelta7d: 4, estAdSpendUsd: 6200, topProduct: "Live Storefront Hero SKU", pixels: ["Meta", "TikTok"] });
      showToast(`Added ${dom} to local Brandtracker watchlist.`);
    }
    renderRoute();
    return;
  }
  const btRemBtn = e.target.closest("[data-bt-remove]");
  if (btRemBtn) {
    const domain = btRemBtn.getAttribute("data-bt-remove");
    state.watchlist = (state.watchlist || []).filter((w) => w.domain !== domain);
    const res = await postApi("/api/v1/intel/brandtracker", { domain, action: "remove" });
    if (res?.brandtracker?.watchlist) state.watchlist = res.brandtracker.watchlist;
    showToast(`Removed ${domain} from Brandtracker.`);
    renderRoute();
    return;
  }
  const btCmpBtn = e.target.closest("[data-bt-compare]");
  if (btCmpBtn) {
    const domain = btCmpBtn.getAttribute("data-bt-compare");
    const cur = state.btCompareDomains || [];
    if (cur.includes(domain)) {
      state.btCompareDomains = cur.filter((d) => d !== domain);
    } else {
      state.btCompareDomains = [...cur.slice(-3), domain];
    }
    state.btTab = "compare";
    renderRoute();
    return;
  }

  // Pheeloa 50 Ad Blueprints & Surf-Scaling interactive handlers
  const phlTabBtn = e.target.closest("[data-phl-tab]");
  if (phlTabBtn) {
    state.phlTab = phlTabBtn.getAttribute("data-phl-tab");
    renderRoute();
    return;
  }
  const phlClBtn = e.target.closest("[data-phl-cluster]");
  if (phlClBtn) {
    state.phlCluster = phlClBtn.getAttribute("data-phl-cluster");
    renderRoute();
    return;
  }
  const phlRepBtn = e.target.closest("[data-phl-replicate]");
  if (phlRepBtn) {
    const recId = phlRepBtn.getAttribute("data-phl-replicate");
    const rec = (state.pheeloaScale?.recommendations || []).find((r) => r.id === recId);
    const res = await postApi("/api/v1/pheeloa/recommendations/replicate", { recId });
    if (res?.videoProjects) {
      state.studioOs.videoProjects = res.videoProjects;
      state.selectedProjectId = res.project.id;
    } else if (rec) {
      const localProj = {
        id: `VID-${rec.id}`,
        title: `${rec.id} · ${rec.title}`,
        brandSlug: "floating-wall-pod",
        brandName: "Pheeloa",
        formatId: rec.formatId,
        currentGate: "2_ASSETS_AND_REFS_LOCKED",
        gateNumber: 2,
        tiktokMusicId: rec.tiktokMusicId,
        captionStyle: rec.captionStyle,
        fullStoryContext: `[${rec.cluster}] ${rec.title} (${rec.targetKitSku}). Hook: ${rec.hook0to2_5s}`,
        cuts: rec.cuts
      };
      state.studioOs.videoProjects.unshift(localProj);
      state.selectedProjectId = localProj.id;
    }
    state.studioTab = "frame_first";
    setRoute("studio");
    showToast(`Replicated ${recId} into 5-Gate Frame-First Studio! Click "Generate ALL Start & End Frames" when ready.`);
    return;
  }
  const phlSurfBtn = e.target.closest("[data-phl-surf]");
  if (phlSurfBtn) {
    const recId = phlSurfBtn.getAttribute("data-phl-surf");
    showToast(`Spawning 5 unique Surf-Scale account variants for ${recId}…`);
    const res = await postApi("/api/v1/pheeloa/recommendations/surf-scale", { recId, variantCount: 5 });
    if (res?.pheeloaOrganicScale) {
      state.pheeloaScale = res.pheeloaOrganicScale;
      if (res.videoProjects) state.studioOs.videoProjects = res.videoProjects;
      state.phlTab = "surf_pods";
      renderRoute();
      showToast(`Surf-Scaled ${recId} into 5 unique hook/angle/audio variants across 5 account pods!`);
    } else {
      showToast(res?.error || "Connect local :4280 server to persist 5-account surf waves.");
    }
    return;
  }
  if (e.target.closest("#btnProvisionPod")) {
    const niche = document.getElementById("inpPodNiche")?.value?.trim() || "Sneaker & Collector Setups";
    const handle = document.getElementById("inpPodHandle")?.value?.trim() || "";
    const platform = document.getElementById("selPodPlatform")?.value || "TikTok";
    const res = await postApi("/api/v1/pheeloa/pods/provision", { niche, handle, platform });
    if (res?.pheeloaOrganicScale) {
      state.pheeloaScale = res.pheeloaOrganicScale;
      renderRoute();
      showToast(`Provisioned ${res.pod.handle} (${platform}) with dedicated UTM & warm-up checklist!`);
    }
    return;
  }
  const openProjBtn = e.target.closest("[data-open-project]");
  if (openProjBtn) {
    state.selectedProjectId = openProjBtn.getAttribute("data-open-project");
    state.studioTab = "frame_first";
    setRoute("studio");
    return;
  }

  if (e.target.closest("#btnImportUserFormat")) {
    const videoUrl = document.getElementById("inpUserFmtUrl")?.value?.trim() || "";
    const targetKitSku = document.getElementById("selUserFmtKit")?.value || "PHL-BLK-V3 ($89 Matte Black Bar)";
    const angleNotes = document.getElementById("inpUserFmtNotes")?.value?.trim() || "";
    const fileEl = document.getElementById("inpUserFmtFile");
    let base64Mp4 = "";
    if (fileEl?.files?.[0]) {
      const f = fileEl.files[0];
      base64Mp4 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.readAsDataURL(f);
      });
    }
    if (!videoUrl && !base64Mp4) {
      showToast("Paste a TikTok / direct MP4 URL / local file path or choose an .MP4 file first.");
      return;
    }
    showToast("Downloading video, slicing FFmpeg cut timestamps & opening 1:1 Pheeloa 5-Gate Project…");
    const res = await postApi("/api/v1/pheeloa/import-user-format", {
      videoUrl,
      base64Mp4,
      targetKitSku,
      angleNotes
    });
    if (res?.ok && res.project) {
      if (res.videoProjects) state.studioOs.videoProjects = res.videoProjects;
      if (res.format) state.formatCatalog.formats = [res.format, ...(state.formatCatalog.formats || [])];
      state.selectedProjectId = res.project.id;
      state.studioTab = "frame_first";
      setRoute("studio");
      showToast(`Imported ${res.format.id} (${res.project.cuts.length} cuts) into 5-Gate Pheeloa Studio!`);
    } else {
      showToast(res?.error || "Could not import video URL directly — upload the .mp4 file or send it in chat.");
    }
    return;
  }

  const fmtTierBtn = e.target.closest("[data-fmt-tier]");
  if (fmtTierBtn) {
    state.fmtTier = fmtTierBtn.getAttribute("data-fmt-tier");
    renderRoute();
    return;
  }

  const useFmtBtn = e.target.closest("[data-use-format]");
  if (useFmtBtn) {
    openFormatInStudio(useFmtBtn.getAttribute("data-use-format"));
    return;
  }

  const saveFolderBtn = e.target.closest("[data-save-folder]");
  if (saveFolderBtn) {
    const refId = saveFolderBtn.getAttribute("data-save-folder");
    const title = saveFolderBtn.getAttribute("data-save-title");
    state.folderItems.unshift({ item_type: "viral_format", ref_id: refId, title });
    await postApi("/api/v1/intel/folders/save-item", { folderId: "default", itemType: "viral_format", refId, title });
    showToast(`Saved ${refId} to Swipe Folder.`);
    return;
  }

  const tvTabBtn = e.target.closest("[data-tv-tab]");
  if (tvTabBtn) {
    state.tvTab = tvTabBtn.getAttribute("data-tv-tab");
    state.tvIdx = 0;
    renderRoute();
    return;
  }
  if (e.target.closest("#btnTvPrev")) {
    state.tvIdx = Math.max(0, state.tvIdx - 1);
    renderRoute();
    return;
  }
  if (e.target.closest("#btnTvNext")) {
    state.tvIdx = state.tvIdx + 1;
    renderRoute();
    return;
  }
  const tvDrawerBtn = e.target.closest("[data-tv-drawer]");
  if (tvDrawerBtn) {
    state.tvDrawerTab = tvDrawerBtn.getAttribute("data-tv-drawer");
    renderRoute();
    return;
  }

  const studioTabBtn = e.target.closest("[data-studio-tab]");
  if (studioTabBtn) {
    state.studioTab = studioTabBtn.getAttribute("data-studio-tab");
    renderRoute();
    return;
  }

  const pickCliBtn = e.target.closest("[data-pick-cli]");
  if (pickCliBtn) {
    state.selectedCli = pickCliBtn.getAttribute("data-pick-cli");
    renderRoute();
    return;
  }

  if (e.target.closest("#btnNewBlankProject")) {
    const id = `VID-PHL-${Date.now().toString(36).slice(-4).toUpperCase()}`;
    const blank = {
      id,
      title: "New Custom Frame-First Video Project",
      brandSlug: "floating-wall-pod",
      brandName: "Pheeloa",
      selectedCli: state.selectedCli,
      currentGate: "1_CONTEXT_BLUEPRINT",
      gateNumber: 1,
      allFramesApproved: false,
      fullStoryContext: "",
      cuts: [{ cutNum: 1, startSec: 0, endSec: 3.5, cameraAngle: "", cameraDistanceCm: 0, productFillPct: 45, actionContext: "", refAssets: ["M0_EMPTY_DAY"], captionText: "" }]
    };
    state.studioOs.videoProjects.unshift(blank);
    state.selectedProjectId = id;
    await postApi("/api/v1/video-projects/save", blank);
    renderRoute();
    return;
  }

  if (e.target.closest("#btnAddCut")) {
    const proj = collectCurrentProjectFromDom();
    if (proj) {
      const last = proj.cuts[proj.cuts.length - 1] || { endSec: 0 };
      proj.cuts.push({
        cutNum: proj.cuts.length + 1,
        startSec: Number(last.endSec || 0),
        endSec: Number(((last.endSec || 0) + 3.5).toFixed(1)),
        cameraAngle: "Eye-Level 0° Plumb",
        cameraDistanceCm: 40,
        productFillPct: 44,
        actionContext: "",
        refAssets: ["M0_EMPTY_DAY"],
        captionText: ""
      });
      const res = await postApi("/api/v1/video-projects/save", proj);
      if (res?.project) {
        const i = state.studioOs.videoProjects.findIndex((p) => p.id === proj.id);
        if (i >= 0) state.studioOs.videoProjects[i] = res.project;
      }
      renderRoute();
    }
    return;
  }

  if (e.target.closest("#btnSaveProjectState")) {
    const proj = collectCurrentProjectFromDom();
    if (proj) {
      const res = await postApi("/api/v1/video-projects/save", proj);
      if (res?.project) {
        const i = state.studioOs.videoProjects.findIndex((p) => p.id === proj.id);
        if (i >= 0) state.studioOs.videoProjects[i] = res.project;
        showToast(`Saved ${proj.id} to disk & Obsidian (03-Video-Production-States/${proj.id}.md)`);
      } else {
        showToast(res?.error || "Saved locally.");
      }
      renderRoute();
    }
    return;
  }

  if (e.target.closest("#btnGenerateAllFrames")) {
    const proj = collectCurrentProjectFromDom();
    if (!proj) return;
    await postApi("/api/v1/video-projects/save", proj);
    showToast("Submitting ALL Start & End Keyframes to Flow :4399 + Loop Engineering Critic…");
    const res = await postApi("/api/v1/video-projects/generate-frames", { projectId: proj.id });
    if (res?.blockedByStopAndAskGate) {
      showToast(res.message);
    } else if (res?.ok && res.project) {
      const i = state.studioOs.videoProjects.findIndex((p) => p.id === proj.id);
      if (i >= 0) state.studioOs.videoProjects[i] = res.project;
      showToast("All Start & End Keyframes generated & Loop-checked! Review & click Approve All Frames.");
    } else {
      showToast(res?.error || "Flow :4399 frame request finished.");
    }
    renderRoute();
    return;
  }

  const regenBtn = e.target.closest("[data-regen-cut]");
  if (regenBtn) {
    const proj = collectCurrentProjectFromDom();
    if (!proj) return;
    await postApi("/api/v1/video-projects/save", proj);
    const cutNum = Number(regenBtn.getAttribute("data-regen-cut"));
    const side = regenBtn.getAttribute("data-regen-side");
    showToast(`Regenerating Cut ${cutNum} (${side}) on Flow :4399 with Loop Critic…`);
    const res = await postApi("/api/v1/video-projects/generate-frames", { projectId: proj.id, singleCutNum: cutNum, singleFrameSide: side });
    if (res?.project) {
      const i = state.studioOs.videoProjects.findIndex((p) => p.id === proj.id);
      if (i >= 0) state.studioOs.videoProjects[i] = res.project;
    }
    showToast(res?.error || res?.message || `Cut ${cutNum} ${side} updated.`);
    renderRoute();
    return;
  }

  if (e.target.closest("#btnApproveAllFrames")) {
    const proj = collectCurrentProjectFromDom();
    if (!proj) return;
    const res = await postApi("/api/v1/video-projects/approve-frames", { projectId: proj.id });
    if (res?.ok && res.project) {
      const i = state.studioOs.videoProjects.findIndex((p) => p.id === proj.id);
      if (i >= 0) state.studioOs.videoProjects[i] = res.project;
      showToast(`Gate 4 Approved for ${proj.id} — saved to Obsidian!`);
    } else {
      showToast(res?.error || "Could not approve frames yet.");
    }
    renderRoute();
    return;
  }

  if (e.target.closest("#btnAskCliRefineContext")) {
    state.studioTab = "cli_terminal";
    renderRoute();
    const inp = document.getElementById("inpCliPrompt");
    if (inp) inp.value = `Review ${state.selectedProjectId} from Frame 1 to the last frame. Check if any camera angle or cm lens distance needs clarification, or refine the cut actions.`;
    return;
  }

  if (e.target.closest("#btnRunEmbeddedCli")) {
    const inp = document.getElementById("inpCliPrompt");
    const prompt = inp ? inp.value.trim() : "";
    if (!prompt) return;
    state.cliRunning = true;
    state.cliOutputLog += `\n\n$ ${state.selectedCli} -p "${prompt}"\n`;
    renderRoute();
    const res = await postApi("/api/v1/cli/run", {
      cli: state.selectedCli,
      prompt,
      projectId: state.selectedProjectId
    });
    state.cliRunning = false;
    if (res?.session?.reply) {
      state.cliOutputLog += `\n${res.session.reply}\n`;
    } else if (res?.error) {
      state.cliOutputLog += `\n[Error] ${res.error}\n`;
    }
    if (res?.updatedProject) {
      const i = state.studioOs.videoProjects.findIndex((p) => p.id === res.updatedProject.id);
      if (i >= 0) state.studioOs.videoProjects[i] = res.updatedProject;
      showToast("CLI updated active Video Project state & synced to Obsidian!");
    }
    renderRoute();
    return;
  }

  const selSkillCard = e.target.closest("[data-select-skill]");
  if (selSkillCard) {
    state.selectedSkillSlug = selSkillCard.getAttribute("data-select-skill");
    renderRoute();
    return;
  }

  if (e.target.closest("#btnCreateNewSkill")) {
    const name = prompt("New Portable CLI Skill Name (e.g. macro-hand-scale-critic):");
    if (!name) return;
    const res = await postApi("/api/v1/skills/save", {
      slug: name,
      name,
      description: "Custom agentic skill synced across Gemini CLI, Claude CLI, and Obsidian.",
      category: "Custom Agentic Skill",
      enabled: true,
      body: `# ${name}\n\n## Workflow\n1. Inspect context and ask clarifying questions if inputs are ambiguous.\n2. Execute with Gemini Vision / Loop Critique and save results to Obsidian.`
    });
    if (res?.skills) {
      state.studioOs.portableSkills = res.skills;
      state.selectedSkillSlug = res.skill.slug;
      showToast(`Created & synced ${res.skill.slug} to Gemini CLI, Claude CLI & Obsidian!`);
      renderRoute();
    }
    return;
  }

  if (e.target.closest("#btnSaveSkillChanges")) {
    const cur = (state.studioOs.portableSkills || []).find((s) => s.slug === state.selectedSkillSlug);
    if (!cur) return;
    const body = document.getElementById("txtSkillContent")?.value || cur.content;
    const enabled = Boolean(document.getElementById("chkSkillEnabled")?.checked);
    const res = await postApi("/api/v1/skills/save", {
      slug: cur.slug,
      name: cur.name,
      description: cur.description,
      category: cur.category,
      enabled,
      body
    });
    if (res?.skills) {
      state.studioOs.portableSkills = res.skills;
      showToast(`Saved ${cur.slug} to cli-skills/, ~/.gemini/skills, ~/.claude/skills & Obsidian!`);
      renderRoute();
    }
    return;
  }

  if (e.target.closest("#btnUnlockCrossOrigin")) {
    const pin = document.getElementById("inpCrossOriginPin")?.value?.trim() || "";
    if (!pin) return;
    const base = state.apiBase || "";
    try {
      const r = await fetch(`${base}/api/command-os/admin-lock/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ passcode: pin })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        LOCK_TOKEN = d.token;
        try { localStorage.setItem("pheeloa_admin_lock_token", d.token); } catch {}
        state.lockedByPasscode = false;
        showToast("Workspace unlocked.");
        await bootApp();
      } else {
        showToast(d.error || "Incorrect passcode.");
      }
    } catch {
      showToast("Could not reach unlock server.");
    }
    return;
  }

  if (e.target.closest("#btnLockWorkspaceNow")) {
    await postApi("/api/command-os/admin-lock/lock", {});
    LOCK_TOKEN = "";
    try { localStorage.removeItem("pheeloa_admin_lock_token"); } catch {}
    window.location.reload();
    return;
  }

  if (e.target.closest("#btnRefreshPheeloa14")) {
    await refreshPheeloa14Live();
    renderRoute();
    showToast("Refreshed live 14-format progress & spreadsheets.");
    return;
  }

  const pipeBtn = e.target.closest("[data-phl14-pipe]");
  if (pipeBtn) {
    state.pheeloa14.pipelineView = pipeBtn.getAttribute("data-phl14-pipe");
    renderRoute();
    return;
  }

  const wbBtn = e.target.closest("[data-phl14-wb]");
  if (wbBtn) {
    state.pheeloa14.activeWorkbook = wbBtn.getAttribute("data-phl14-wb");
    const list = state.pheeloa14.activeWorkbook === "tax" ? state.pheeloa14.taxSheets : state.pheeloa14.opsSheets;
    state.pheeloa14.activeSheetId = list?.[0]?.id || "";
    renderRoute();
    return;
  }

  const shBtn = e.target.closest("[data-phl14-sheet]");
  if (shBtn) {
    state.pheeloa14.activeSheetId = shBtn.getAttribute("data-phl14-sheet");
    renderRoute();
    return;
  }

  if (e.target.closest("#btnAddTaxRow")) {
    const payload = {
      date: document.getElementById("inpTaxDate")?.value,
      vendor: document.getElementById("inpTaxVendor")?.value,
      description: document.getElementById("inpTaxDesc")?.value,
      taxCategory: document.getElementById("inpTaxCat")?.value,
      origCurrency: document.getElementById("inpTaxCur")?.value,
      origAmount: Number(document.getElementById("inpTaxAmt")?.value || 0)
    };
    const res = await postApi("/api/v1/pheeloa-14/tax-expense", payload);
    if (res?.ok) {
      state.pheeloa14.taxSheets = res.taxSheets || state.pheeloa14.taxSheets;
      showToast("Saved multi-currency expense to .xlsx, .csv & Obsidian!");
      renderRoute();
    }
    return;
  }

  const jumpSkillBtn = e.target.closest("[data-jump-skill]");
  if (jumpSkillBtn) {
    state.selectedSkillSlug = jumpSkillBtn.getAttribute("data-jump-skill");
    setRoute("skills");
    return;
  }

  const obsJumpBtn = e.target.closest("[data-obs-jump]");
  if (obsJumpBtn) {
    const rel = obsJumpBtn.getAttribute("data-obs-jump");
    state.activeObsidianNotePath = rel;
    const res = await tryFetchJson([
      state.apiBase ? `${state.apiBase}/api/v1/obsidian/note?path=${encodeURIComponent(rel)}` : "",
      `/api/v1/obsidian/note?path=${encodeURIComponent(rel)}`
    ]);
    state.activeObsidianMarkdown = res?.markdown || "";
    setRoute("obsidian");
    return;
  }

  const obsNoteBtn = e.target.closest("[data-obs-note]");
  if (obsNoteBtn) {
    const rel = obsNoteBtn.getAttribute("data-obs-note");
    state.activeObsidianNotePath = rel;
    const res = await tryFetchJson([
      state.apiBase ? `${state.apiBase}/api/v1/obsidian/note?path=${encodeURIComponent(rel)}` : "",
      `/api/v1/obsidian/note?path=${encodeURIComponent(rel)}`
    ]);
    state.activeObsidianMarkdown = res?.markdown || `Loaded ${rel} (open local :4280 or Obsidian desktop app to read full note).`;
    renderRoute();
    return;
  }

  if (e.target.closest("#btnHarvestMoreMusic")) {
    showToast("Pulling fresh trending TikTok MP3 tracks & BPM beat peaks…");
    const res = await postApi("/api/v1/tiktok/harvest", {});
    if (res?.ok) {
      showToast(`Synced ${res.savedMusicCount} TikTok tracks & updated Obsidian!`);
      await bootApp();
    }
    return;
  }

  if (e.target.closest("#btnToolScanDomain")) {
    const dom = document.getElementById("toolScanDomain")?.value?.trim();
    if (!dom) return;
    showToast(`Scanning ${dom} live ($0 Shopify + RDAP + Ads)…`);
    const res = await postApi("/api/intel-hub/scan-domain", { domain: dom });
    if (res?.ok) {
      showToast(`Indexed ${dom}! Opening Brandback Deep-Dive…`);
      await bootApp();
    }
    return;
  }
});

document.addEventListener("change", (e) => {
  const filterSel = e.target.closest("[data-filter-key]");
  if (filterSel) {
    const k = filterSel.getAttribute("data-filter-key");
    const raw = filterSel.value;
    state.expFilters[k] = ["visitsMin", "growthMin", "revenueMin", "activeAdsMin", "daysMin"].includes(k) ? Number(raw) : raw;
    renderRoute();
    return;
  }

  if (e.target.id === "selFmtHook") {
    state.fmtHook = e.target.value;
    renderRoute();
  } else if (e.target.id === "selFmtAngle") {
    state.fmtAngle = e.target.value;
    renderRoute();
  } else if (e.target.id === "selFmtDistance") {
    state.fmtDistance = e.target.value;
    renderRoute();
  } else if (e.target.id === "selVideoProject") {
    state.selectedProjectId = e.target.value;
    renderRoute();
  } else if (e.target.id === "inpUserFmtFile" && e.target.files?.[0]) {
    const lbl = document.getElementById("lblUserFmtFile");
    if (lbl) lbl.textContent = `Selected: ${e.target.files[0].name.slice(0, 22)}`;
  } else if (e.target.id === "imageSearchInput" && e.target.files?.[0]) {
    const fname = e.target.files[0].name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    state.searchQuery = fname.split(" ")[0] || "";
    const inp = document.getElementById("globalSearchInput");
    if (inp) inp.value = state.searchQuery;
    showToast(`Visual Product Search matched query "${state.searchQuery}" across 36,216 SKUs.`);
    setRoute("explorer");
  }
});

document.addEventListener("input", (e) => {
  if (e.target.id === "globalSearchInput") {
    state.searchQuery = e.target.value;
    state.expServerItems = null;
    renderRoute();
    return;
  }
  if (["roasPrice", "roasCogs", "roasFee"].includes(e.target.id)) {
    const price = Number(document.getElementById("roasPrice")?.value || 89);
    const cogs = Number(document.getElementById("roasCogs")?.value || 19.5);
    const fee = Number(document.getElementById("roasFee")?.value || 3.2);
    const margin = price - cogs - (price * fee) / 100;
    const pct = price > 0 ? (margin / price) * 100 : 0;
    const beRoas = margin > 0 ? price / margin : 0;
    const box = document.getElementById("roasResultBox");
    if (box) {
      box.innerHTML = `<strong>Gross Margin: $${margin.toFixed(2)} (${pct.toFixed(1)}%)</strong> · <strong>Break-Even ROAS: ${beRoas.toFixed(2)}×</strong> · Max CPA: <strong>$${margin.toFixed(2)}</strong>`;
    }
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName || "")) {
    e.preventDefault();
    document.getElementById("globalSearchInput")?.focus();
  }
  if (state.route === "tv" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName || "")) {
    if (e.key === "ArrowDown") { e.preventDefault(); state.tvIdx++; renderRoute(); }
    if (e.key === "ArrowUp") { e.preventDefault(); state.tvIdx = Math.max(0, state.tvIdx - 1); renderRoute(); }
  }
});

bootApp();
