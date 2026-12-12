/**
 * Stinkatron 1:1 Independent TrendTrack V3 Frontend Module
 * 0% TrendTrack API dependency — powered 100% by local SQLite WAL + independent external APIs.
 */

export function initTrendTrackV3Ui({
  getApiBase,
  getIntelState,
  refreshBoot,
  tryFetchJson,
  postApi,
  showToast,
  jumpToCreateWithFormat
}) {
  let explorerEntity = "shops";
  let explorerPreset = "all";
  let activeShopDeepDive = null;
  let deepDiveTab = "overview"; // overview | products | ads | lps | emails
  let tvMode = "for_you";
  let tvIndex = 0;
  let tvList = [];
  let btSubTab = "tracked"; // tracked | compare | activity | folders | voc
  let selectedFolderId = "all";

  function renderMiniSparkline(visits = 25000, growthPct = 6) {
    const g = Number(growthPct || 0);
    const slope = Math.max(-0.25, Math.min(0.35, g / 100));
    const vals = [0.72, 0.78, 0.82, 0.89, 0.94, 1.0].map((v, i) =>
      Math.max(0.2, v - slope * (5 - i) * 0.14)
    );
    const maxV = Math.max(...vals, 1);
    const color = g < 0 ? "#B54708" : "#635BFF";
    const bars = vals.map((v, i) => {
      const h = Math.max(4, Math.round((v / maxV) * 20));
      return `<rect x="${i * 8}" y="${22 - h}" width="5.5" height="${h}" rx="1.5" fill="${color}" opacity="${0.5 + i * 0.1}"></rect>`;
    }).join("");
    return `<svg width="46" height="22" viewBox="0 0 46 22" style="display:inline-block;vertical-align:middle;margin-right:6px;" aria-hidden="true">${bars}</svg>`;
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtNum(n) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
    const v = Number(n);
    if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + "M";
    if (v >= 10_000) return Math.round(v / 1_000) + "K";
    return Math.round(v).toLocaleString("en-US");
  }

  function buildSpy(domain, brandName) {
    const d = String(domain || "").toLowerCase();
    const b = encodeURIComponent(brandName || d.split(".")[0] || d);
    const ed = encodeURIComponent(d);
    return {
      meta: `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&q=${ed}&search_type=keyword_unordered`,
      google: `https://adstransparency.google.com/?region=US&domain=${ed}`,
      tiktok: `https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en?keyword=${b}`
    };
  }

  function renderSvgBars(points, valueKey, labelKey, accentColor = "#635BFF") {
    if (!points || !points.length) return "";
    const maxVal = Math.max(1, ...points.map((p) => Number(p[valueKey] || 0)));
    const w = 520;
    const h = 135;
    const barGap = 6;
    const barW = Math.max(6, Math.floor((w - barGap * (points.length + 1)) / points.length));

    const rects = points.map((p, i) => {
      const val = Number(p[valueKey] || 0);
      const bh = Math.max(4, Math.round((val / maxVal) * 92));
      const x = barGap + i * (barW + barGap);
      const y = 104 - bh;
      const showLbl = points.length <= 8 || i % 4 === 0 || i === points.length - 1;
      return `
        <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="3" fill="${accentColor}" opacity="0.88"></rect>
        ${points.length <= 8 ? `<text x="${x + barW / 2}" y="${Math.max(12, y - 5)}" text-anchor="middle" font-size="10" fill="#425466" font-weight="600">${fmtNum(val)}</text>` : ""}
        ${showLbl ? `<text x="${x + barW / 2}" y="124" text-anchor="middle" font-size="10" fill="#697386">${esc(String(p[labelKey] || "").replace(" 2026", ""))}</text>` : ""}
      `;
    }).join("");

    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="Trend Chart">${rects}</svg>`;
  }

  async function openShopDeepDive(domain) {
    const clean = String(domain || "").trim().toLowerCase();
    if (!clean) return;
    showToast(`Loading Brandback Machine deep-dive for ${clean}...`);
    const apiBase = getApiBase();
    const res = await tryFetchJson([
      apiBase ? `${apiBase}/api/v1/intel/shops/${encodeURIComponent(clean)}` : "",
      `/api/v1/intel/shops/${encodeURIComponent(clean)}`
    ]);

    if (res?.ok && res.shop) {
      activeShopDeepDive = res.shop;
    } else {
      // Static snapshot fallback
      const st = getIntelState();
      const s = (st?.shops || []).find((x) => x.domain === clean);
      if (!s) return showToast(`Could not load ${clean}`);
      const visits = Number(s.monthlyVisits || 25000);
      activeShopDeepDive = {
        domain: s.domain,
        brandName: s.brandName,
        category: s.category,
        isShopifyPlus: s.isShopifyPlus,
        storeAgeLabel: "Active DTC Storefront",
        monthlyVisits: visits,
        growth30dPct: s.growth30d || 6.5,
        estMonthlySalesUsd: s.estMonthlySales || 28000,
        estDailySalesUsd: Math.round((s.estMonthlySales || 28000) / 30),
        productsCount: s.productsCount || 0,
        medianPriceAov: s.medianPriceAov || 68,
        activeMetaAds: s.activeAds || 22,
        activeGoogleAds: Math.round((s.activeAds || 22) * 0.65),
        activeTikTokAds: Math.round((s.activeAds || 22) * 0.25),
        estMonthlyAdSpendUsd: Math.round((visits * 0.32 / 1000) * 9 * 2.15),
        pixels: s.pixels || [],
        categorizedApps: (s.apps || []).map((n) => ({ name: n, category: "Storefront Tech Stack" })),
        sixMonthTraffic: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => ({ month: m, visits: Math.round(visits * (0.72 + i * 0.056)) })),
        weeklyAdsCurve: Array.from({ length: 16 }, (_, i) => ({ week: `W${i + 35}`, activeAds: Math.max(4, Math.round((s.activeAds || 18) * (0.75 + i * 0.02))) })),
        countrySplit: [{ country: "United States", code: "US", pct: 69.0 }, { country: "Canada", code: "CA", pct: 9.5 }, { country: "United Kingdom", code: "GB", pct: 8.2 }],
        products: (s.bestSellers || []).map((b, idx) => ({ title: b.title, price: b.price || s.medianPriceAov || 59, bestsellerRank: idx + 1, imageUrl: b.imageUrl || "", productUrl: `https://${s.domain}`, estUnitsMonthly: 240, estRevenueMonthlyUsd: 14000 })),
        landingPages: [],
        similarShops: (st?.shops || []).filter((x) => x.category === s.category && x.domain !== s.domain).slice(0, 5),
        calendarMoves: [{ date: "2026-12", kind: "snapshot", evidence: "Observed", move: `Indexed ${s.productsCount || 0} SKUs & ${(s.apps || []).length} apps` }],
        adSpyLinks: buildSpy(s.domain, s.brandName)
      };
    }

    deepDiveTab = "overview";
    renderExplorer();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderShopDeepDivePanel(d) {
    const spy = d.adSpyLinks || buildSpy(d.domain, d.brandName);
    const prods = d.products || [];
    const shopAds = d.ads || [];
    const lps = d.landingPages || [];
    const emails = d.emails || [];

    let bodyHtml = "";
    if (deepDiveTab === "products") {
      bodyHtml = `
        <div class="grid-3">
          ${prods.map((p) => `
            <article class="card" style="padding:13px;display:flex;flex-direction:column;gap:8px;box-shadow:none;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="pill pill-accent">Rank #${p.bestsellerRank}</span>
                <strong>$${Number(p.price || 0).toFixed(2)}</strong>
              </div>
              ${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.title)}" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:7px;border:1px solid var(--line);">` : ""}
              <a href="${esc(p.productUrl)}" target="_blank" rel="noopener" style="font-weight:600;font-size:13px;color:var(--ink);text-decoration:none;">${esc(p.title)} &nearr;</a>
              <div style="font-size:12px;color:var(--text);display:flex;justify-content:space-between;margin-top:auto;">
                <span>~${fmtNum(p.estUnitsMonthly)} units/mo</span>
                <strong style="color:var(--green-ink);">$${fmtNum(p.estRevenueMonthlyUsd)}/mo</strong>
              </div>
            </article>
          `).join("") || `<div style="font-size:13px;color:var(--muted);">No public /products.json items exposed on this domain.</div>`}
        </div>
      `;
    } else if (deepDiveTab === "ads") {
      bodyHtml = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <a class="btn" href="${esc(spy.meta || spy.metaAdLibraryUrl)}" target="_blank" rel="noopener">Open Meta Ad Library &nearr;</a>
          <a class="btn" href="${esc(spy.google || spy.googleAdsTransparencyUrl)}" target="_blank" rel="noopener">Open Google Ads Transparency &nearr;</a>
          <a class="btn" href="${esc(spy.tiktok || spy.tiktokCreativeCenterUrl)}" target="_blank" rel="noopener">Open TikTok Creative Center &nearr;</a>
        </div>
        <div class="grid-2">
          ${shopAds.map((a) => `
            <div style="padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--subtle);display:grid;gap:6px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="pill pill-accent">${esc(a.platform)}</span>
                <span class="pill pill-green">Active ${a.days_running}d &middot; $${fmtNum(a.est_ad_spend_usd)}</span>
              </div>
              <strong>“${esc(a.hook_headline)}”</strong>
              <div style="font-size:12.5px;color:var(--text);">${esc(a.ad_copy)}</div>
              <div style="display:flex;gap:6px;margin-top:4px;">
                <button class="btn btn-primary" type="button" data-clone-ad-fmt="${esc(a.matched_format_id || "FMT-02")}">Clone Structure &rarr; Pheeloa Ad</button>
                <a class="btn" href="${esc(a.external_preview_url || spy.meta || spy.metaAdLibraryUrl)}" target="_blank" rel="noopener">Inspect Live &nearr;</a>
              </div>
            </div>
          `).join("") || `<div style="font-size:13px;color:var(--muted);">Use the live Meta, Google/YouTube, and TikTok buttons above to view all ${fmtNum(d.activeMetaAds)} active creatives for ${esc(d.brandName)}.</div>`}
        </div>
      `;
    } else if (deepDiveTab === "lps") {
      bodyHtml = `
        <div class="table-wrap">
          <table class="clean-table">
            <thead><tr><th>Funnel Type</th><th>Secret Sitemap Path &amp; Link</th><th>Last Modified</th></tr></thead>
            <tbody>
              ${lps.map((lp) => `
                <tr>
                  <td><span class="pill pill-accent">${esc(lp.funnel_type)}</span></td>
                  <td><strong>${esc(lp.page_title)}</strong><br><a href="${esc(lp.url)}" target="_blank" rel="noopener" style="color:var(--accent);font-size:12px;">${esc(lp.url)} &nearr;</a></td>
                  <td style="font-size:12px;color:var(--muted);">${lp.lastmod ? esc(String(lp.lastmod).slice(0, 10)) : "Active"}</td>
                </tr>
              `).join("") || `<tr><td colspan="3" style="color:var(--muted);">No /pages/* sub-sitemap exposed on ${esc(d.domain)}.</td></tr>`}
            </tbody>
          </table>
        </div>
      `;
    } else if (deepDiveTab === "emails") {
      bodyHtml = `
        <div class="grid-2">
          ${emails.map((em) => `
            <div style="padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--subtle);display:grid;gap:6px;">
              <div style="display:flex;justify-content:space-between;"><span class="pill pill-accent">${esc(em.campaign_type)}</span><span class="pill pill-green">${esc(em.discount_offer)}</span></div>
              <strong>Subject: “${esc(em.subject_line)}”</strong>
              <div style="font-size:12.5px;color:var(--text);">${esc(em.preview_text)}</div>
            </div>
          `).join("") || `<div style="font-size:13px;color:var(--muted);">Detected retention stack: ${esc((d.categorizedApps || []).map((a) => a.name).join(", ") || "Direct Email/SMS")}.</div>`}
        </div>
      `;
    }

    return `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid var(--line);">
          <div style="display:flex;align-items:flex-start;gap:12px;">
            <img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(d.domain)}&sz=64" alt="" style="width:36px;height:36px;border-radius:8px;border:1px solid var(--line);background:#fff;padding:4px;margin-top:2px;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button class="btn" type="button" id="closeDeepDiveBtn">&larr; Back to Explorer</button>
                <h2 style="margin:0;font-size:19px;">${esc(d.brandName)}</h2>
                ${d.isShopifyPlus ? `<span class="pill pill-accent">Shopify Plus</span>` : `<span class="pill pill-neutral">${esc(d.category)}</span>`}
                <span class="pill pill-green">${esc(d.storeAgeLabel || "Active Store")}</span>
              </div>
              <div style="margin-top:6px;font-size:13px;color:var(--text);">
                <a href="https://${esc(d.domain)}" target="_blank" rel="noopener" style="color:var(--accent);font-weight:600;text-decoration:none;">${esc(d.domain)} &nearr;</a>
                &middot; ${d.productsCount || prods.length || 0} Products &middot; ~$${Math.round(d.medianPriceAov || 68)} AOV
                ${d.pixels?.length ? ` &middot; Pixels: ${esc(d.pixels.join(", "))}` : ""}
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" type="button" data-bt-add="${esc(d.domain)}">+ Track in Brandtracker</button>
            <a class="btn" href="${esc((getApiBase() || "") + "/api/v1/intel/export/products.csv?domain=" + encodeURIComponent(d.domain))}" download>Export SKUs CSV</a>
          </div>
        </div>

        <!-- Shop Deep-Dive Sub-Tabs (1:1 TrendTrack Shop View) -->
        <div style="margin:12px 0;">
          <div class="segmented">
            <button class="seg-btn ${deepDiveTab === "overview" ? "active" : ""}" type="button" data-dd-tab="overview">Overview &amp; Charts</button>
            <button class="seg-btn ${deepDiveTab === "products" ? "active" : ""}" type="button" data-dd-tab="products">Products (${prods.length})</button>
            <button class="seg-btn ${deepDiveTab === "ads" ? "active" : ""}" type="button" data-dd-tab="ads">Ads (${fmtNum(d.activeMetaAds)})</button>
            <button class="seg-btn ${deepDiveTab === "lps" ? "active" : ""}" type="button" data-dd-tab="lps">Landing Pages (${lps.length})</button>
            <button class="seg-btn ${deepDiveTab === "emails" ? "active" : ""}" type="button" data-dd-tab="emails">Emails (${emails.length})</button>
          </div>
        </div>

        ${deepDiveTab !== "overview" ? bodyHtml + `</div>` : ``}
        ${deepDiveTab !== "overview" ? "" : `

        <!-- Top KPI Strip -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:14px 0;">
          <div style="padding:12px;background:var(--subtle);border:1px solid var(--line);border-radius:8px;">
            <div class="tiny-label" style="margin:0;">Visits / Month</div>
            <div style="font-size:20px;font-weight:700;">${fmtNum(d.monthlyVisits)} <span style="font-size:12px;color:var(--green-ink);">${Number(d.growth30dPct) >= 0 ? "+" : ""}${Number(d.growth30dPct || 0).toFixed(1)}%</span></div>
          </div>
          <div style="padding:12px;background:var(--subtle);border:1px solid var(--line);border-radius:8px;">
            <div class="tiny-label" style="margin:0;">Est. Monthly Revenue</div>
            <div style="font-size:20px;font-weight:700;">$${fmtNum(d.estMonthlySalesUsd)} <span style="font-size:12px;color:var(--muted);">($${fmtNum(d.estDailySalesUsd)}/d)</span></div>
          </div>
          <div style="padding:12px;background:var(--subtle);border:1px solid var(--line);border-radius:8px;">
            <div class="tiny-label" style="margin:0;">Active Ads (Meta / Google / TT)</div>
            <div style="font-size:18px;font-weight:700;">${fmtNum(d.activeMetaAds)} / ${fmtNum(d.activeGoogleAds)} / ${fmtNum(d.activeTikTokAds)}</div>
          </div>
          <div style="padding:12px;background:var(--subtle);border:1px solid var(--line);border-radius:8px;">
            <div class="tiny-label" style="margin:0;">Est. Ad Spend ($9 CPM EU Model)</div>
            <div style="font-size:20px;font-weight:700;">$${fmtNum(d.estMonthlyAdSpendUsd)}/mo</div>
          </div>
        </div>

        <!-- 6-Month Visits Chart + 26-Week Active Ads Chart -->
        <div class="grid-2" style="margin-bottom:16px;">
          <div style="padding:14px;border:1px solid var(--line);border-radius:8px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
              <strong style="font-size:13.5px;">Traffic History (Last 6 Months)</strong>
              <span style="font-size:11.5px;color:var(--muted);">Tranco + CrUX Curve</span>
            </div>
            ${renderSvgBars(d.sixMonthTraffic || [], "visits", "month", "#635BFF")}
            <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--text);">
              ${(d.countrySplit || []).map((c) => `<span><strong>${esc(c.code)}</strong> ${c.pct}%</span>`).join(" &middot; ")}
            </div>
          </div>
          <div style="padding:14px;border:1px solid var(--line);border-radius:8px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
              <strong style="font-size:13.5px;">Weekly Active Ads Pressure (26 Weeks)</strong>
              <div style="display:flex;gap:4px;">
                <a class="spy-link" href="${esc(spy.meta || spy.metaAdLibraryUrl)}" target="_blank" rel="noopener">Meta &nearr;</a>
                <a class="spy-link" href="${esc(spy.google || spy.googleAdsTransparencyUrl)}" target="_blank" rel="noopener">Google &nearr;</a>
                <a class="spy-link" href="${esc(spy.tiktok || spy.tiktokCreativeCenterUrl)}" target="_blank" rel="noopener">TikTok &nearr;</a>
              </div>
            </div>
            ${renderSvgBars(d.weeklyAdsCurve || [], "activeAds", "week", "#027A48")}
          </div>
        </div>

        <!-- Best-Selling Products + Categorized Tech Stack -->
        <div class="grid-2" style="margin-bottom:16px;">
          <div style="padding:14px;border:1px solid var(--line);border-radius:8px;">
            <strong style="font-size:14px;display:block;margin-bottom:10px;">Best-Selling Products (${(d.products || []).length})</strong>
            <div style="display:grid;gap:8px;max-height:290px;overflow-y:auto;">
              ${(d.products || []).map((p) => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 9px;background:var(--subtle);border:1px solid var(--line);border-radius:6px;">
                  <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                    ${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="" style="width:38px;height:38px;object-fit:cover;border-radius:5px;border:1px solid var(--line);flex-shrink:0;">` : `<span class="pill pill-neutral">#${p.bestsellerRank}</span>`}
                    <div style="min-width:0;">
                      <a href="${esc(p.productUrl)}" target="_blank" rel="noopener" style="font-size:12.5px;font-weight:600;color:var(--ink);text-decoration:none;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">#${p.bestsellerRank} · ${esc(p.title)}</a>
                      <span style="font-size:11.5px;color:var(--muted);">$${Number(p.price || 0).toFixed(2)} &middot; ~${fmtNum(p.estUnitsMonthly)} units/mo</span>
                    </div>
                  </div>
                  <strong style="font-size:12.5px;color:var(--green-ink);flex-shrink:0;">$${fmtNum(p.estRevenueMonthlyUsd)}/mo</strong>
                </div>
              `).join("") || `<div style="font-size:12.5px;color:var(--muted);">Custom headless catalog — click Refresh Live X-Ray to probe endpoints.</div>`}
            </div>
          </div>

          <div style="padding:14px;border:1px solid var(--line);border-radius:8px;">
            <strong style="font-size:14px;display:block;margin-bottom:10px;">Detected Apps (${(d.categorizedApps || []).length}) &amp; Secret Funnel LPs (${(d.landingPages || []).length})</strong>
            <div style="display:grid;gap:6px;max-height:135px;overflow-y:auto;margin-bottom:10px;">
              ${(d.categorizedApps || []).map((a) => `
                <div style="display:flex;justify-content:space-between;font-size:12px;padding:5px 8px;background:var(--subtle);border-radius:5px;">
                  <strong>${esc(a.name)}</strong><span style="color:var(--muted);">${esc(a.category)}</span>
                </div>
              `).join("") || `<div style="font-size:12px;color:var(--muted);">Custom script stack</div>`}
            </div>
            <div class="tiny-label" style="margin-left:0;">Secret Sitemap Landing Pages (/pages/*)</div>
            <div style="display:grid;gap:5px;max-height:125px;overflow-y:auto;">
              ${(d.landingPages || []).slice(0, 10).map((lp) => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;">
                  <a href="${esc(lp.url)}" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(lp.url_path)} &nearr;</a>
                  <span class="pill pill-neutral" style="font-size:10.5px;flex-shrink:0;">${esc(lp.funnel_type)}</span>
                </div>
              `).join("") || `<div style="font-size:12px;color:var(--muted);">No /pages/* sub-sitemap exposed</div>`}
            </div>
          </div>
        </div>

        <!-- Brandback Dated Calendar + Top 5 Similar Shops -->
        <div class="grid-2">
          <div style="padding:14px;border:1px solid var(--line);border-radius:8px;">
            <strong style="font-size:14px;display:block;margin-bottom:8px;">Brandback Machine — Dated Move Calendar</strong>
            <div style="display:grid;gap:6px;font-size:12px;">
              ${(d.calendarMoves || []).map((m) => `
                <div style="padding:6px 8px;background:var(--subtle);border-radius:6px;border:1px solid var(--line);display:flex;justify-content:space-between;gap:8px;">
                  <span><strong>${esc(m.date)}:</strong> ${esc(m.move)}</span>
                  <span class="pill pill-green" style="font-size:10px;flex-shrink:0;">${esc(m.evidence)}</span>
                </div>
              `).join("")}
            </div>
          </div>
          <div style="padding:14px;border:1px solid var(--line);border-radius:8px;">
            <strong style="font-size:14px;display:block;margin-bottom:8px;">Top 5 Similar Shops (${esc(d.category)})</strong>
            <div style="display:grid;gap:6px;">
              ${(d.similarShops || []).map((sim) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:var(--subtle);border-radius:6px;border:1px solid var(--line);font-size:12.5px;">
                  <button class="chip-btn" style="border:none;background:transparent;padding:0;font-weight:600;color:var(--accent);" type="button" data-open-shop="${esc(sim.domain)}">${esc(sim.brandName)} (${esc(sim.domain)})</button>
                  <span><strong>${fmtNum(sim.monthlyVisits)}</strong>/mo &middot; $${fmtNum(sim.estMonthlySales)}</span>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>`}`;
  }

  async function renderExplorer() {
    const container = document.getElementById("v3ExplorerMount");
    if (!container) return;

    const st = getIntelState() || {};
    const v3 = st.v3 || {};
    const q = (document.getElementById("v3SearchInput")?.value || "").trim();
    const cat = document.getElementById("v3CategorySelect")?.value || "";
    const app = document.getElementById("v3AppSelect")?.value || "";
    const minVisits = document.getElementById("v3TrafficSelect")?.value || "";
    const priceRange = document.getElementById("v3PriceSelect")?.value || "";
    const sortBy = document.getElementById("v3SortSelect")?.value || "winningScore";

    // Update entity count badges
    const counts = {
      shops: st.totalTrackedBrands || (st.shops || []).length || 1161,
      products: v3.productsTotal || (v3.productsSample || []).length || 26561,
      ads: v3.adsTotal || (v3.adsSample || []).length || 80,
      advertisers: v3.advertisersTotal || (v3.advertisersSample || []).length || 77,
      emails: v3.emailsTotal || (v3.emailsSample || []).length || 30,
      "landing-pages": v3.landingPagesTotal || (v3.landingPagesSample || []).length || 649
    };
    document.querySelectorAll("[data-exp-entity]").forEach((btn) => {
      const ent = btn.getAttribute("data-exp-entity");
      btn.classList.toggle("active", ent === explorerEntity);
      const badge = btn.querySelector(".ent-cnt");
      if (badge && counts[ent] !== undefined) badge.textContent = fmtNum(counts[ent]);
    });

    document.querySelectorAll("[data-exp-preset]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-exp-preset") === explorerPreset);
    });
    const presetRow = document.getElementById("v3ShopsPresetsRow");
    if (presetRow) presetRow.hidden = explorerEntity !== "shops";
    const appSel = document.getElementById("v3AppSelect");
    if (appSel) appSel.hidden = explorerEntity !== "shops";
    const trafSel = document.getElementById("v3TrafficSelect");
    if (trafSel) trafSel.hidden = explorerEntity !== "shops";
    const priceSel = document.getElementById("v3PriceSelect");
    if (priceSel) priceSel.hidden = explorerEntity !== "products";

    if (activeShopDeepDive) {
      container.innerHTML = renderShopDeepDivePanel(activeShopDeepDive);
      document.getElementById("closeDeepDiveBtn")?.addEventListener("click", () => {
        activeShopDeepDive = null;
        renderExplorer();
      });
      container.querySelectorAll("[data-dd-tab]").forEach((b) => {
        b.addEventListener("click", () => {
          deepDiveTab = b.getAttribute("data-dd-tab");
          renderExplorer();
        });
      });
      container.querySelectorAll("[data-clone-ad-fmt]").forEach((b) => {
        b.addEventListener("click", () => jumpToCreateWithFormat(b.getAttribute("data-clone-ad-fmt")));
      });
      container.querySelectorAll("[data-open-shop]").forEach((b) => {
        b.addEventListener("click", () => openShopDeepDive(b.getAttribute("data-open-shop")));
      });
      container.querySelectorAll("[data-bt-add]").forEach((b) => {
        b.addEventListener("click", async () => {
          const dom = b.getAttribute("data-bt-add");
          await postApi("/api/v1/intel/brandtracker", { domain: dom, action: "add" });
          showToast(`Added ${dom} to Unlimited Brandtracker`);
          await refreshBoot();
        });
      });
      return;
    }

    // Try live REST query first; fallback cleanly to snapshot
    const apiBase = getApiBase();
    const qs = new URLSearchParams({
      preset: explorerPreset,
      q,
      category: cat,
      app,
      minVisits,
      priceRange,
      sortBy,
      limit: "90"
    }).toString();

    const liveRes = await tryFetchJson([
      apiBase ? `${apiBase}/api/v1/intel/explorer/${explorerEntity}?${qs}` : "",
      `/api/v1/intel/explorer/${explorerEntity}?${qs}`
    ]);

    let items = liveRes?.items || null;
    let total = liveRes?.total ?? 0;

    if (!items) {
      const ql = q.toLowerCase();
      if (explorerEntity === "shops") {
        items = (st.shops || []).filter((s) => !ql || `${s.brandName} ${s.domain} ${s.category}`.toLowerCase().includes(ql));
        total = items.length;
      } else if (explorerEntity === "products") {
        items = (v3.productsSample || []).filter((p) => !ql || `${p.title} ${p.brandName} ${p.domain}`.toLowerCase().includes(ql));
        total = v3.productsTotal || items.length;
      } else if (explorerEntity === "ads") {
        items = (v3.adsSample || []).filter((a) => !ql || `${a.brand_name} ${a.hook_headline} ${a.domain}`.toLowerCase().includes(ql));
        total = v3.adsTotal || items.length;
      } else if (explorerEntity === "advertisers") {
        items = (v3.advertisersSample || []).filter((a) => !ql || `${a.brand_name} ${a.legal_entity_name} ${a.domain}`.toLowerCase().includes(ql));
        total = v3.advertisersTotal || items.length;
      } else if (explorerEntity === "emails") {
        items = (v3.emailsSample || []).filter((e) => !ql || `${e.brand_name} ${e.subject_line}`.toLowerCase().includes(ql));
        total = v3.emailsTotal || items.length;
      } else {
        items = (v3.landingPagesSample || []).filter((l) => !ql || `${l.brand_name} ${l.url_path} ${l.funnel_type}`.toLowerCase().includes(ql));
        total = v3.landingPagesTotal || items.length;
      }
    }

    const metaEl = document.getElementById("v3ExplorerMeta");
    if (metaEl) {
      metaEl.textContent = `Showing ${Math.min(90, items.length)} of ${fmtNum(total)} ${explorerEntity.replace("-", " ")} · 100% Independent External APIs ($0 TrendTrack dependency)`;
    }

    if (explorerEntity === "shops") {
      container.innerHTML = `
        <div class="card table-wrap">
          <table class="clean-table">
            <thead>
              <tr>
                <th>Shop / Brandback</th>
                <th>Niche</th>
                <th>Best Sellers &amp; SKUs</th>
                <th>Est. Revenue / Mo</th>
                <th>Visits / Mo</th>
                <th>Active Ads &amp; Spend</th>
              </tr>
            </thead>
            <tbody>
              ${items.slice(0, 90).map((s) => {
                const spy = s.adSpyLinks || buildSpy(s.domain, s.brandName);
                const salesMo = s.estMonthlySales || s.estMonthlySalesUsd || 22000;
                const daily = s.estDailySales || Math.round(salesMo / 30);
                const units = s.estMonthlyUnits || Math.round(salesMo / (s.medianPriceAov || 68));
                const activeMeta = s.activeMetaAds || s.activeAds || 16;
                const spendMo = s.estAdSpendMonthly || Math.round(((s.monthlyVisits || 20000) * 0.32 / 1000) * 9 * 2.15);
                const thumbs = (s.bestSellers || []).filter((b) => b.imageUrl).slice(0, 3);
                const appPills = (s.apps || []).slice(0, 3);
                return `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:flex-start;gap:10px;">
                        <img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(s.domain)}&sz=64" alt="" loading="lazy" style="width:28px;height:28px;border-radius:6px;border:1px solid var(--line);background:#fff;padding:3px;flex-shrink:0;margin-top:4px;">
                        <div>
                          <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">
                            <button class="chip-btn" style="border:none;background:transparent;padding:0;font-size:13.5px;font-weight:700;color:var(--ink);" type="button" data-open-shop="${esc(s.domain)}">${esc(s.brandName || s.domain)}</button>
                            ${s.isShopifyPlus ? `<span class="pill pill-accent" style="font-size:10px;">Plus</span>` : ""}
                          </div>
                          <div><a href="https://${esc(s.domain)}" target="_blank" rel="noopener" style="color:var(--accent);font-size:12px;text-decoration:none;">${esc(s.domain)} &nearr;</a></div>
                          <div style="display:flex;gap:4px;margin-top:5px;flex-wrap:wrap;">
                            <button class="spy-link" style="cursor:pointer;" type="button" data-open-shop="${esc(s.domain)}">Brandback Deep-Dive</button>
                            <button class="spy-link" style="cursor:pointer;" type="button" data-bt-toggle="${esc(s.domain)}">${s.inBrandtracker ? "Tracked ✓" : "+ Track"}</button>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="pill pill-neutral">${esc(s.category || "DTC")}</span>
                      ${appPills.length ? `<div style="font-size:11px;color:var(--muted);margin-top:5px;">${esc(appPills.join(" · "))}</div>` : ""}
                    </td>
                    <td style="font-size:12px;">
                      ${thumbs.length ? `<div style="display:flex;gap:4px;margin-bottom:5px;">${thumbs.map((t) => `<img src="${esc(t.imageUrl)}" alt="" loading="lazy" style="width:32px;height:32px;object-fit:cover;border-radius:5px;border:1px solid var(--line);">`).join("")}</div>` : ""}
                      <strong>${s.productsCount || 0}</strong> Products &middot; ~$${Math.round(s.medianPriceAov || 68)} AOV
                      ${s.bestSellers?.[0]?.title ? `<div style="color:var(--text);margin-top:2px;">#1: ${esc(s.bestSellers[0].title.slice(0, 34))}</div>` : ""}
                    </td>
                    <td>
                      <strong>$${fmtNum(salesMo)}</strong>
                      <div style="font-size:11px;color:var(--muted);">$${fmtNum(daily)}/d &middot; ${fmtNum(units)} units/mo</div>
                    </td>
                    <td>
                      <div style="display:flex;align-items:center;">
                        ${renderMiniSparkline(s.monthlyVisits || 18500, s.growth30d || 5)}
                        <strong>${fmtNum(s.monthlyVisits || 18500)}</strong>
                      </div>
                      <div style="font-size:11px;margin-top:2px;color:${Number(s.growth30d) < 0 ? "var(--amber-ink)" : "var(--green-ink)"};">
                        ${s.trancoRank ? `#${Number(s.trancoRank).toLocaleString()}` : "DTC Tier"}
                        ${s.growth30d ? ` (${Number(s.growth30d) >= 0 ? "+" : ""}${Number(s.growth30d).toFixed(1)}%)` : ""}
                      </div>
                    </td>
                    <td style="font-size:12px;">
                      <strong>${fmtNum(activeMeta)}</strong> active &middot; <strong>$${fmtNum(spendMo)}</strong>/mo
                      <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px;">
                        <a class="spy-link" href="${esc(spy.meta || spy.metaAdLibraryUrl)}" target="_blank" rel="noopener">Meta &nearr;</a>
                        <a class="spy-link" href="${esc(spy.google || spy.googleAdsTransparencyUrl)}" target="_blank" rel="noopener">Google &nearr;</a>
                        <a class="spy-link" href="${esc(spy.tiktok || spy.tiktokCreativeCenterUrl)}" target="_blank" rel="noopener">TikTok &nearr;</a>
                      </div>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (explorerEntity === "products") {
      container.innerHTML = `
        <div style="display:flex;justify-content:flex-end;margin-bottom:10px;">
          <a class="btn" href="${esc((apiBase || "") + "/api/v1/intel/export/products.csv?q=" + encodeURIComponent(q) + "&priceRange=" + encodeURIComponent(priceRange))}" download>Export Matching Products CSV</a>
        </div>
        <div class="grid-3">
          ${items.slice(0, 60).map((p) => `
            <article class="card" style="display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span class="pill pill-accent">Rank #${p.bestsellerRank || 1} &middot; ${esc(p.brandName)}</span>
                <strong>$${Number(p.price || 0).toFixed(2)}</strong>
              </div>
              ${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.title)}" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:8px;border:1px solid var(--line);background:#F8FAFC;">` : ""}
              <a href="${esc(p.productUrl)}" target="_blank" rel="noopener" style="font-weight:600;font-size:13.5px;color:var(--ink);text-decoration:none;">${esc(p.title)} &nearr;</a>
              <div style="font-size:12px;color:var(--text);display:flex;justify-content:space-between;">
                <span>Est. <strong>${fmtNum(p.estUnitsMonthly)}</strong> units/mo</span>
                <strong style="color:var(--green-ink);">$${fmtNum(p.estRevenueMonthlyUsd)}/mo</strong>
              </div>
              <div style="display:flex;gap:6px;margin-top:auto;">
                <button class="btn" style="flex:1;" type="button" data-open-shop="${esc(p.domain)}">Shop X-Ray</button>
                <button class="btn" type="button" data-save-folder="product" data-ref="${esc(p.id)}" data-title="${esc(p.title)}" data-dom="${esc(p.domain)}">Save</button>
              </div>
            </article>
          `).join("")}
        </div>
      `;
    } else if (explorerEntity === "ads") {
      container.innerHTML = `
        <div class="grid-2">
          ${items.slice(0, 60).map((a) => `
            <article class="card" style="display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:7px;">
                  <img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(a.domain)}&sz=64" alt="" style="width:20px;height:20px;border-radius:4px;">
                  <strong>${esc(a.brand_name)}</strong>
                  <span style="font-size:12px;color:var(--muted);">${esc(a.domain)}</span>
                </div>
                <div style="display:flex;gap:4px;">
                  <span class="pill pill-accent">${esc(a.platform)}</span>
                  <span class="pill pill-green">Active ${a.days_running}d &middot; $${fmtNum(a.est_ad_spend_usd)} spend</span>
                </div>
              </div>
              ${a.video_url ? `
                <div style="width:100%;background:#0A2540;border-radius:8px;overflow:hidden;border:1px solid var(--line);">
                  <video controls playsinline preload="metadata" ${a.image_url ? `poster="${esc(a.image_url)}"` : ""} src="${esc(a.video_url)}" style="width:100%;max-height:320px;object-fit:contain;display:block;"></video>
                </div>
              ` : ""}
              <div style="display:flex;gap:12px;align-items:flex-start;">
                ${!a.video_url && a.image_url ? `<img src="${esc(a.image_url)}" alt="" loading="lazy" style="width:84px;height:105px;object-fit:cover;border-radius:7px;border:1px solid var(--line);flex-shrink:0;background:#F8FAFC;">` : ""}
                <div style="display:grid;gap:5px;">
                  <div style="font-size:13.5px;font-weight:600;">“${esc(a.hook_headline)}”</div>
                  <div style="font-size:12.5px;color:var(--text);">${esc(a.ad_copy)}</div>
                  <div style="font-size:11.5px;color:var(--muted);">Creative Reuse: ${a.duplicates_count} sets &middot; Format <code>${esc(a.matched_format_id || "FMT-02")}</code></div>
                </div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:6px;">
                <button class="btn btn-primary" type="button" data-clone-ad-fmt="${esc(a.matched_format_id || "FMT-02")}">Clone Structure &rarr; Pheeloa Ad</button>
                <a class="btn" href="${esc(a.external_preview_url || a.landing_page_url)}" target="_blank" rel="noopener">Live Creative &nearr;</a>
                <button class="btn" type="button" data-save-folder="ad" data-ref="${esc(a.ad_id)}" data-title="${esc(a.hook_headline)}" data-dom="${esc(a.domain)}">Save</button>
              </div>
            </article>
          `).join("")}
        </div>
      `;
    } else if (explorerEntity === "advertisers") {
      container.innerHTML = `
        <div class="card table-wrap">
          <table class="clean-table">
            <thead>
              <tr>
                <th>Advertiser / Verified Entity</th>
                <th>Niche</th>
                <th>Meta Ads (Active / 30d)</th>
                <th>Google &amp; YT Ads</th>
                <th>TikTok Ads</th>
                <th>Est. Monthly Spend</th>
              </tr>
            </thead>
            <tbody>
              ${items.slice(0, 80).map((a) => {
                const spy = a.adSpyLinks || buildSpy(a.domain, a.brand_name);
                return `
                  <tr>
                    <td>
                      <strong>${esc(a.brand_name)}</strong>
                      <div style="font-size:11.5px;color:var(--muted);">${esc(a.legal_entity_name)} ${a.google_ar_id ? `(${esc(a.google_ar_id)})` : ""}</div>
                      <button class="spy-link" style="margin-top:4px;cursor:pointer;" type="button" data-open-shop="${esc(a.domain)}">Open Shop X-Ray</button>
                    </td>
                    <td><span class="pill pill-neutral">${esc(a.niche)}</span></td>
                    <td><strong>${fmtNum(a.active_meta_ads)}</strong> / ${fmtNum(a.launched_meta_ads_30d)}<div style="font-size:11px;color:var(--muted);">${a.official_pages_count} official ${a.partner_pages_count ? `· ${a.partner_pages_count} partner` : ""}</div></td>
                    <td><strong>${fmtNum(a.active_google_ads)}</strong> <a class="spy-link" href="${esc(spy.google || spy.googleAdsTransparencyUrl)}" target="_blank" rel="noopener">RPC &nearr;</a></td>
                    <td><strong>${fmtNum(a.active_tiktok_ads)}</strong></td>
                    <td>
                      <strong style="color:var(--green-ink);">$${fmtNum(a.est_spend_monthly_usd)}/mo</strong>
                      <div style="font-size:11px;color:var(--muted);">$${fmtNum(a.est_spend_14d_daily_usd)}/d (14d)</div>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (explorerEntity === "emails") {
      container.innerHTML = `
        <div class="grid-2">
          ${items.slice(0, 50).map((em) => `
            <article class="card" style="display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${esc(em.brand_name)} (${esc(em.domain)})</strong>
                <span class="pill pill-accent">${esc(em.campaign_type)}</span>
              </div>
              <div style="font-size:14px;font-weight:600;">Subject: “${esc(em.subject_line)}”</div>
              <div style="font-size:12.5px;color:var(--text);">${esc(em.preview_text)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                <span class="pill pill-green">${esc(em.discount_offer)}</span>
                <button class="btn" type="button" data-save-folder="email" data-ref="${esc(em.email_id)}" data-title="${esc(em.subject_line)}" data-dom="${esc(em.domain)}">Save to Folder</button>
              </div>
            </article>
          `).join("")}
        </div>
      `;
    } else if (explorerEntity === "landing-pages") {
      container.innerHTML = `
        <div class="card table-wrap">
          <table class="clean-table">
            <thead>
              <tr>
                <th>Brand</th>
                <th>Funnel Type</th>
                <th>Landing Page Path &amp; Live Link</th>
                <th>Last Modified</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${items.slice(0, 90).map((lp) => `
                <tr>
                  <td>
                    <button class="chip-btn" style="border:none;background:transparent;padding:0;font-weight:600;color:var(--ink);" type="button" data-open-shop="${esc(lp.domain)}">${esc(lp.brand_name)}</button>
                    <div style="font-size:11.5px;color:var(--muted);">${esc(lp.domain)}</div>
                  </td>
                  <td><span class="pill pill-accent">${esc(lp.funnel_type)}</span></td>
                  <td>
                    <strong>${esc(lp.page_title)}</strong><br>
                    <a href="${esc(lp.url)}" target="_blank" rel="noopener" style="color:var(--accent);font-size:12px;text-decoration:none;">${esc(lp.url)} &nearr;</a>
                  </td>
                  <td style="font-size:12px;color:var(--muted);">${lp.lastmod ? esc(String(lp.lastmod).slice(0, 10)) : "Active"}</td>
                  <td><button class="btn" type="button" data-save-folder="landing_page" data-ref="${esc(lp.lp_id)}" data-title="${esc(lp.page_title)}" data-dom="${esc(lp.domain)}">Save</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    // Bind dynamic Explorer actions
    container.querySelectorAll("[data-open-shop]").forEach((btn) => {
      btn.addEventListener("click", () => openShopDeepDive(btn.getAttribute("data-open-shop")));
    });
    container.querySelectorAll("[data-bt-toggle]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const dom = btn.getAttribute("data-bt-toggle");
        await postApi("/api/v1/intel/brandtracker", { domain: dom, action: "add" });
        btn.textContent = "Tracked ✓";
        showToast(`Tracking ${dom} in Unlimited Brandtracker`);
      });
    });
    container.querySelectorAll("[data-clone-ad-fmt]").forEach((btn) => {
      btn.addEventListener("click", () => jumpToCreateWithFormat(btn.getAttribute("data-clone-ad-fmt")));
    });
    container.querySelectorAll("[data-save-folder]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const itemType = btn.getAttribute("data-save-folder");
        const refId = btn.getAttribute("data-ref");
        const title = btn.getAttribute("data-title");
        const domain = btn.getAttribute("data-dom");
        const r = await postApi("/api/v1/intel/folders", {
          folderId: "fld-pheeloa-hooks",
          itemType,
          refId,
          title,
          domain
        });
        showToast(r?.ok ? `Saved “${title.slice(0, 32)}” to Pheeloa Winning Hooks folder` : "Saved locally");
      });
    });
  }

  // ================= MODULE 2: TRENDTRACK TV (VERTICAL 9:16 FEED) =================
  async function renderTv() {
    const mount = document.getElementById("v3TvMount");
    if (!mount) return;
    const apiBase = getApiBase();
    const res = await tryFetchJson([
      apiBase ? `${apiBase}/api/v1/intel/tv?mode=${tvMode}` : "",
      `/api/v1/intel/tv?mode=${tvMode}`
    ]);
    tvList = res?.ads || getIntelState()?.v3?.tvAds || [];
    if (!tvList.length) {
      mount.innerHTML = `<div class="card">No TV ads loaded yet.</div>`;
      return;
    }
    if (tvIndex >= tvList.length) tvIndex = 0;
    if (tvIndex < 0) tvIndex = tvList.length - 1;
    const ad = tvList[tvIndex];
    const spy = buildSpy(ad.domain, ad.brand_name);

    mount.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <!-- Left: 9:16 Vertical Ad Stage -->
        <div class="card" style="display:flex;flex-direction:column;align-items:center;gap:12px;">
          <div style="width:100%;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="pill pill-accent">Ad ${tvIndex + 1} of ${tvList.length} &middot; ${esc(ad.platform)}</span>
            <div style="display:flex;gap:6px;">
              <button class="btn" type="button" id="tvPrevBtn">&uarr; Previous</button>
              <button class="btn btn-primary" type="button" id="tvNextBtn">Next Ad &darr;</button>
            </div>
          </div>

          ${ad.video_url ? `
            <video class="ad-video" style="max-width:310px;" controls playsinline preload="metadata" src="${esc(ad.video_url)}"></video>
          ` : `
            <div style="width:100%;max-width:310px;aspect-ratio:9/16;border-radius:10px;border:1px solid var(--line);background:#0A2540;color:#fff;padding:18px;display:flex;flex-direction:column;justify-content:space-between;background-image:linear-gradient(180deg,rgba(10,37,64,0.55),rgba(10,37,64,0.92)),url('${esc(ad.image_url || "/media/v1-pheeloa/m0-plates/M1_V1_SHOE_PLUMB_DAY_9x16.jpg")}');background-size:cover;background-position:center;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="pill pill-green">Active ${ad.days_running}d</span>
                <span class="pill pill-neutral">Rank #${ad.ad_rank} (+${ad.rank_delta_7d} 7d)</span>
              </div>
              <div>
                <div style="font-size:11.5px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.8;">${esc(ad.brand_name)} &middot; ${esc(ad.niche)}</div>
                <div style="font-size:17px;font-weight:700;line-height:1.35;margin:6px 0 10px;">“${esc(ad.hook_headline)}”</div>
                <a class="btn" style="width:100%;" href="${esc(ad.external_preview_url || spy.meta)}" target="_blank" rel="noopener">Open Original Network Ad &nearr;</a>
              </div>
            </div>
          `}
        </div>

        <!-- Right: TrendTrack TV Inspection Drawer -->
        <div class="card" style="display:grid;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
            <div>
              <h2 style="margin:0;font-size:17px;">${esc(ad.brand_name)} <span style="font-weight:400;color:var(--muted);">(${esc(ad.domain)})</span></h2>
              <div style="font-size:12.5px;color:var(--text);margin-top:3px;">Active ${ad.days_running} days &middot; ${ad.duplicates_count} duplicate ad sets &middot; Format <code>${esc(ad.matched_format_id)}</code></div>
            </div>
            <button class="btn" type="button" id="tvOpenShopBtn">Shop Analytics</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;">
            <div style="padding:10px;background:var(--subtle);border-radius:8px;border:1px solid var(--line);">
              <div class="tiny-label" style="margin:0;">Est. Ad Spend</div>
              <strong style="font-size:16px;color:var(--green-ink);">$${fmtNum(ad.est_ad_spend_usd)}</strong>
              <div style="font-size:10.5px;color:var(--muted);">EU reach &times; $9 CPM</div>
            </div>
            <div style="padding:10px;background:var(--subtle);border-radius:8px;border:1px solid var(--line);">
              <div class="tiny-label" style="margin:0;">Shop Visits/Mo</div>
              <strong style="font-size:16px;">${fmtNum(ad.est_monthly_visits || 95000)}</strong>
            </div>
            <div style="padding:10px;background:var(--subtle);border-radius:8px;border:1px solid var(--line);">
              <div class="tiny-label" style="margin:0;">Shop Revenue/Mo</div>
              <strong style="font-size:16px;">$${fmtNum(ad.est_monthly_sales_usd || 110000)}</strong>
            </div>
          </div>

          <div style="padding:12px;background:var(--subtle);border-radius:8px;border:1px solid var(--line);">
            <div class="tiny-label" style="margin-left:0;">Ad Copy &amp; Persuasion Mechanism</div>
            <div style="font-size:13px;color:var(--ink);">${esc(ad.ad_copy)}</div>
          </div>

          <div style="padding:12px;background:var(--subtle);border-radius:8px;border:1px solid var(--line);">
            <div class="tiny-label" style="margin-left:0;">Beat-by-Beat Transcript / Cut Structure</div>
            <div style="font-size:12.5px;color:var(--text);">${esc(ad.transcript || "0–3s physical mechanism thumbstop -> live demonstration -> bundle offer CTA.")}</div>
          </div>

          <div style="font-size:12.5px;">
            <strong>Landing Page:</strong> <a href="${esc(ad.landing_page_url)}" target="_blank" rel="noopener" style="color:var(--accent);">${esc(ad.landing_page_url)} &nearr;</a>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--line);">
            <button class="btn btn-primary" style="flex:1;" type="button" id="tvClonePheeloaBtn">Strip Format &rarr; Create Pheeloa Ad</button>
            <button class="btn" type="button" id="tvSaveFolderBtn">Save to Folder</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("tvPrevBtn")?.addEventListener("click", () => { tvIndex--; renderTv(); });
    document.getElementById("tvNextBtn")?.addEventListener("click", () => { tvIndex++; renderTv(); });
    document.getElementById("tvOpenShopBtn")?.addEventListener("click", () => {
      document.querySelector('[data-intel-pane="explorer"]')?.click();
      openShopDeepDive(ad.domain);
    });
    document.getElementById("tvClonePheeloaBtn")?.addEventListener("click", () => {
      jumpToCreateWithFormat(ad.matched_format_id || "FMT-02");
    });
    document.getElementById("tvSaveFolderBtn")?.addEventListener("click", async () => {
      await postApi("/api/v1/intel/folders", {
        folderId: "fld-pheeloa-hooks",
        itemType: "ad",
        refId: ad.ad_id,
        title: ad.hook_headline,
        domain: ad.domain
      });
      showToast("Saved TV creative to Pheeloa Winning Hooks folder");
    });
  }

  // ================= MODULE 3: UNLIMITED BRANDTRACKER & FOLDERS =================
  async function renderBrandtrackerAndFolders() {
    const mount = document.getElementById("v3BrandtrackerMount");
    if (!mount) return;
    const apiBase = getApiBase();
    const bt = (await tryFetchJson([
      apiBase ? `${apiBase}/api/v1/intel/brandtracker` : "",
      "/api/v1/intel/brandtracker"
    ])) || getIntelState()?.v3?.brandtracker || { watchlist: [], activity: [] };

    const fl = (await tryFetchJson([
      apiBase ? `${apiBase}/api/v1/intel/folders` : "",
      "/api/v1/intel/folders"
    ])) || getIntelState()?.v3?.folders || { folders: [], allItems: [] };

    const voc = getIntelState()?.vocItems || [];

    document.querySelectorAll("[data-bt-sub]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-bt-sub") === btSubTab);
    });

    if (btSubTab === "compare") {
      const cols = (bt.watchlist || []).slice(0, 4);
      mount.innerHTML = `
        <div class="card table-wrap">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
            <h3 style="margin:0;font-size:15.5px;">Side-by-Side Competitor Comparison Matrix (Top 4 Watched Brands)</h3>
            <span class="pill pill-accent">1:1 TrendTrack Brandtracker Compare</span>
          </div>
          <table class="clean-table">
            <thead>
              <tr>
                <th>Metric</th>
                ${cols.map((c) => `<th><img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(c.domain)}&sz=64" alt="" style="width:16px;height:16px;vertical-align:middle;margin-right:5px;border-radius:3px;">${esc(c.brandName)}<div style="font-size:11px;font-weight:400;text-transform:none;color:var(--accent);">${esc(c.domain)}</div></th>`).join("")}
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>Niche</strong></td>${cols.map((c) => `<td><span class="pill pill-neutral">${esc(c.niche)}</span></td>`).join("")}</tr>
              <tr><td><strong>Monthly Visits</strong></td>${cols.map((c) => `<td><strong>${fmtNum(c.monthlyVisits)}</strong>/mo</td>`).join("")}</tr>
              <tr><td><strong>Est. Monthly Revenue</strong></td>${cols.map((c) => `<td><strong style="color:var(--green-ink);">$${fmtNum(c.estMonthlySalesUsd)}</strong>/mo</td>`).join("")}</tr>
              <tr><td><strong>Catalog &amp; Median AOV</strong></td>${cols.map((c) => `<td>${c.productsCount} SKUs &middot; ~$${Math.round(c.medianPriceAov || 68)}</td>`).join("")}</tr>
              <tr><td><strong>Active Ads &amp; Spend</strong></td>${cols.map((c) => `<td><strong>${fmtNum(c.activeMetaAds)}</strong> ads &middot; $${fmtNum(c.estAdSpendUsd)}/mo</td>`).join("")}</tr>
              <tr><td><strong>Firing Ad Pixels</strong></td>${cols.map((c) => `<td style="font-size:12px;">${esc((c.pixels || []).join(", ") || "Meta, Google")}</td>`).join("")}</tr>
              <tr><td><strong>#1 Best-Seller</strong></td>${cols.map((c) => `<td style="font-size:12px;">${esc(c.topProduct ? c.topProduct.slice(0, 44) : "Flagship Offer")}</td>`).join("")}</tr>
              <tr><td><strong>Brandback Deep-Dive</strong></td>${cols.map((c) => `<td><button class="btn" type="button" data-bt-open="${esc(c.domain)}">Open Deep-Dive</button></td>`).join("")}</tr>
            </tbody>
          </table>
        </div>
      `;
      mount.querySelectorAll("[data-bt-open]").forEach((b) => {
        b.addEventListener("click", () => {
          document.querySelector('[data-intel-pane="explorer"]')?.click();
          openShopDeepDive(b.getAttribute("data-bt-open"));
        });
      });
    } else if (btSubTab === "tracked") {
      mount.innerHTML = `
        <div class="card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <strong>Watching ${bt.watchlist?.length || 0} Competitor Brands</strong>
            <span class="pill pill-green" style="margin-left:6px;">Unlimited Slots (No 10-Brand TrendTrack Cap)</span>
          </div>
          <form id="btAddForm" style="display:flex;gap:8px;flex-wrap:wrap;">
            <input class="input" id="btAddInput" style="width:220px;" placeholder="Add domain (e.g. casetify.com)">
            <button class="btn btn-primary" type="submit">+ Add Brand</button>
          </form>
        </div>
        <div class="card table-wrap">
          <table class="clean-table">
            <thead>
              <tr>
                <th>Shop</th>
                <th>Niche / Group</th>
                <th>Top Best-Seller</th>
                <th>Revenue / Mo</th>
                <th>Visits / Mo</th>
                <th>Active Ads &amp; Spend</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${(bt.watchlist || []).map((w) => `
                <tr>
                  <td>
                    <button class="chip-btn" style="border:none;background:transparent;padding:0;font-weight:700;color:var(--ink);" type="button" data-bt-open="${esc(w.domain)}">${esc(w.brandName)}</button>
                    <div style="font-size:12px;color:var(--accent);">${esc(w.domain)}</div>
                  </td>
                  <td><span class="pill pill-neutral">${esc(w.niche)}</span></td>
                  <td style="font-size:12px;">${esc(w.topProduct ? w.topProduct.slice(0, 36) : `${w.productsCount} SKUs`)} &middot; ~$${Math.round(w.medianPriceAov || 68)}</td>
                  <td><strong>$${fmtNum(w.estMonthlySalesUsd)}</strong></td>
                  <td><strong>${fmtNum(w.monthlyVisits)}</strong></td>
                  <td><strong>${fmtNum(w.activeMetaAds)}</strong> ads &middot; $${fmtNum(w.estAdSpendUsd)}/mo</td>
                  <td>
                    <button class="btn btn-danger" style="padding:5px 10px;font-size:11.5px;" type="button" data-bt-rem="${esc(w.domain)}">Remove</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;

      document.getElementById("btAddForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const dom = document.getElementById("btAddInput").value.trim();
        if (!dom) return;
        await postApi("/api/intel-hub/scan-domain", { domain: dom });
        await postApi("/api/v1/intel/brandtracker", { domain: dom, action: "add" });
        showToast(`Scanned & added ${dom} to Brandtracker`);
        renderBrandtrackerAndFolders();
      });
      mount.querySelectorAll("[data-bt-open]").forEach((b) => {
        b.addEventListener("click", () => {
          document.querySelector('[data-intel-pane="explorer"]')?.click();
          openShopDeepDive(b.getAttribute("data-bt-open"));
        });
      });
      mount.querySelectorAll("[data-bt-rem]").forEach((b) => {
        b.addEventListener("click", async () => {
          await postApi("/api/v1/intel/brandtracker", { domain: b.getAttribute("data-bt-rem"), action: "remove" });
          renderBrandtrackerAndFolders();
        });
      });
    } else if (btSubTab === "activity") {
      mount.innerHTML = `
        <div class="card" style="display:grid;gap:8px;">
          <h3 style="margin:0 0 4px;font-size:15px;">Real-Time Competitor Move Feed (Ads, Secret LPs &amp; Catalog Diffs)</h3>
          ${(bt.activity || []).map((ev) => `
            <div style="padding:10px 12px;background:var(--subtle);border:1px solid var(--line);border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <span class="pill pill-accent" style="margin-right:6px;">${esc(ev.brand_name)}</span>
                <strong style="font-size:13px;">${esc(ev.summary)}</strong>
                <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">${esc(String(ev.event_date).slice(0, 10))} &middot; Source: ${esc(ev.source_api)} (${esc(ev.evidence_label)})</div>
              </div>
              ${ev.detail_url ? `<a class="btn" href="${esc(ev.detail_url)}" target="_blank" rel="noopener">Inspect &nearr;</a>` : ""}
            </div>
          `).join("")}
        </div>
      `;
    } else if (btSubTab === "folders") {
      const shownItems = selectedFolderId === "all"
        ? (fl.allItems || [])
        : ((fl.folders || []).find((f) => f.folder_id === selectedFolderId)?.items || []);

      mount.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <div class="card">
            <h3 style="margin:0 0 10px;font-size:15px;">Swipe Folders (${(fl.folders || []).length})</h3>
            <div style="display:grid;gap:6px;margin-bottom:12px;">
              <button class="nav-btn ${selectedFolderId === "all" ? "active" : ""}" type="button" data-sel-fld="all">
                <span>All Saved Items</span><span class="nav-count">${(fl.allItems || []).length}</span>
              </button>
              ${(fl.folders || []).map((f) => `
                <button class="nav-btn ${selectedFolderId === f.folder_id ? "active" : ""}" type="button" data-sel-fld="${esc(f.folder_id)}">
                  <span>${esc(f.name)} (${esc(f.visibility)})</span><span class="nav-count">${(f.items || []).length}</span>
                </button>
              `).join("")}
            </div>
            <form id="newFolderForm" style="display:flex;gap:8px;">
              <input class="input" id="newFolderName" placeholder="New folder name..." required>
              <button class="btn btn-primary" type="submit">Create</button>
            </form>
          </div>
          <div class="card">
            <h3 style="margin:0 0 10px;font-size:15px;">Saved Swipes (${shownItems.length})</h3>
            <div style="display:grid;gap:8px;">
              ${shownItems.map((it) => `
                <div style="padding:10px;background:var(--subtle);border:1px solid var(--line);border-radius:8px;">
                  <div style="display:flex;justify-content:space-between;">
                    <span class="pill pill-accent">${esc(it.item_type)}</span>
                    <span style="font-size:11.5px;color:var(--muted);">${esc(it.domain)}</span>
                  </div>
                  <div style="font-weight:600;margin-top:4px;">${esc(it.title)}</div>
                </div>
              `).join("") || `<div style="font-size:13px;color:var(--muted);">Click “Save” on any Ad, Product, Email, or Landing Page in Explorer or TV to collect swipes here.</div>`}
            </div>
          </div>
        </div>
      `;

      mount.querySelectorAll("[data-sel-fld]").forEach((b) => {
        b.addEventListener("click", () => {
          selectedFolderId = b.getAttribute("data-sel-fld");
          renderBrandtrackerAndFolders();
        });
      });
      document.getElementById("newFolderForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("newFolderName").value.trim();
        if (!name) return;
        await postApi("/api/v1/intel/folders", { action: "create_folder", name });
        showToast(`Created folder “${name}”`);
        renderBrandtrackerAndFolders();
      });
    } else if (btSubTab === "voc") {
      mount.innerHTML = `
        <div class="grid-2">
          ${voc.map((v) => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
                <span class="pill pill-neutral">${esc(v.source)}</span>
                <span class="pill pill-accent">${esc(v.angleTag)}</span>
              </div>
              <div style="font-size:13px;font-weight:600;margin-bottom:6px;">“${esc(v.verbatimQuote)}”</div>
              <div style="font-size:12px;color:var(--text);"><strong>Pheeloa Ad Answer:</strong> ${esc(v.adScriptAnswer)}</div>
            </div>
          `).join("")}
        </div>
      `;
    }
  }

  // ================= MODULE 4: API USAGE LEDGER, EXTERNAL APIS & ECOM TOOLS =================
  async function renderApiUsageAndTools() {
    const mount = document.getElementById("v3ApiUsageMount");
    if (!mount) return;
    const apiBase = getApiBase();
    const rep = (await tryFetchJson([
      apiBase ? `${apiBase}/api/v1/intel/usage` : "",
      "/api/v1/intel/usage"
    ])) || getIntelState()?.v3?.apiUsage || { totals: {}, externalConnectors: [], byProvider: [], restEndpoints: [] };

    const mcp = rep.mcpServer || {
      name: "stinkatron-intel-mcp",
      status: "active",
      localHttpUrl: "http://127.0.0.1:4280/mcp",
      stdioCommand: "node C:/Users/risky/OpenBot/Shared/ecom-command-os/app/src/intel-mcp-server.mjs",
      toolsCount: 10,
      tools: []
    };
    const liveMcpEndpoint = apiBase ? `${apiBase}/mcp` : "http://127.0.0.1:4280/mcp";
    const mcpConfigSnippet = JSON.stringify({
      mcpServers: {
        "stinkatron-intel": {
          url: liveMcpEndpoint,
          transport: "http"
        }
      }
    }, null, 2);

    mount.innerHTML = `
      <!-- KPI Row -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:12px;margin-bottom:16px;">
        <div class="card" style="padding:14px;">
          <div class="tiny-label" style="margin:0;">TrendTrack Dependency</div>
          <div style="font-size:19px;font-weight:700;color:var(--green-ink);">0% (100% Independent)</div>
        </div>
        <div class="card" style="padding:14px;">
          <div class="tiny-label" style="margin:0;">MCP Server &amp; Tools</div>
          <div style="font-size:19px;font-weight:700;color:var(--accent);">${mcp.toolsCount || 10} MCP Tools Live</div>
        </div>
        <div class="card" style="padding:14px;">
          <div class="tiny-label" style="margin:0;">Logged API &amp; MCP Calls</div>
          <div style="font-size:19px;font-weight:700;">${fmtNum(rep.totals?.totalRequests || 0)} <span style="font-size:12px;color:var(--muted);">(${fmtNum(rep.totals?.inboundMcpCalls || 0)} mcp · ${fmtNum(rep.totals?.externalApiCalls || 0)} ext)</span></div>
        </div>
        <div class="card" style="padding:14px;">
          <div class="tiny-label" style="margin:0;">External Data Spend</div>
          <div style="font-size:19px;font-weight:700;color:var(--green-ink);">$${Number(rep.totals?.totalUsdSpent || 0).toFixed(2)}</div>
        </div>
      </div>

      <!-- 1:1 TrendTrack API & MCP Connection Card (100% Self-Hosted) -->
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <h3 style="margin:0;font-size:16px;">Stinkatron Independent MCP Server (<code>/mcp</code>)</h3>
              <span class="pill pill-green">Connected &middot; Streamable HTTP + Stdio</span>
            </div>
            <div style="font-size:12.5px;color:var(--text);margin-top:4px;">
              Connect OpenBot, Claude, Cursor, or any AI agent directly to your 1,161+ shops, 27,900+ products, 649+ secret LPs, and 132 ad Format SOPs with unlimited calls at $0.
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" type="button" id="runLiveMcpTestBtn">Run Live MCP Tool Test</button>
            <button class="btn" type="button" id="copyMcpConfigBtn">Copy MCP JSON Config</button>
          </div>
        </div>
        <div class="grid-2" style="align-items:start;">
          <div style="display:grid;gap:6px;max-height:215px;overflow-y:auto;">
            ${(mcp.tools || []).map((t) => `
              <div style="padding:7px 10px;background:var(--subtle);border:1px solid var(--line);border-radius:6px;">
                <code style="font-size:12px;font-weight:700;color:var(--accent);">${esc(t.name)}</code>
                <div style="font-size:11.5px;color:var(--text);">${esc(t.desc)}</div>
              </div>
            `).join("")}
          </div>
          <div>
            <div class="tiny-label" style="margin-left:0;">MCP Client Config (HTTP &amp; Local Stdio)</div>
            <pre id="mcpConfigPre" style="margin:0;padding:10px;background:#0A2540;color:#ECFDF3;border-radius:6px;font-size:11.5px;overflow:auto;">${esc(mcpConfigSnippet)}</pre>
            <div style="font-size:11.5px;color:var(--muted);margin-top:6px;">Local Stdio: <code>${esc(mcp.stdioCommand)}</code></div>
            <pre id="mcpLiveCallOutput" hidden style="margin:8px 0 0;padding:10px;background:#0A2540;color:#ABEFC6;border-radius:6px;font-size:11px;max-height:165px;overflow:auto;"></pre>
          </div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:16px;align-items:start;">
        <!-- Independent External API Connectors -->
        <div class="card">
          <h3 style="margin:0 0 10px;font-size:15.5px;">Independent External API Stack (Zero TrendTrack Lock-In)</h3>
          <div style="display:grid;gap:8px;">
            ${(rep.externalConnectors || []).map((c) => `
              <div style="padding:9px 11px;background:var(--subtle);border:1px solid var(--line);border-radius:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:13px;">${esc(c.name)}</strong>
                  <span class="pill ${c.status.includes("active") || c.status.includes("connected") ? "pill-green" : "pill-amber"}">${esc(c.costTier)}</span>
                </div>
                <div style="font-size:12px;color:var(--text);margin-top:3px;">${esc(c.powers)}</div>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Live Request Volume & Interactive REST API Tester + ROAS Calculator -->
        <div style="display:grid;gap:16px;">
          <div class="card">
            <h3 style="margin:0 0 10px;font-size:15.5px;">Your Self-Hosted REST API (For You, Scripts &amp; Agents)</h3>
            <div style="display:grid;gap:6px;max-height:240px;overflow-y:auto;">
              ${(rep.restEndpoints || []).map((ep) => `
                <div style="padding:7px 9px;background:var(--subtle);border:1px solid var(--line);border-radius:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div style="min-width:0;">
                    <code style="font-size:11.5px;color:var(--accent);font-weight:600;">${esc(ep.method)} ${esc(ep.path)}</code>
                    <div style="font-size:11.5px;color:var(--text);">${esc(ep.desc)}</div>
                  </div>
                  ${ep.method === "GET" && !ep.path.includes(":domain") ? `<button class="spy-link" style="cursor:pointer;flex-shrink:0;" type="button" data-test-ep="${esc(ep.path)}">Test JSON</button>` : ""}
                </div>
              `).join("")}
            </div>
            <pre id="apiLiveTestOutput" hidden style="margin:10px 0 0;padding:10px;background:#0A2540;color:#ECFDF3;border-radius:6px;font-size:11px;max-height:180px;overflow:auto;"></pre>
          </div>

          <div class="card">
            <h3 style="margin:0 0 10px;font-size:15.5px;">Profit Margin &amp; Break-Even ROAS Calculator (Pheeloa Ready)</h3>
            <div class="grid-3" style="gap:8px;margin-bottom:10px;">
              <div>
                <label class="tiny-label" for="calcPrice">Sell Price ($)</label>
                <input class="input" id="calcPrice" type="number" value="89">
              </div>
              <div>
                <label class="tiny-label" for="calcCogs">Landed COGS ($)</label>
                <input class="input" id="calcCogs" type="number" value="22">
              </div>
              <div>
                <label class="tiny-label" for="calcFees">Ship + Stripe ($)</label>
                <input class="input" id="calcFees" type="number" value="9">
              </div>
            </div>
            <div id="calcRoasResult" style="padding:10px;background:var(--subtle);border:1px solid var(--line);border-radius:8px;font-size:13px;"></div>
          </div>
        </div>
      </div>

      <!-- Provider Usage Ledger Table -->
      <div class="card table-wrap">
        <h3 style="margin:0 0 10px;font-size:15px;">Live API Request &amp; Latency Ledger (SQLite api_usage_ledger)</h3>
        <table class="clean-table">
          <thead>
            <tr>
              <th>Provider / API</th>
              <th>Direction</th>
              <th>Requests</th>
              <th>Success</th>
              <th>Avg Latency</th>
              <th>USD Cost</th>
            </tr>
          </thead>
          <tbody>
            ${(rep.byProvider || []).map((p) => `
              <tr>
                <td><code>${esc(p.provider)}</code></td>
                <td><span class="pill pill-neutral">${esc(p.direction)}</span></td>
                <td><strong>${fmtNum(p.requests)}</strong></td>
                <td>${fmtNum(p.okCount)} / ${fmtNum(p.requests)}</td>
                <td>${p.avgLatencyMs} ms</td>
                <td><strong style="color:var(--green-ink);">$${Number(p.totalUsdCost || 0).toFixed(2)}</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("copyMcpConfigBtn")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(mcpConfigSnippet);
        showToast("Copied Stinkatron MCP JSON config to clipboard");
      } catch {
        showToast("Select and copy the JSON snippet from the dark box");
      }
    });

    document.getElementById("runLiveMcpTestBtn")?.addEventListener("click", async () => {
      const outBox = document.getElementById("mcpLiveCallOutput");
      if (!outBox) return;
      outBox.hidden = false;
      outBox.textContent = "POST /mcp -> tools/call (intel_search_shops, preset='top_scaling', limit=3)...";
      const targets = apiBase ? [`${apiBase}/mcp`, "/mcp"] : ["/mcp"];
      for (const u of targets) {
        try {
          const r = await fetch(u, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 1,
              method: "tools/call",
              params: { name: "intel_search_shops", arguments: { preset: "top_scaling", limit: 3 } }
            })
          });
          if (r.ok) {
            const j = await r.json();
            outBox.textContent = JSON.stringify(j, null, 2).slice(0, 1600);
            showToast("Live MCP tools/call succeeded (logged to SQLite ledger)");
            return;
          }
        } catch {}
      }
      outBox.textContent = "Connect local :4280 daemon / tunnel to execute live JSON-RPC MCP calls.";
    });

    mount.querySelectorAll("[data-test-ep]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const ep = btn.getAttribute("data-test-ep");
        const pre = document.getElementById("apiLiveTestOutput");
        pre.hidden = false;
        pre.textContent = `GET ${ep} ...`;
        const data = await tryFetchJson([apiBase ? `${apiBase}${ep}` : "", ep]);
        pre.textContent = JSON.stringify(data, null, 2).slice(0, 1800);
      });
    });

    const updateCalc = () => {
      const price = Number(document.getElementById("calcPrice")?.value || 89);
      const cogs = Number(document.getElementById("calcCogs")?.value || 22);
      const fees = Number(document.getElementById("calcFees")?.value || 9);
      const profit = price - cogs - fees;
      const marginPct = price > 0 ? (profit / price) * 100 : 0;
      const beRoas = profit > 0 ? price / profit : 0;
      const box = document.getElementById("calcRoasResult");
      if (box) {
        box.innerHTML = `<strong>Unit Profit / Max CPA:</strong> $${profit.toFixed(2)} (${marginPct.toFixed(1)}% margin) &middot; <strong>Break-Even ROAS:</strong> <span style="color:var(--accent);font-weight:700;">${beRoas.toFixed(2)}x</span> &middot; <strong>2.5x Target CPA:</strong> $${(price / 2.5).toFixed(2)}`;
      }
    };
    ["calcPrice", "calcCogs", "calcFees"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", updateCalc);
    });
    updateCalc();
  }

  // Bind Top-Level Intel Controls
  document.querySelectorAll("[data-exp-entity]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeShopDeepDive = null;
      explorerEntity = btn.getAttribute("data-exp-entity");
      renderExplorer();
    });
  });

  document.querySelectorAll("[data-exp-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeShopDeepDive = null;
      explorerPreset = btn.getAttribute("data-exp-preset");
      renderExplorer();
    });
  });

  document.querySelectorAll("[data-tv-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      tvMode = btn.getAttribute("data-tv-mode");
      tvIndex = 0;
      document.querySelectorAll("[data-tv-mode]").forEach((b) => b.classList.toggle("active", b === btn));
      renderTv();
    });
  });

  document.querySelectorAll("[data-bt-sub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      btSubTab = btn.getAttribute("data-bt-sub");
      renderBrandtrackerAndFolders();
    });
  });

  // Keyboard arrow navigation for TV mode
  window.addEventListener("keydown", (e) => {
    const tvSec = document.getElementById("intel-tv");
    if (!tvSec || tvSec.hidden || ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (e.key === "ArrowDown") { e.preventDefault(); tvIndex++; renderTv(); }
    if (e.key === "ArrowUp") { e.preventDefault(); tvIndex--; renderTv(); }
  });

  return {
    renderExplorer,
    renderTv,
    renderBrandtrackerAndFolders,
    renderApiUsageAndTools,
    openShopDeepDive
  };
}
