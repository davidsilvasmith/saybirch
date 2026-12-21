/* Saybirch: minimal HTTPS-only basic traffic measurement with user choice. */
(function installSaybirchAnalytics(win, doc) {
  "use strict";
  const id = "G-V4YGPWNVKZ";
  const storageKey = "saybirch-analytics-choice-v1";
  const allowedHosts = ["thesaybirch.com", "www.thesaybirch.com"];

  if (win.__saybirchAnalyticsInstalled) return;
  win.__saybirchAnalyticsInstalled = true;

  const isHearing = /^\/hearing(\/|$)/i.test(win.location.pathname);
  const isNoindex = Boolean(doc.querySelector('meta[name="robots"][content*="noindex" i]'));
  if (isHearing || isNoindex) return;

  const isLiveHttps =
    win.location.protocol === "https:" && allowedHosts.includes(win.location.hostname);

  const gpcActive = win.navigator && win.navigator.globalPrivacyControl === true;
  let choice = null;
  try {
    choice = win.localStorage.getItem(storageKey);
  } catch (_) {}

  const priorConsentZone = (() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      return tz.startsWith("Europe/");
    } catch (_) {
      return true;
    }
  })();

  const disableKey = "ga-disable-" + id;
  win[disableKey] = true;

  const normPath = (p) => {
    let out = String(p || "/")
      .replace(/\/index\.html$/i, "/")
      .replace(/\.html$/i, "");
    if (!out.startsWith("/")) out = "/" + out;
    if (!out.endsWith("/")) out += "/";
    return out;
  };

  const cleanPage = "https://thesaybirch.com" + normPath(win.location.pathname);

  let cleanReferrer = "";
  try {
    if (doc.referrer) {
      const refUrl = new URL(doc.referrer);
      const isWeb = refUrl.protocol === "https:" || refUrl.protocol === "http:";
      const isFormHost =
        refUrl.hostname === "docs.google.com" || refUrl.hostname === "forms.gle";
      if (isWeb && !isFormHost) cleanReferrer = refUrl.origin;
    }
  } catch (_) {}

  const denied = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  };

  let active = false;

  function canStart() {
    if (!isLiveHttps || gpcActive || choice === "decline") return false;
    if (priorConsentZone && choice !== "allow") return false;
    return true;
  }

  function clearCookies() {
    for (const item of doc.cookie.split(";")) {
      const name = item.split("=")[0].trim();
      if (name === "_ga" || name.startsWith("_ga_")) {
        doc.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax";
        doc.cookie = name + "=; Max-Age=0; Path=/; Domain=thesaybirch.com; SameSite=Lax";
      }
    }
  }

  function start() {
    if (active || !canStart()) return;
    active = true;
    win[disableKey] = false;
    win.dataLayer = win.dataLayer || [];
    win.gtag = function () {
      win.dataLayer.push(arguments);
    };
    win.gtag("consent", "default", denied);
    win.gtag("consent", "default", { ...denied, analytics_storage: "granted", region: ["US"] });
    if (choice === "allow") {
      win.gtag("consent", "update", { ...denied, analytics_storage: "granted" });
    }
    win.gtag("js", new Date());
    win.gtag("config", id, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: cleanPage,
      page_referrer: cleanReferrer,
    });
    win.gtag("event", "page_view", {
      send_to: id,
      page_location: cleanPage,
      page_referrer: cleanReferrer,
      page_title: doc.title,
    });
    const tag = doc.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    doc.head.appendChild(tag);
  }

  function stop() {
    const wasActive = active;
    active = false;
    win[disableKey] = true;
    if (wasActive && typeof win.gtag === "function") {
      win.gtag("consent", "update", denied);
    }
    clearCookies();
  }

  function saveChoice(val) {
    choice = val;
    try {
      win.localStorage.setItem(storageKey, val);
    } catch (_) {}
  }

  function make(tag, cls, text) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }

  const style = make("style");
  style.textContent =
    ".sb-analytics-panel{position:fixed;bottom:16px;right:16px;width:min(400px,calc(100% - 32px));z-index:10000;padding:16px;border:1px solid #ddd9cb;border-radius:12px;background:#fffdf7;color:#24251e;box-shadow:0 8px 24px #242a2224;font:14px/1.5 system-ui,sans-serif}.sb-analytics-panel[hidden]{display:none!important}.sb-analytics-panel p{margin:0 0 12px}.sb-analytics-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.sb-analytics-actions button{font:600 14px/1.2 system-ui,sans-serif;padding:9px 12px;border:1px solid #242a22;border-radius:7px;background:#fffdf7;color:#24251e;cursor:pointer}.sb-analytics-actions button.primary{background:#242a22;color:#fffdf7}.sb-analytics-actions a{color:#a33c22;text-decoration:underline}.sb-analytics-btn{font:inherit;background:transparent;color:inherit;border:0;text-decoration:underline;text-underline-offset:4px;cursor:pointer;padding:0}";
  doc.head.appendChild(style);

  const panel = make("section", "sb-analytics-panel");
  panel.id = "saybirch-analytics-preferences";
  panel.setAttribute("aria-label", "Analytics choices");
  panel.appendChild(
    make(
      "p",
      "",
      "Saybirch uses basic Google Analytics to count page visits. We do not use ads, Google Signals, or track form answers. You can allow or turn off analytics anytime."
    )
  );
  if (gpcActive) {
    panel.appendChild(
      make("p", "", "Your browser privacy signal (GPC) is on, so analytics is off.")
    );
  }
  const actions = make("div", "sb-analytics-actions");
  const allowBtn = make("button", "primary", "Allow analytics");
  const declineBtn = make("button", "", "Turn off analytics");
  const privacyLink = make("a", "", "Privacy notice");
  allowBtn.type = declineBtn.type = "button";
  if (gpcActive) allowBtn.disabled = true;
  privacyLink.href = "/privacy/";
  actions.appendChild(allowBtn);
  actions.appendChild(declineBtn);
  actions.appendChild(privacyLink);
  panel.appendChild(actions);
  doc.body.appendChild(panel);

  const footerBtn = make("button", "sb-analytics-btn", "Analytics choices");
  footerBtn.type = "button";
  footerBtn.setAttribute("aria-controls", panel.id);
  const footerShell = doc.querySelector("footer .shell") || doc.querySelector("footer") || doc.body;
  footerShell.appendChild(doc.createTextNode(" · "));
  footerShell.appendChild(footerBtn);

  function show(open) {
    panel.hidden = !open;
    footerBtn.setAttribute("aria-expanded", String(open));
  }

  allowBtn.addEventListener("click", () => {
    if (gpcActive) return;
    saveChoice("allow");
    show(false);
    if (active && typeof win.gtag === "function") {
      win.gtag("consent", "update", { ...denied, analytics_storage: "granted" });
    } else {
      start();
    }
  });

  declineBtn.addEventListener("click", () => {
    saveChoice("decline");
    show(false);
    stop();
  });

  footerBtn.addEventListener("click", () => {
    show(panel.hidden);
    if (!panel.hidden) (gpcActive ? declineBtn : allowBtn).focus();
  });

  const needsBannerPrompt = isLiveHttps && priorConsentZone && !gpcActive && choice === null;
  show(needsBannerPrompt);

  if (canStart()) {
    start();
  } else {
    stop();
  }
})(window, document);
