// Catalog filters and sorting share one URL. Direct AQ links keep their product identity.
(() => {
  // The Pages build fills this set with published pages only.
  const published = new Set([]);
  const link = document.createElement("link");
  link.rel = "canonical";
  const update = () => {
    const url = new URL("https://aquamuse.store/catalog.html");
    const code = new URLSearchParams(location.search).get("product")?.trim().toUpperCase();
    if (/^AQ[0-9]+$/.test(code)) url.searchParams.set("product", code);
    link.href = published.has(code) ? "https://aquamuse.store/" + code.toLowerCase() + ".html" : url.href;
  };
  update();
  document.head.append(link);
  window.addEventListener("popstate", update);
})();
