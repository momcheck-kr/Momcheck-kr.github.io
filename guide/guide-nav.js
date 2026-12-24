/* 콩닥체크 가이드 공통 스크립트 — 가족용 안전 모드(?family=1)와 제휴 상품 카드 GA 이벤트를 처리합니다.
   - ?family=1 로 들어오면 localStorage.momcheck_family_mode = "1" 저장 (?family=0 이면 해제)
   - 가족용 모드에서는 html.is-family 클래스를 붙여 제휴 상품 카드·고지(.aff-card, .aff-notice)를 숨기고,
     같은 사이트 안의 링크(허브·상세·다른 가이드·콩닥체크 홈)에 family=1 을 붙여 유지
   - 외부 출처 링크(정부24·질병관리청·쿠팡 파트너스 등)는 건드리지 않습니다.
   - .aff-card a[data-ga-product] 클릭 시 GA4 coupang_click 전송 (?notrack=1·가족용 모드에서는 미전송) */
(function () {
  var params = null;
  try { params = new URLSearchParams(window.location.search); } catch (e) {}

  var family = false;
  if (params) {
    if (params.get("family") === "1") {
      try { localStorage.setItem("momcheck_family_mode", "1"); } catch (e) {}
    } else if (params.get("family") === "0") {
      try { localStorage.removeItem("momcheck_family_mode"); } catch (e) {}
    }
  }
  try {
    if (localStorage.getItem("momcheck_family_mode") === "1") family = true;
  } catch (e) {}

  window.__momcheckFamily = family;
  if (family) document.documentElement.classList.add("is-family");

  /* ---- GA4 coupang_click (제휴 상품 카드) ---- */
  var DUE_KEY = "due_date_v1";
  var DUE_CONFIRMED_KEY = "due_user_set_v1";
  var DEFAULT_DUE = "2027-07-01";

  /* 사용자가 직접 입력한 출산예정일이 있을 때만 주차 구간(0-12 ~ 37-40)을 보냅니다. 날짜·정확한 주차는 보내지 않습니다. */
  function getWeekBucket() {
    try {
      var stored = localStorage.getItem(DUE_KEY);
      if (!stored) return "unknown";
      if (stored === DEFAULT_DUE && localStorage.getItem(DUE_CONFIRMED_KEY) !== "1") return "unknown";
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      var due = new Date(stored + "T00:00:00");
      if (isNaN(due.getTime())) return "unknown";
      var diffDays = Math.round((due - today) / 86400000);
      if (diffDays < 0) return "unknown";
      var weeks = Math.floor(Math.max(0, 280 - diffDays) / 7);
      if (weeks <= 12) return "0-12";
      if (weeks <= 16) return "13-16";
      if (weeks <= 20) return "17-20";
      if (weeks <= 24) return "21-24";
      if (weeks <= 28) return "25-28";
      if (weeks <= 32) return "29-32";
      if (weeks <= 36) return "33-36";
      if (weeks <= 40) return "37-40";
    } catch (e) {}
    return "unknown";
  }

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest(".aff-card a[data-ga-product]") : null;
    if (!a) return;
    if (family) return;
    if (window["ga-disable-G-THHZSNQVGW"] === true) return;
    if (typeof window.gtag !== "function") return;
    window.gtag("event", "coupang_click", {
      tab: a.getAttribute("data-ga-tab") || "",
      placement: a.getAttribute("data-ga-placement") || "",
      product_name: a.getAttribute("data-ga-product") || "",
      article_slug: a.getAttribute("data-ga-article") || "",
      week_bucket: getWeekBucket(),
      transport_type: "beacon"
    });
  }, true);

  if (!family) return;

  function isInternal(u) {
    if (u.origin === window.location.origin) return true;
    return u.hostname === "momcheck-kr.github.io";
  }

  function apply() {
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var raw = a.getAttribute("href");
      if (!raw || raw.charAt(0) === "#") continue;
      if (/^(mailto:|tel:|javascript:|sms:|intent:)/i.test(raw)) continue;
      var u;
      try { u = new URL(raw, window.location.href); } catch (e) { continue; }
      if (!/^https?:$/.test(u.protocol)) continue;
      if (!isInternal(u)) continue;
      u.searchParams.set("family", "1");
      a.setAttribute("href", u.href);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
