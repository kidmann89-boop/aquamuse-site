// Catalog filters and sorting share one URL. Direct AQ links keep their product identity.
(() => {
  const link = document.createElement("link");
  link.rel = "canonical";
  const update = () => {
    const url = new URL("https://aquamuse.store/catalog.html");
    const code = new URLSearchParams(location.search).get("product")?.trim().toUpperCase();
    if (/^AQ[0-9]+$/.test(code)) url.searchParams.set("product", code);
    link.href = url.href;
  };
  update();
  document.head.append(link);
  window.addEventListener("popstate", update);
})();
