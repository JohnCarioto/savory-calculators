// Apply the saved light/dark choice before first paint (external file so the CSP allows it).
(function () {
  try {
    var saved = localStorage.getItem("savory-theme");
    if (saved === "dark" || saved === "light") document.documentElement.setAttribute("data-theme", saved);
  } catch (e) { /* storage unavailable: follow the system preference */ }
})();
