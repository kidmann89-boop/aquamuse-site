(() => {
  if (location.hostname !== "aquamuse.store") return;

  const measurementId = "G-R0L0NVHCFB";
  const pageLocation = new URL(location.pathname, location.origin);
  const campaignParameters = ["utm_source", "utm_medium", "utm_campaign", "utm_id", "utm_content", "utm_term"];
  const currentParameters = new URLSearchParams(location.search);
  for (const parameter of campaignParameters) {
    const value = currentParameters.get(parameter);
    if (value) pageLocation.searchParams.set(parameter, value);
  }

  let pageReferrer = "";
  if (document.referrer) {
    const referrer = new URL(document.referrer);
    if (referrer.origin === location.origin) {
      referrer.search = "";
      referrer.hash = "";
    }
    pageReferrer = referrer.href;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    page_location: pageLocation.href,
    page_referrer: pageReferrer,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  function loadAnalyticsTag(src) {
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = src;
    document.head.append(tag);
  }

  loadAnalyticsTag("https://www.googletagmanager.com/gtag/js?id=" + measurementId);

  const metricaId = 114941200;
  window.ym = window.ym || function () {
    (window.ym.a = window.ym.a || []).push(arguments);
  };
  window.ym.l = Date.now();
  window.ym(metricaId, "init", {
    defer: true,
    clickmap: false,
    trackLinks: false,
    webvisor: false
  });
  window.ym(metricaId, "hit", pageLocation.href, { referer: pageReferrer });
  loadAnalyticsTag("https://mc.yandex.ru/metrika/tag.js?id=" + metricaId);
})();
