/* 시스템 트레이딩 공용 스크립트: 머리글(탭), 링크, 숫자 표시 */
(function () {
  // 화면 밝기: auto(휴대폰 설정 따라) · light · dark. 이 기기에 기억 (2026-12-02)
  var TKEY = "theme";
  function getTheme() { try { return localStorage.getItem(TKEY) || "auto"; } catch (e) { return "auto"; } }
  function applyTheme(t) { if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }
  applyTheme(getTheme());
  // 탭마다 바탕색 번갈아 (2026-12-10): 묶음 안 작은 탭 순서대로 회색+파랑 → 회색+초록 → …
  // 운용 > 한눈에(overview)만 전략 칸 원래 세 색(연한 파랑·핑크·초록)
  var TONE = { "score.html": "green", "five.html": "green", "bitgak.html": "green", "my_deungdae.html": "green", "overview.html": "orig" };
  var PAGE = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (TONE[PAGE]) document.documentElement.setAttribute("data-tone", TONE[PAGE]);
  var TICON = {
    auto: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"></path></svg>',
    light: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>',
    dark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path></svg>'
  };
  var TNAME = { auto: "자동(휴대폰 설정)", light: "밝게", dark: "어둡게" };
  function themeButton() {
    var t = getTheme();
    return '<button type="button" class="theme-btn" data-theme-btn aria-label="화면 밝기: ' + TNAME[t] + ' (누르면 바뀜)" title="화면 밝기: ' + TNAME[t] + '">' + TICON[t] + "</button>";
  }
  function wireTheme() {
    document.querySelectorAll("[data-theme-slot]").forEach(function (el) { el.innerHTML = themeButton(); });
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-theme-btn]"); if (!b) return;
      var order = ["auto", "light", "dark"], t = order[(order.indexOf(getTheme()) + 1) % 3];
      try { localStorage.setItem(TKEY, t); } catch (e) {}
      applyTheme(t);
      document.querySelectorAll("[data-theme-btn]").forEach(function (x) { x.outerHTML = themeButton(); });
    });
  }
  // 텔레그램·구글 시트 주소. 비어 있으면 버튼이 '준비 중'으로 보여요.
  var LINKS = { telegram: "https://t.me/ssistemd", sheet: "", member: "" };

  // 첫 화면: 주소로 오면 홈(home.html, 소개형), 설치한 앱은 시장(market.html). index.html은 home.html로 넘겨 주기만 함 (2026-12-02)
  // 탭 묶음: 큰 탭 2개 + 묶음 안의 작은 탭. 첫 페이지가 큰 탭의 기본 화면이에요.
  // 등대(ai_tide.html)는 회원 전용이라 탭에서 뺌 (2026-12-02)
  // 세 번째 값 true = 숨은 묶음: 그 페이지에 있거나, 이 기기에서 비밀번호를 기억해 둔 경우에만 탭이 보임 (본인 전용 my_*.html)
  // 처음 들어가는 길: 종 아이콘(app.html) 맨 아래 "내 화면 열기"
  var GROUPS = [
    ["시장", [["market.html", "시장 요약"], ["score.html", "매력 점수"], ["stocks.html", "개별주"]]],
    ["운용", [["overview.html", "한눈에"], ["five.html", "퇴근 후 5분"], ["tide.html", "TIDE"], ["alpha.html", "ALPHA"], ["bitgak.html", "빗각 파이널"]]],
    ["내 화면", [["my_tide.html", "TIDE 전체"], ["my_deungdae.html", "등대"], ["my_bitgak.html", "빗각 지금"]], true]
  ];

  var BELL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.7 21a2 2 0 0 1-3.4 0"></path></svg>';

  function header() {
    // 머리글은 홈과 같은 한 줄(이름 · 시장 · 운용 · 회원 · 밝기 · 알림). 묶음 안 작은 탭은 본문 맨 위 알약 탭으로 (2026-12-02)
    if (document.body.hasAttribute("data-plain")) return; // 홈(home.html)은 자기 머리글을 씀
    var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    var cur = null;
    GROUPS.forEach(function (g) { g[1].forEach(function (t) { if (t[0] === here) cur = g; }); });
    var mine = false; try { mine = !!localStorage.getItem("vault_pass"); } catch (e) {}
    var top = GROUPS.filter(function (g) { return !g[2] || g === cur || mine; }).map(function (g) {
      return '<a href="' + g[1][0][0] + '"' + (g === cur ? ' aria-current="page"' : "") + ">" + g[0] + "</a>";
    }).join("");
    var bellOn = here === "app.html" ? ' aria-current="page"' : "";
    var el = document.createElement("header");
    el.className = "hn";
    el.innerHTML = '<div class="in"><a class="b" href="home.html">시스템 트레이딩</a>' + top +
      themeButton() +
      '<a class="bell" href="app.html" title="앱 · 알림" aria-label="앱 · 알림"' + bellOn + ">" + BELL + "</a></div>";
    document.body.insertBefore(el, document.body.firstChild);
    if (cur && cur[1].length > 1) {
      var nav = document.createElement("nav");
      nav.className = "pagetabs"; nav.setAttribute("aria-label", cur[0]);
      nav.innerHTML = cur[1].map(function (t) { return '<a href="' + t[0] + '"' + (t[0] === here ? ' aria-current="page"' : "") + ">" + t[1] + "</a>"; }).join("");
      var main = document.querySelector("main.page") || document.querySelector("main");
      if (main) main.insertBefore(nav, main.firstChild);
      else { var w = document.createElement("div"); w.className = "pagetabs-wrap"; w.appendChild(nav); el.parentNode.insertBefore(w, el.nextSibling); } // 개별주처럼 main이 없는 페이지
      var c = nav.querySelector('[aria-current="page"]');
      if (c && c.scrollIntoView) { try { c.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {} }
    }
  }

  function links() {
    document.querySelectorAll("[data-link]").forEach(function (a) {
      var url = LINKS[a.getAttribute("data-link")];
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
      else { a.setAttribute("aria-disabled", "true"); a.removeAttribute("href"); a.title = "준비 중"; }
    });
  }

  window.MD = {
    json: function (url) {
      return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    },
    pct: function (v, d) {
      if (v === null || v === undefined || isNaN(v)) return "—";
      d = d === undefined ? 1 : d;
      return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d) + "%";
    },
    signed: function (v, d) {
      if (v === null || v === undefined || isNaN(v)) return "—";
      return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d === undefined ? 1 : d);
    },
    esc: function (s) {
      return String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    },
    md: function (iso) { // "2026-11-18" → "11.18"
      if (!iso) return "";
      var p = String(iso).slice(0, 10).split("-");
      return p.length === 3 ? p[1] + "." + p[2] : iso;
    }
  };

  // 앱(홈 화면에 추가)과 푸시 알림용 서비스 워커
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function (e) { console.log("[앱] 서비스 워커 등록 실패", e); });
    });
  }

  document.addEventListener("DOMContentLoaded", function () { header(); links(); wireTheme(); });
})();
