/* 콩닥체크 가이드 공통 스크립트 — 가족용 안전 모드(?family=1)를 가이드 ↔ 콩닥체크 홈 사이에서 이어 줍니다.
   - ?family=1 로 들어오면 localStorage.momcheck_family_mode = "1" 저장 (?family=0 이면 해제)
   - 가족용 모드에서는 같은 사이트 안의 링크(허브·상세·다른 가이드·콩닥체크 홈)에 family=1 을 붙여 유지
   - 외부 출처 링크(정부24·질병관리청 등)는 건드리지 않으며, 쿠팡 파트너스 링크는 이 페이지들에 없습니다. */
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
    family = params.get("family") === "1";
  }
  try {
    if (localStorage.getItem("momcheck_family_mode") === "1") family = true;
  } catch (e) {}

  window.__momcheckFamily = family;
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
