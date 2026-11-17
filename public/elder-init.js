(function () {
  try {
    var e = localStorage.getItem("warmage-elder") === "true";
    document.documentElement.setAttribute("data-elder", String(e));
  } catch (_) {}
})();