// Applies the saved theme before first paint. Kept as a file so the CSP can forbid inline scripts.
(function () {
  var theme = "light";
  try {
    var saved = localStorage.getItem("sd_theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    theme = saved === "dark" || (saved !== "light" && prefersDark) ? "dark" : "light";
  } catch {
    // Storage can be blocked; the light theme is a safe default.
  }
  document.documentElement.setAttribute("data-theme", theme);
})();
