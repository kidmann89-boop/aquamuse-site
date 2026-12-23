const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".main-nav");
const whatsappMessage = "Здравствуйте! Хочу записаться на подбор белья в Aquamuse.";
const whatsappUrl = `https://wa.me/996550333087?text=${encodeURIComponent(whatsappMessage)}`;
const instagramUrl = "https://www.instagram.com/aquamuse.kg?igsh=Z3l3c3MxdXA5Ynk5";
const CATALOG_SYNC_URL =
  "https://admin.aquamuse.store/api/catalog-sync";
const ORDER_AVAILABILITY_URL = new URL("order-availability", CATALOG_SYNC_URL).href;
const productUnavailableMessage = "Этот товар сейчас недоступен для заказа.";
const CART_STORAGE_KEY = "aquamuseCart";
const HOME_CATALOG_MEDIA = {
  "AQ1": "assets/catalog-ambra-model.jpg",
  "AQ2": "assets/catalog-ambra-nude-model.jpg",
  "AQ3": "assets/catalog-ambra-smooth-model.jpg",
  "AQ4": "assets/catalog-ambra-lace-model.jpg",
  "AQ5": "assets/catalog-melle-lace-soft-model.jpg",
  "AQ6": "assets/catalog-melle-lace-underwire-model.jpg",
  "AQ7": "assets/catalog-melle-floral-lace-model.jpg",
  "AQ8": "assets/catalog-sermija-dots-black-model.jpg",
  "AQ9": "assets/catalog-sermija-ribbed-nude-model.jpg",
  "AQ10": "assets/catalog-melle-floral-white-model.jpg",
  "AQ11": "assets/catalog-melle-mesh-black-model.jpg",
  "AQ12": "assets/catalog-melle-mesh-nude-model.jpg",
  "AQ13": "assets/catalog-melle-smooth-nude-model.jpg",
  "AQ14": "assets/catalog-melle-ribbed-nude-model.jpg",
  "AQ15": "assets/catalog-melle-lace-taupe-model.jpg",
  "AQ16": "assets/catalog-sermija-dots-high-black-model.jpg",
  "AQ17": "assets/catalog-melle-lace-blush-panties-front.jpg",
  "AQ18": "assets/catalog-melle-lace-blush-high-panties-front.jpg",
  "AQ19": "assets/catalog-melle-lace-blush-bikini-panties-front.jpg",
  "AQ20": "assets/catalog-melle-lace-blush-classic-panties-front.jpg",
  "AQ21": "assets/catalog-melle-lace-blush-mesh-panties-front.jpg",
  "AQ23": "assets/catalog-melle-dots-black-bikini-panties-front.jpg",
  "AQ24": "assets/catalog-melle-dots-black-thong-panties-front.jpg",
  "AQ25": "assets/catalog-melle-floral-blush-thong-panties-front.jpg",
  "AQ26": "assets/catalog-melle-floral-white-thong-panties-front.jpg",
  "AQ27": "assets/catalog-melle-floral-blue-bikini-panties-front.jpg",
  "AQ28": "assets/catalog-melle-floral-black-bikini-panties-front.jpg",
  "AQ29": "assets/catalog-melle-lace-black-nude-bra-model-front.jpg",
  "AQ30": "assets/catalog-melle-lace-white-bra-model-front.jpg",
  "AQ31": "assets/catalog-melle-lace-ivory-bra-model-front.jpg",
  "AQ32": "assets/catalog-melle-lace-white-longline-bra-model-front.jpg",
  "AQ33": "assets/catalog-melle-lace-black-longline-bra-model-front.jpg",
  "AQ34": "assets/catalog-melle-black-beige-embroidered-bra-model-front.jpg",
  "AQ35": "assets/catalog-melle-black-beige-satin-bra-model-front.jpg",
  "AQ36": "assets/catalog-melle-black-bronze-leaf-bra-model-front.jpg",
  "AQ37": "assets/catalog-melle-black-geometric-bra-model-front.jpg",
  "AQ38": "assets/catalog-melle-black-beige-beaded-bra-model-front.jpg",
  "AQ39": "assets/catalog-melle-rose-embroidered-bra-model-front.jpg",
  "AQ40": "assets/catalog-melle-white-lace-panties-set.jpg",
  "AQ41": "assets/catalog-melle-black-lace-panties-set.jpg",
  "AQ42": "assets/catalog-melle-black-beige-high-panties-set.jpg",
  "AQ43": "assets/catalog-melle-white-high-lace-panties-set.jpg",
  "AQ44": "assets/catalog-melle-white-bikini-lace-panties-set.jpg",
  "AQ45": "assets/catalog-melle-white-high-mesh-lace-panties-set.jpg",
  "AQ46": "assets/catalog-melle-black-beige-mesh-lace-panties-set.jpg",
  "AQ47": "assets/catalog-melle-white-low-lace-panties-set.jpg",
  "AQ48": "assets/catalog-melle-white-classic-lace-panties-set.jpg",
  "AQ49": "assets/catalog-melle-black-low-lace-panties-set.jpg",
  "AQ50": "assets/catalog-melle-black-high-lace-panties-set.jpg",
  "AQ51": "assets/catalog-melle-black-high-lace-panties-alt-set.jpg",
  "AQ52": "assets/catalog-melle-black-classic-lace-panties-set.jpg",
  "AQ53": "assets/catalog-melle-blush-lace-panties-model-front.jpg"
};
let catalogSyncPayloadPromise = null;

const readCartItems = () => {
  try {
    const items = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(items) ? items : [];
  } catch (error) {
    return [];
  }
};

const writeCartItems = (items) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
};

const updateCartIndicators = () => {
  const count = readCartItems().length;
  document.querySelectorAll("[data-cart-count]").forEach((element) => {
    element.textContent = String(count);
  });
  document.querySelectorAll(".header-cart").forEach((element) => {
    element.classList.toggle("has-items", count > 0);
  });
};

if (toggle && nav) {
  const instagram = document.createElement("a");
  instagram.className = "menu-instagram";
  instagram.href = instagramUrl;
  instagram.target = "_blank";
  instagram.rel = "noopener";
  instagram.textContent = "Instagram";
  nav.appendChild(instagram);
  const closeMenu = () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  };
  nav.addEventListener("click", closeMenu);
  document.addEventListener("click", event => {
    if (!toggle.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      closeMenu();
      toggle.focus();
    }
  });
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

document.querySelectorAll(".header-cta").forEach((link) => {
  link.href = whatsappUrl;
  link.textContent = "Записаться на бра-фиттинг";

  if (!link.nextElementSibling?.classList.contains("header-social")) {
    const instagram = document.createElement("a");
    instagram.className = "header-social";
    instagram.href = instagramUrl;
    instagram.target = "_blank";
    instagram.rel = "noopener";
    instagram.setAttribute("aria-label", "Instagram Aquamuse");
    instagram.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="3" y="3" width="18" height="18" rx="5"></rect>
        <circle cx="12" cy="12" r="4"></circle>
        <circle cx="17.5" cy="6.5" r="1.2"></circle>
      </svg>
    `;
    link.insertAdjacentElement("afterend", instagram);
  }
});

document.querySelectorAll(".header-social").forEach((social) => {
  if (social.nextElementSibling?.classList.contains("header-cart")) {
    return;
  }

  const cart = document.createElement("a");
  const count = document.createElement("span");
  cart.className = "header-cart";
  cart.href = "korzina.html";
  cart.setAttribute("aria-label", "\u041a\u043e\u0440\u0437\u0438\u043d\u0430");
  cart.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6 8h12l-1 11H7L6 8Z"></path>
      <path d="M9 8a3 3 0 0 1 6 0"></path>
    </svg>
  `;
  count.className = "header-cart-count";
  count.dataset.cartCount = "";
  count.textContent = "0";
  cart.appendChild(count);
  social.insertAdjacentElement("afterend", cart);
});

updateCartIndicators();

const favoritesKey = "aquamuseFavorites";
const heartIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4.1 13C-2.1 6.9 6.6-.4 12 6.1 17.4-.4 26.1 6.9 19.9 13Z"/></svg>';

const readFavorites = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter(code => typeof code === "string" && /^AQ\d+$/.test(code)) : []);
  } catch {
    return new Set();
  }
};
let favorites = readFavorites();

const favoriteLink = document.createElement("a");
favoriteLink.href = "izbrannoe.html";
favoriteLink.className = "header-favorites";
favoriteLink.innerHTML = heartIcon + '<span class="header-cart-count"></span>';
const headerCart = document.querySelector(".header-cart");
if (headerCart) {
  const actions = document.createElement("div");
  actions.className = "header-shopping";
  headerCart.before(actions);
  actions.append(favoriteLink, headerCart);
}

const updateFavoriteButton = button => {
  const saved = favorites.has(button.dataset.favoriteCode);
  const label = saved ? "Убрать из избранного" : "Добавить в избранное";
  button.setAttribute("aria-pressed", String(saved));
  button.title = label;
  button.setAttribute("aria-label", label + " — " + button.dataset.favoriteTitle);
};

const makeFavoriteButton = (code, title) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "favorite-toggle";
  button.innerHTML = heartIcon;
  button.dataset.favoriteCode = code;
  button.dataset.favoriteTitle = title || code;
  updateFavoriteButton(button);
  return button;
};

// Keep the opener and the heart as sibling controls for keyboard and touch users.
const favoriteTile = (card, code, title) => {
  const tile = document.createElement("div");
  tile.className = "product-tile";
  tile.append(card, makeFavoriteButton(code, title));
  return tile;
};

const syncFavorites = () => {
  favorites = readFavorites();
  favoriteLink.setAttribute("aria-label", "Избранное (" + favorites.size + ")");
  favoriteLink.classList.toggle("has-items", favorites.size > 0);
  favoriteLink.querySelector("span").textContent = favorites.size;
  document.querySelectorAll("[data-favorite-code]").forEach(updateFavoriteButton);
  document.dispatchEvent(new Event("aquamuse:favorites"));
};
document.addEventListener("click", event => {
  const button = event.target.closest("[data-favorite-code]");
  if (!button) return;
  const code = button.dataset.favoriteCode;
  const next = readFavorites();
  if (!next.delete(code)) next.add(code);
  try {
    localStorage.setItem(favoritesKey, JSON.stringify([...next]));
  } catch {
    window.alert("Не удалось сохранить избранное. Проверьте, разрешено ли хранение данных в браузере.");
    return;
  }
  syncFavorites();
});
window.addEventListener("storage", event => {
  if (event.key === favoritesKey || event.key === null) syncFavorites();
});
window.addEventListener("pageshow", syncFavorites);
syncFavorites();

const stickyWhatsapp = document.createElement("a");
stickyWhatsapp.className = "sticky-whatsapp";
stickyWhatsapp.href = "https://wa.me/996550333087?text=" + encodeURIComponent("Здравствуйте! Нужна консультация по белью.");
stickyWhatsapp.setAttribute("aria-label", "Консультация в WhatsApp");
stickyWhatsapp.innerHTML = '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3.7 16.8a9.6 9.6 0 1 1 3.6 3.6L2 22z"/><path fill="currentColor" stroke="none" d="M8 6.6c-.6 0-1.7 1.1-1.7 2.6 0 3.2 5 8.2 8.6 8.2 1.5 0 2.6-1.1 2.6-2.5 0-.4-2.7-1.8-3.1-1.6l-1.2 1.4a8.8 8.8 0 0 1-4-3.8l1.2-1.4c.1-.3-1-2.9-1.4-2.9z"/></svg>';
const catalogHeading = document.querySelector(".catalog-heading");
if (catalogHeading) {
  catalogHeading.appendChild(stickyWhatsapp);
} else if (!document.querySelector("[data-cart-whatsapp], [data-favorites-grid]")) {
  document.body.appendChild(stickyWhatsapp);
  // Keep the floating control clear of in-page actions.
  const visibleActions = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visibleActions.add(entry.target);
      else visibleActions.delete(entry.target);
    }
    stickyWhatsapp.hidden = visibleActions.size > 0;
  });
  document.querySelectorAll('main a[href*="wa.me"], main form, footer').forEach(el => observer.observe(el));
}

const requestCatalogPayload = (sourceUrl) => new Promise((resolve, reject) => {
  const callbackName = `aquamuseCatalogSync${Date.now()}${Math.random().toString(36).slice(2)}`;
  const script = document.createElement("script");
  const url = new URL(sourceUrl);
  let timeoutId = 0;

  const cleanup = () => {
    delete window[callbackName];
    script.remove();
    window.clearTimeout(timeoutId);
  };

  window[callbackName] = (payload) => {
    cleanup();
    resolve(payload);
  };

  timeoutId = window.setTimeout(() => {
    cleanup();
    reject(new Error("Catalog sync timed out"));
  }, 60000);

  url.searchParams.set("tqx", `out:json;responseHandler:${callbackName}`);
  url.searchParams.set("_", Date.now().toString());
  script.async = true;
  script.src = url.toString();
  script.onerror = () => {
    cleanup();
    reject(new Error("Catalog sync script failed"));
  };
  document.head.appendChild(script);
});

const getCatalogSyncPayload = () => {
  if (!catalogSyncPayloadPromise) {
    catalogSyncPayloadPromise = requestCatalogPayload(CATALOG_SYNC_URL);
  }

  return catalogSyncPayloadPromise;
};

const getCatalogCellValue = (cell) => {
  if (!cell || cell.v === null || cell.v === undefined) {
    return "";
  }

  return String(cell.f || cell.v).trim();
};

const getCatalogColumnLabel = (value) => String(value || "")
  .trim()
  .toLowerCase()
  .replace(/\s+/g, "_");

const findCatalogColumnIndex = (columns, labels, fallbackIndex = -1) => {
  const normalizedLabels = labels.map(getCatalogColumnLabel);
  const index = columns.findIndex((column) => (
    normalizedLabels.includes(getCatalogColumnLabel(column.label))
    || normalizedLabels.includes(getCatalogColumnLabel(column.id))
  ));
  return index >= 0 ? index : fallbackIndex;
};

const parseDiscountPercent = (value) => {
  const text = String(value ?? "")
    .trim()
    .replace(",", ".")
    .replace("%", "");
  const number = Number.parseFloat(text);

  if (!Number.isFinite(number) || number <= 0) {
    return 0;
  }

  const percent = number > 0 && number <= 1 ? number * 100 : number;
  return Math.min(Math.round(percent), 95);
};

const normalizeCatalogProductCode = (value) => {
  const match = String(value || "").trim().toUpperCase().match(/^(AQ\d+)/);
  return match ? match[1] : "";
};

const getCatalogDiscountMap = (payload) => {
  const rows = payload?.table?.rows || [];
  const columns = payload?.table?.cols || [];
  const productCodeIndex = findCatalogColumnIndex(columns, ["product_id"], 0);
  const stockIndex = findCatalogColumnIndex(columns, ["остаток", "ostatok", "stock", "qty", "quantity"], -1);
  const discountIndex = findCatalogColumnIndex(columns, ["skidki", "skidka", "discount", "sale", "скидки", "скидка"], -1);
  const jsonIndex = findCatalogColumnIndex(columns, ["_json", "json"], -1);
  const discounts = new Map();

  if (discountIndex < 0 && jsonIndex < 0) {
    return discounts;
  }

  rows.forEach((row) => {
    const cells = row.c || [];
    const productCode = normalizeCatalogProductCode(getCatalogCellValue(cells[productCodeIndex]));

    if (!productCode || (stockIndex >= 0 && Number.parseFloat(String(getCatalogCellValue(cells[stockIndex])).replace(",", ".")) <= 0)) {
      return;
    }

    let jsonDiscount = 0;

    if (jsonIndex >= 0) {
      try {
        const syncedJson = JSON.parse(getCatalogCellValue(cells[jsonIndex]) || "{}");
        jsonDiscount = parseDiscountPercent(syncedJson.skidki || syncedJson["скидки"] || syncedJson.discount || syncedJson.sale);
      } catch (error) {
        jsonDiscount = 0;
      }
    }

    const discount = Math.max(parseDiscountPercent(getCatalogCellValue(cells[discountIndex])), jsonDiscount);

    if (discount > 0) {
      discounts.set(productCode, Math.max(discounts.get(productCode) || 0, discount));
    }
  });

  return discounts;
};

const getCatalogDiscountCodes = (payload) => {
  return new Set(getCatalogDiscountMap(payload).keys());
};

const parseMarkedValue = (value) => {
  if (value === true) {
    return true;
  }
  if (value === false || value === null || value === undefined || value === 0) {
    return false;
  }
  const text = String(value).trim().toLowerCase();
  return text !== "" && !["0", "false", "no", "net", "\u043d\u0435\u0442"].includes(text);
};

const isCatalogNewArrival = (value, item, isOutOfStock) => {
  if (item.product_new_arrival !== undefined) return parseMarkedValue(item.product_new_arrival);
  if (isOutOfStock) return false;

  return parseMarkedValue(value)
    || parseMarkedValue(item.has_new_arrival || item.novoe_postuplenie || item.new_arrival || item["новое_поступление"])
    || Object.values(item.new_arrival_sizes || item.newArrivalSizes || {}).some(parseMarkedValue);
};

const parseCatalogJsonCell = (cell) => {
  try {
    return JSON.parse(getCatalogCellValue(cell) || "{}");
  } catch (error) {
    return {};
  }
};

const getCatalogPriceNumbers = (value) => {
  return (String(value || "").match(/(?:\d[\d\s]*\d|\d)(?:[.,]\d+)?/g) || [])
    .map((item) => Number.parseInt(item.replace(/[^\d]/g, ""), 10))
    .filter((number) => Number.isFinite(number) && number > 0);
};

const formatCatalogSomPrice = (value) => {
  return `${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} \u0441\u043e\u043c`;
};

const buildCatalogPriceRange = (prices) => {
  const uniquePrices = [...new Set(prices.filter(Boolean))].sort((a, b) => a - b);

  if (!uniquePrices.length) {
    return "";
  }

  if (uniquePrices.length === 1) {
    return formatCatalogSomPrice(uniquePrices[0]);
  }

  return `${formatCatalogSomPrice(uniquePrices[0])} - ${formatCatalogSomPrice(uniquePrices[uniquePrices.length - 1])}`;
};

// Use a derivative only for the exact source URL present at build time.
const setSmallPhoto = (img, src, alt, fallback) => {
  const small = window.aquamusePhotos?.get(src);
  img.alt = alt;
  img.onerror = () => {
    img.onerror = fallback || null;
    if (small) img.src = src;
    else fallback?.();
  };
  img.src = small || src;
};

const photoLabel = (product, index = 0) => {
  const title = [product.brand, product.title].filter(Boolean).join(" · ");
  return index ? title + ", фото " + (index + 1) : title;
};

const parseCatalogImages = (source) => {
  if (!Array.isArray(source)) {
    return [];
  }

  return source
    .map((item) => {
      if (typeof item === "string") {
        return { src: item, alt: "" };
      }

      if (!item || typeof item !== "object") {
        return null;
      }

      return {
        src: item.src || item.url || "",
        alt: item.alt || item.title || ""
      };
    })
    .filter((image) => image?.src);
};

const getHomeFeaturedProducts = (payload) => {
  const rows = payload?.table?.rows || [];
  const columns = payload?.table?.cols || [];
  const productCodeIndex = findCatalogColumnIndex(columns, ["product_id"], 0);
  const brandIndex = findCatalogColumnIndex(columns, ["brend", "brand", "\u0431\u0440\u0435\u043d\u0434"], -1);
  const titleIndex = findCatalogColumnIndex(columns, ["name", "\u043d\u0430\u0438\u043c\u0435\u043d\u043e\u0432\u0430\u043d\u0438\u0435"], -1);
  const priceIndex = findCatalogColumnIndex(columns, ["price", "\u0446\u0435\u043d\u0430", "cena_craft", "price_craft"], -1);
  const discountIndex = findCatalogColumnIndex(columns, ["skidki", "skidka", "discount", "sale", "\u0441\u043a\u0438\u0434\u043a\u0438", "\u0441\u043a\u0438\u0434\u043a\u0430"], -1);
  const newArrivalIndex = findCatalogColumnIndex(columns, [
    "novoe_postuplenie",
    "new_arrival",
    "new",
    "\u043d\u043e\u0432\u043e\u0435_\u043f\u043e\u0441\u0442\u0443\u043f\u043b\u0435\u043d\u0438\u0435",
    "\u043d\u043e\u0432\u0438\u043d\u043a\u0430"
  ], -1);
  const stockIndex = findCatalogColumnIndex(columns, ["\u043e\u0441\u0442\u0430\u0442\u043e\u043a", "ostatok", "stock", "qty", "quantity"], -1);
  const jsonIndex = findCatalogColumnIndex(columns, ["_json", "json"], -1);
  const products = new Map();

  rows.forEach((row) => {
    const cells = row.c || [];
    const syncedJson = jsonIndex >= 0 ? parseCatalogJsonCell(cells[jsonIndex]) : {};
    const productCode = normalizeCatalogProductCode(
      syncedJson.product_id
      || syncedJson.row_product_id
      || getCatalogCellValue(cells[productCodeIndex])
    );

    if (!productCode) {
      return;
    }

    const isComingSoon = parseMarkedValue(syncedJson.coming_soon);
    const stock = stockIndex >= 0
      ? getCatalogCellValue(cells[stockIndex])
      : syncedJson.stock ?? 1;
    const isOutOfStock = Number.parseFloat(String(stock).replace(",", ".")) <= 0;
    if (isOutOfStock && !isComingSoon) return;

    const discount = isOutOfStock ? 0 : Math.max(
      parseDiscountPercent(getCatalogCellValue(cells[discountIndex])),
      parseDiscountPercent(syncedJson.skidki || syncedJson.discount || syncedJson.sale)
    );
    const isNewArrival = isCatalogNewArrival(getCatalogCellValue(cells[newArrivalIndex]), syncedJson, isOutOfStock);
    const priceText = syncedJson.price || getCatalogCellValue(cells[priceIndex]);
    const priceNumbers = getCatalogPriceNumbers(priceText);
    const currentPrices = discount
      ? priceNumbers.map((price) => Math.round(price * (100 - discount) / 100))
      : priceNumbers;
    const existing = products.get(productCode) || {
      productCode,
      brand: "",
      title: "",
      priceNumbers: [],
      currentPriceNumbers: [],
      discountPercent: 0,
      isNewArrival: false,
      isComingSoon: false
    };

    products.set(productCode, {
      ...existing,
      brand: existing.brand || syncedJson.brend || getCatalogCellValue(cells[brandIndex]),
      title: existing.title || syncedJson.name || getCatalogCellValue(cells[titleIndex]) || productCode,
      image: existing.image || parseCatalogImages(syncedJson.images || syncedJson.product_images || syncedJson.photos)[0],
      priceNumbers: [...existing.priceNumbers, ...priceNumbers],
      currentPriceNumbers: [...existing.currentPriceNumbers, ...currentPrices],
      discountPercent: Math.max(existing.discountPercent, discount),
      isNewArrival: existing.isNewArrival || isNewArrival,
      isComingSoon: existing.isComingSoon || isComingSoon
    });
  });

  return [...products.values()]
    .map((product) => ({
      ...product,
      price: buildCatalogPriceRange(product.currentPriceNumbers) || buildCatalogPriceRange(product.priceNumbers)
    }));
};

const createHomeFeaturedCard = (product, category) => {
  const card = document.createElement("a");
  const imageWrap = document.createElement("span");
  const image = document.createElement("img");
  const body = document.createElement("span");
  const brand = document.createElement("span");
  const title = document.createElement("span");
  const price = document.createElement("span");

  card.className = "home-featured-card";
  card.href = `catalog.html?category=${category}&product=${encodeURIComponent(product.productCode)}#catalog-list`;
  imageWrap.className = "home-featured-card-media";
  body.className = "home-featured-card-body";
  brand.className = "home-featured-card-brand";
  title.className = "home-featured-card-title";
  price.className = "home-featured-card-price";
  image.loading = "lazy";

  if (product.discountPercent > 0) {
    imageWrap.dataset.discountLabel = `-${product.discountPercent}%`;
  }
  if (product.isNewArrival) {
    imageWrap.dataset.newArrivalLabel = "Новинка";
  }

  const showPlaceholder = () => {
    imageWrap.classList.add("is-placeholder");
    image.src = "assets/logo-aquamuse.svg";
    image.alt = "";
  };
  const imageSource = product.image?.src || HOME_CATALOG_MEDIA[product.productCode];
  if (imageSource) {
    setSmallPhoto(image, imageSource, photoLabel(product), showPlaceholder);
  } else {
    showPlaceholder();
  }
  brand.textContent = product.brand || "\u00a0";
  title.textContent = product.title;
  price.textContent = product.price || "\u0426\u0435\u043d\u0430 \u0443\u0442\u043e\u0447\u043d\u044f\u0435\u0442\u0441\u044f";

  imageWrap.appendChild(image);
  body.append(brand, title);
  if (product.isComingSoon) body.append(makeComingSoonBadge());
  body.append(price);
  card.append(imageWrap, body);
  return favoriteTile(card, product.productCode, product.title);
};

const initHomeFeaturedCatalog = () => {
  const featured = document.querySelector("[data-home-featured]");
  if (!featured) return;

  getCatalogSyncPayload()
    .then((catalogPayload) => {
      const products = getHomeFeaturedProducts(catalogPayload);
      const categories = {
        discounts: products.filter((product) => product.discountPercent > 0),
        new: products.filter((product) => product.isNewArrival),
        soon: products.filter((product) => product.isComingSoon)
      };

      featured.querySelectorAll("[data-home-featured-category]").forEach((section) => {
        const category = section.dataset.homeFeaturedCategory;
        const featuredProducts = categories[category].slice(0, 5);
        const grid = section.querySelector("[data-home-featured-grid]");
        grid.replaceChildren(...featuredProducts.map((product) => createHomeFeaturedCard(product, category)));
        section.hidden = featuredProducts.length === 0;
      });
      featured.hidden = !Object.values(categories).some((products) => products.length > 0);
    })
    .catch((error) => {
      console.warn("Home featured catalog unavailable", error);
    });
};

const comingSoonLabel = "Скоро в наличии";
const nursingProductCodes = new Set(["AQ120", "AQ121", "AQ122"]);
const makeComingSoonBadge = () => {
  const badge = document.createElement("span");
  badge.className = "catalog-coming-soon-badge";
  badge.textContent = comingSoonLabel;
  return badge;
};

const catalogHasComingSoon = (payload) => {
  const jsonIndex = findCatalogColumnIndex(payload.table?.cols || [], ["_json", "json"], -1);
  if (jsonIndex < 0) return false;
  return (payload.table?.rows || []).some((row) => {
    const item = parseCatalogJsonCell(row.c?.[jsonIndex]);
    return parseMarkedValue(item.coming_soon);
  });
};

const createAnnouncementItem = ({ href, label }) => {
  const link = document.createElement("a");
  const labelText = document.createElement("span");

  link.className = "discount-alert-item";
  link.href = href;
  labelText.textContent = label;
  link.append(labelText);

  return link;
};

const initDiscountAlert = () => {
  const header = document.querySelector(".site-header");

  if (!header) {
    return;
  }

  const alert = document.createElement("div");
  const track = document.createElement("div");
  alert.className = "discount-alert";
  track.className = "discount-alert-track";
  alert.hidden = true;
  alert.appendChild(track);
  header.insertAdjacentElement("beforebegin", alert);

  getCatalogSyncPayload()
    .then((catalogPayload) => {
      const discountCodes = getCatalogDiscountCodes(catalogPayload);
      const discountCount = discountCodes.size;
      const hasNewArrivals = getHomeFeaturedProducts(catalogPayload).some((product) => product.isNewArrival);
      const items = [];

      if (discountCount) {
        items.push({
          href: "catalog.html?category=discounts#catalog-list",
          label: "Скидки"
        });
      }

      if (hasNewArrivals) {
        items.push({
          href: "catalog.html?category=new#catalog-list",
          label: "Новинки"
        });
      }

      if (catalogHasComingSoon(catalogPayload)) {
        items.push({ href: "catalog.html?category=soon#catalog-list", label: comingSoonLabel });
      }

      if (!items.length) {
        return;
      }

      track.textContent = "";

      if (items.length > 1) {
        alert.classList.add("is-marquee");
        Array.from({ length: 8 }).forEach(() => {
          items.forEach((item) => track.appendChild(createAnnouncementItem(item)));
        });
      } else {
        alert.classList.remove("is-marquee");
        track.appendChild(createAnnouncementItem(items[0]));
      }

      alert.hidden = false;
      document.body.classList.add("has-discount-alert");
    })
    .catch((error) => {
      console.warn("Discount alert unavailable", error);
    });
};

initDiscountAlert();
initHomeFeaturedCatalog();

const canOrderProducts = async (productCodes, isComingSoon = false) => {
  if (isComingSoon) {
    window.alert(productUnavailableMessage);
    return false;
  }

  const codes = [...new Set(productCodes.filter(Boolean))];
  if (!codes.length) return true;

  try {
    const response = await fetch(ORDER_AVAILABILITY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productCodes: codes })
    });
    if (!response.ok) throw new Error("Availability check failed");
    const { canOrder } = await response.json();
    if (canOrder === true) return true;
    if (canOrder !== false) throw new Error("Invalid availability response");
    window.alert(productUnavailableMessage);
  } catch {
    window.alert("Не удалось проверить наличие товара. Попробуйте ещё раз.");
  }
  return false;
};

const initCartPage = (ready, findProduct, selection) => {
  const page = document.querySelector("[data-cart-page]");
  const list = document.querySelector("[data-cart-list]");
  const empty = document.querySelector("[data-cart-empty]");
  const summary = document.querySelector("[data-cart-summary]");
  const clearButton = document.querySelector("[data-cart-clear]");
  const whatsappButton = document.querySelector("[data-cart-whatsapp]");

  if (!page || !list || !empty) {
    return;
  }

  const getCartItemPriceRange = (item) => {
    const numbers = String(item.price || "")
      .match(/(?:\d[\d\s]*\d|\d)(?:[.,]\d+)?/g) || [];
    const values = numbers
      .map((value) => Number.parseInt(value.replace(/[^\d]/g, ""), 10))
      .filter((value) => Number.isFinite(value) && value > 0);

    if (!values.length) {
      return { min: 0, max: 0 };
    }

    return {
      min: Math.min(...values),
      max: Math.max(...values)
    };
  };

  const formatCartMoney = (value) => {
    return `${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} \u0441\u043e\u043c`;
  };

  const getCartSummary = (items) => {
    const totals = items.reduce((result, item) => {
      const price = getCartItemPriceRange(item);
      return {
        min: result.min + price.min,
        max: result.max + price.max
      };
    }, { min: 0, max: 0 });
    const totalText = totals.min && items.every(item => getCartItemPriceRange(item).min)
      ? totals.min === totals.max
        ? formatCartMoney(totals.min)
        : `${formatCartMoney(totals.min).replace(/\s+\S+$/, "")}–${formatCartMoney(totals.max)}`
      : "\u0441\u0443\u043c\u043c\u0430 \u0443\u0442\u043e\u0447\u043d\u044f\u0435\u0442\u0441\u044f";

    return { totalText };
  };

  let catalog;
  const findItemProduct = item => catalog?.[item.productCode] && findProduct(item.productCode);
  const sizesFor = product => product && !product.isComingSoon ? product.sizes : [];
  const validSize = item => sizesFor(findItemProduct(item)).includes(item.size);

  const renderCart = () => {
    const items = readCartItems();
    const count = items.length;
    list.replaceChildren();
    page.querySelector("[data-cart-quantity]").textContent = count ? "(" + count + ")" : "";
    empty.hidden = count > 0;
    summary.hidden = page.querySelector(".cart-actions").hidden = !count;
    whatsappButton.disabled = !catalog;
    const total = document.createElement("strong");
    total.textContent = catalog && items.every(validSize) ? getCartSummary(items).totalText : "Уточняется";
    summary.replaceChildren("Итого", total);

    items.forEach((item, index) => {
      const product = findItemProduct(item);
      const sizes = sizesFor(product);
      const card = document.createElement("article");
      card.className = "cart-item";
      card.innerHTML = `
        <button type="button" class="cart-photo" tabindex="-1"><img alt=""></button>
        <div class="cart-info">
          <h2><button type="button" data-cart-product-code></button></h2>
          <label>Размер <select></select></label>
          <div class="cart-price"></div>
        </div>
        <button type="button" class="cart-remove">×</button>`;
      const title = card.querySelector("[data-cart-product-code]");
      const photo = card.querySelector(".cart-photo");
      const thumb = photo.querySelector("img");
      const remove = card.querySelector(".cart-remove");
      const select = card.querySelector("select");
      const price = card.querySelector(".cart-price");
      const name = product?.title || item.title || "Товар";
      title.textContent = name;
      title.dataset.cartProductCode = item.productCode;
      title.dataset.cartItemId = item.id;
      title.dataset.cartSize = item.size || "";
      title.addEventListener("click", () => document.dispatchEvent(new CustomEvent("aquamuse:open-product", {
        detail: { productCode: item.productCode, opener: title }
      })));
      photo.setAttribute("aria-label", name);
      photo.addEventListener("click", () => title.click());
      setSmallPhoto(thumb, product?.images?.[0]?.src || "assets/logo-aquamuse.svg", name,
        () => { thumb.onerror = null; thumb.src = "assets/logo-aquamuse.svg"; });
      if (!validSize(item)) {
        const prompt = !catalog ? item.size || "Уточняется" : sizes.length ? "Выберите" : "Нет в наличии";
        select.add(new Option(prompt, ""));
        select.options[0].disabled = true;
      }
      sizes.forEach(size => select.add(new Option(size, size, false, item.size === size)));
      select.disabled = !sizes.length;
      select.required = true;
      select.setAttribute("aria-label", "Размер — " + name);
      select.addEventListener("change", () => {
        const latest = readCartItems();
        const row = latest.find(entry => entry.id === item.id);
        if (row && sizes.includes(select.value)) {
          Object.assign(row, selection(product, select.value));
          writeCartItems(latest);
        }
        renderCart();
        list.querySelectorAll("select")[index]?.focus({preventScroll:true});
      });
      price.textContent = item.price || "Цена уточняется";
      if (item.discountPercent > 0) {
        const discount = document.createElement("span");
        discount.textContent = "−" + item.discountPercent + "%";
        price.appendChild(discount);
      }
      remove.setAttribute("aria-label", "Удалить " + name);
      remove.addEventListener("click", () => {
        writeCartItems(readCartItems().filter(entry => entry.id !== item.id));
        updateCartIndicators();
        renderCart();
      });
      list.appendChild(card);
    });
  };

  const refresh = () => {
    // Reconcile saved sizes with the current prices and availability.
    const items = readCartItems();
    let changed = false;
    for (const item of items) {
      const product = findItemProduct(item);
      const sizes = sizesFor(product);
      if (!sizes.length) continue;
      const size = validSize(item) ? item.size : !item.size && sizes.length === 1 ? sizes[0] : "";
      if (!size) continue;
      const next = selection(product, size);
      if (Object.keys(next).some(key => next[key] !== item[key])) {
        Object.assign(item, next);
        changed = true;
      }
    }
    if (changed) writeCartItems(items);
    renderCart();
    updateCartIndicators();
  };
  ready.then(result => {
    catalog = result;
    page.querySelector("[data-cart-error]").hidden = Boolean(result) || !readCartItems().length;
    refresh();
  });
  document.addEventListener("aquamuse:cart-updated", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", event => {
    if (event.key === CART_STORAGE_KEY || event.key === null) refresh();
  });

  whatsappButton?.addEventListener("click", async () => {
    const items = readCartItems();
    if (!items.length) return;

    const missingSize = items.findIndex(item => !validSize(item));
    if (missingSize !== -1) {
      const select = list.querySelectorAll("select")[missingSize];
      if (select.disabled) {
        window.alert("Этого товара сейчас нет в наличии. Уберите его из корзины или уточните наличие в WhatsApp.");
      } else {
        select.focus();
        select.reportValidity();
      }
      return;
    }
    whatsappButton.disabled = true;
    const canOrder = await canOrderProducts(items.map((item) => item.productCode));
    whatsappButton.disabled = false;
    if (!canOrder || JSON.stringify(items) !== JSON.stringify(readCartItems())) return;

    const lines = items.map((item, index) => {
      const price = item.price ? " — " + item.price : "";
      const discount = item.discountPercent ? " (скидка " + item.discountPercent + "%)" : "";
      return (index + 1) + ". «" + (item.title || "Товар") + "», размер " + item.size + price + discount;
    });
    const text = "Здравствуйте! Хочу оформить заказ.\n" + lines.join("\n") + "\n\nИтого — " + getCartSummary(items).totalText;
    window.aquamuseAnalytics?.goal("whatsapp_click", { placement: "cart" });
    window.location.href = `https://wa.me/996550333087?text=${encodeURIComponent(text)}`;
  });

  clearButton?.addEventListener("click", () => {
    if (!window.confirm("Удалить все товары из корзины?")) return;
    writeCartItems([]);
    updateCartIndicators();
    renderCart();
  });

  renderCart();
};

const form = document.querySelector(".booking-form");

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = data.get("name") || "не указано";
    const phone = data.get("phone") || "не указано";
    const request = data.get("request") || "подбор белья";
    const message = data.get("message") || "без комментария";
    const text = `Здравствуйте! Меня зовут ${name}. Хочу записаться на подбор в Aquamuse.\nТелефон: ${phone}\nЗапрос: ${request}\nКомментарий: ${message}`;
    window.aquamuseAnalytics?.goal("whatsapp_click", { placement: "booking_form" });
    window.location.href = `https://wa.me/996550333087?text=${encodeURIComponent(text)}`;
  });
}

const sizeCalculator = document.querySelector("[data-size-calculator]");
const braBandThresholds = [69, 74, 79, 84, 89, 94, 99, 104, 109, 114];
const braCups = [
  ["AA", "AA"], ["A", "A"], ["B", "B"], ["C", "C"], ["D", "D"],
  ["E", "DD"], ["F", "E"], ["G", "F"], ["H", "FF"], ["I", "G"],
  ["J", "GG"], ["K", "H"], ["L", "HH"], ["M", "J"], ["N", "JJ"], ["O", "K"]
];
const braCupCorrections = [
  [3, 0.8], [4, 0.7], [5, 0.6], [7, 0.5], [9, 0.4], [11, 0.3], [Infinity, 0.2]
];

function parseBraMeasurement(value) {
  const text = value.trim();
  return /^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(text) ? Number(text.replace(",", ".")) : NaN;
}

function formatBraSize(bandIndex, cupIndex) {
  const bandEU = 60 + 5 * bandIndex;
  const bandUK = 28 + 2 * bandIndex;
  const [cupEU, cupUK] = braCups[cupIndex];
  return { euSize: `${bandEU}${cupEU}`, ukSize: `${bandUK}${cupUK}` };
}

function calculateBraSize(bandCm, bustCm) {
  const bandIndex = braBandThresholds.filter((threshold) => bandCm >= threshold).length;

  const differenceInches = (bustCm - bandCm) / 2.54;
  const roughCup = Math.round(differenceInches);
  const [, correction] = braCupCorrections.find(([upper]) => roughCup <= upper);
  const cupIndex = Math.min(braCups.length - 1, Math.max(0, Math.round(differenceInches - correction)));
  const sisterSize = bandIndex > 0 && cupIndex < braCups.length - 1
    ? formatBraSize(bandIndex - 1, cupIndex + 1)
    : null;

  return { ...formatBraSize(bandIndex, cupIndex), sisterSize };
}

if (sizeCalculator) {
  const band = sizeCalculator.elements.namedItem("band");
  const bust = sizeCalculator.elements.namedItem("bust");
  const bandError = sizeCalculator.querySelector("[data-size-band-error]");
  const bustError = sizeCalculator.querySelector("[data-size-bust-error]");
  const panel = sizeCalculator.querySelector("[data-size-panel]");
  const result = sizeCalculator.querySelector("[data-size-result]");
  const ukResult = sizeCalculator.querySelector("[data-size-uk-result]");
  const sisterNote = sizeCalculator.querySelector("[data-size-sister-note]");
  const sisterResult = sizeCalculator.querySelector("[data-size-sister-result]");
  const catalogLink = sizeCalculator.querySelector("[data-size-catalog-link]");
  const saveStatus = sizeCalculator.querySelector("[data-size-save-status]");
  const challenge = sizeCalculator.querySelector('[data-size-challenge]');
  let latestSave;
  let widget;
  let turnstileLoad;

  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (!turnstileLoad) {
      turnstileLoad = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.onload = () => resolve(window.turnstile);
        script.onerror = reject;
        document.head.append(script);
      }).catch(error => {
        turnstileLoad = null;
        throw error;
      });
    }
    return turnstileLoad;
  }

  async function saveMeasurements(bandCm, bustCm, size) {
    const current = {};
    latestSave = current;
    const fail = () => {
      if (latestSave === current) saveStatus.textContent = 'Размер рассчитан. Сохранить мерки не удалось.';
    };
    try {
      const api = await loadTurnstile();
      if (latestSave !== current) return;
      widget = api.render(challenge, {
        sitekey: '0x4AAAAAAGy3bwTtFX-HxMle',
        action: 'size_calculator',
        appearance: 'interaction-only',
        size: 'flexible',
        language: 'ru',
        'response-field': false,
        'error-callback': fail,
        'timeout-callback': fail,
        callback: async token => {
          if (latestSave !== current || current.sent) return;
          current.sent = true;
          try {
            const response = await fetch('https://admin.aquamuse.store/api/size-calculator-submissions', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
              body: JSON.stringify({ bandCm, bustCm, size, token }),
            });
            if (latestSave !== current) return;
            if (response.status === 429) {
              saveStatus.textContent = 'Размер рассчитан. Слишком много попыток сохранения. Повторите через минуту.';
            } else if (!response.ok) fail();
            else saveStatus.textContent = '';
          } catch { fail(); }
        },
      });
    } catch { fail(); }
  }

  const setMeasurementError = (input, hint, message) => {
    input.setAttribute("aria-invalid", String(Boolean(message)));
    hint.textContent = message;
    hint.hidden = !message;
  };

  const clearCalculation = () => {
    panel.hidden = true;
    latestSave = undefined;
    if (widget != null) {
      window.turnstile.remove(widget);
      widget = undefined;
    }
    saveStatus.textContent = "";
  };

  sizeCalculator.addEventListener("input", () => {
    clearCalculation();
    setMeasurementError(band, bandError, "");
    setMeasurementError(bust, bustError, "");
  });

  sizeCalculator.addEventListener("submit", (event) => {
    event.preventDefault();
    clearCalculation();
    const bandCm = parseBraMeasurement(band.value);
    const bustCm = parseBraMeasurement(bust.value);
    const bandMessage = !Number.isFinite(bandCm) || bandCm <= 0 ? "Введите число больше нуля." : "";
    let bustMessage = "";
    if (!Number.isFinite(bustCm) || bustCm <= 0) {
      bustMessage = "Введите число больше нуля.";
    } else if (!bandMessage && bustCm <= bandCm) {
      bustMessage = "Обхват по груди должен быть больше обхвата под грудью.";
    }

    setMeasurementError(band, bandError, bandMessage);
    setMeasurementError(bust, bustError, bustMessage);
    if (bandMessage || bustMessage) {
      (bandMessage ? band : bust).focus();
      return;
    }

    const calculated = calculateBraSize(bandCm, bustCm);
    panel.hidden = false;

    result.textContent = `Ваш размер (EU) — ${calculated.euSize}`;
    ukResult.textContent = `Размер в системе UK — ${calculated.ukSize}`;
    const sisterSize = calculated.sisterSize;
    sisterNote.hidden = !sisterSize;
    sisterResult.textContent = sisterSize ? `${sisterSize.euSize} (UK ${sisterSize.ukSize})` : "";
    catalogLink.href = `catalog.html?category=byustgaltery&size=${encodeURIComponent(calculated.euSize)}#catalog-list`;
    window.aquamuseAnalytics?.goal("size_calc_complete");

    saveMeasurements(bandCm, bustCm, `EU ${calculated.euSize} / UK ${calculated.ukSize}`);
  });
}

const productModal = document.querySelector("[data-product-modal]");

if (productModal) {
  const catalogProducts = {
    "ambra-black": {
      title: "Бюстгальтер классический push-up",
      sku: "Артикул: AQ1",
      brand: "AMBRA",
      line: "NUANCES D'AUTUNNO",
      price: "12 000 сом",
      color: "Черный",
      sizes: ["70/B", "70/C"],
      fit: "Формованная чашка, аккуратная поддержка, гладкая линия под одеждой.",
      note: "Точную посадку лучше подтвердить на примерке: у разных брендов один и тот же размер может ощущаться по-разному.",
      whatsappText: "Здравствуйте! Хочу забронировать примерку модели AMBRA 0876 OIL.",
      images: [
        { src: "assets/catalog-ambra-model.jpg", alt: "Черный комплект Ambra на модели" },
        { src: "assets/catalog-ambra-set.jpg", alt: "Черный комплект Ambra на белом фоне" },
        { src: "assets/catalog-ambra-close.jpg", alt: "Крупный план черного бюстгальтера Ambra" },
        { src: "assets/catalog-ambra-back.jpg", alt: "Спинка черного бюстгальтера Ambra" }
      ]
    },
    "ambra-nude": {
      title: "Бежевый комплект с мягкой чашкой",
      sku: "Артикул: AQ2",
      brand: "Aquamuse selection",
      line: "уточняется",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "размеры уточняются",
      fit: "Мягкая кружевная чашка без лишнего объема, деликатная линия под одеждой и комфортная посадка на каждый день.",
      note: "Цена и размерная сетка будут добавлены после сверки наличия. Уже можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие и размеры бежевого комплекта с мягкой чашкой.",
      images: [
        { src: "assets/catalog-ambra-nude-model.jpg", alt: "Бежевый комплект с мягкой чашкой на модели" },
        { src: "assets/catalog-ambra-nude-set.jpg", alt: "Бежевый комплект белья на белом фоне" },
        { src: "assets/catalog-ambra-nude-close.jpg", alt: "Крупный план бежевого бюстгальтера с мягкой чашкой" },
        { src: "assets/catalog-ambra-nude-back.jpg", alt: "Спинка бежевого бюстгальтера на модели" }
      ]
    },
    "ambra-smooth": {
      title: "Бежевый комплект с гладкой чашкой",
      sku: "Артикул: AQ3",
      brand: "Aquamuse selection",
      line: "уточняется",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "размеры уточняются",
      fit: "Гладкая чашка дает спокойную линию под одеждой, мягко собирает силуэт и подходит как базовый вариант на каждый день.",
      note: "Цена и размерная сетка будут добавлены после сверки наличия. Уже можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие и размеры бежевого комплекта с гладкой чашкой.",
      images: [
        { src: "assets/catalog-ambra-smooth-model.jpg", alt: "Бежевый комплект с гладкой чашкой на модели" },
        { src: "assets/catalog-ambra-smooth-set.jpg", alt: "Бежевый комплект с гладкой чашкой на белом фоне" },
        { src: "assets/catalog-ambra-smooth-side.jpg", alt: "Боковой ракурс бежевого комплекта с гладкой чашкой" },
        { src: "assets/catalog-ambra-smooth-back.jpg", alt: "Спинка бежевого комплекта с гладкой чашкой на модели" }
      ]
    },
    "ambra-lace": {
      title: "Бежевый комплект с кружевной чашкой",
      sku: "Артикул: AQ4",
      brand: "Aquamuse selection",
      line: "уточняется",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "размеры уточняются",
      fit: "Кружевная чашка с мягкой поддержкой красиво оформляет грудь, а высокий пояс трусов делает комплект более собранным и женственным.",
      note: "Цена и размерная сетка будут добавлены после сверки наличия. Уже можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие и размеры бежевого комплекта с кружевной чашкой.",
      images: [
        { src: "assets/catalog-ambra-lace-model.jpg", alt: "Бежевый кружевной комплект на модели" },
        { src: "assets/catalog-ambra-lace-close.jpg", alt: "Крупный план бежевого кружевного бюстгальтера" },
        { src: "assets/catalog-ambra-lace-side.jpg", alt: "Боковой ракурс бежевого кружевного комплекта" },
        { src: "assets/catalog-ambra-lace-back.jpg", alt: "Спинка бежевого кружевного бюстгальтера на модели" }
      ]
    },
    "melle-lace-soft": {
      title: "Бежевый комплект с мягкой кружевной чашкой",
      sku: "Артикул: AQ5",
      brand: "Melle",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Мягкая чашка без жесткого объема, кружевная зона у декольте и комфортный широкий пояс для спокойной посадки на каждый день.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие бежевого комплекта с мягкой кружевной чашкой AQ5.",
      images: [
        { src: "assets/catalog-melle-lace-soft-model.jpg", alt: "Бежевый комплект с мягкой кружевной чашкой на модели" },
        { src: "assets/catalog-melle-lace-soft-set.jpg", alt: "Бежевый комплект с мягкой кружевной чашкой на белом фоне" },
        { src: "assets/catalog-melle-lace-soft-side.jpg", alt: "Боковой ракурс бежевого комплекта с мягкой кружевной чашкой" },
        { src: "assets/catalog-melle-lace-soft-back.jpg", alt: "Спинка бежевого комплекта с мягкой кружевной чашкой на модели" }
      ]
    },
    "melle-lace-underwire": {
      title: "Бежевый комплект с кружевной чашкой",
      sku: "Артикул: AQ6",
      brand: "Melle",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Кружевная чашка на косточках, мягкая поддержка и деликатная линия декольте для женственной посадки без лишнего объема.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие бежевого комплекта с кружевной чашкой AQ6.",
      images: [
        { src: "assets/catalog-melle-lace-underwire-model.jpg", alt: "Бежевый комплект с кружевной чашкой на модели" },
        { src: "assets/catalog-melle-lace-underwire-set.jpg", alt: "Бежевый комплект с кружевной чашкой на белом фоне" },
        { src: "assets/catalog-melle-lace-underwire-close.jpg", alt: "Крупный план бежевого бюстгальтера с кружевной чашкой" },
        { src: "assets/catalog-melle-lace-underwire-back.jpg", alt: "Спинка бежевого комплекта с кружевной чашкой на модели" }
      ]
    },
    "melle-floral-lace": {
      title: "Бежевый комплект с цветочным кружевом",
      sku: "Артикул: AQ7",
      brand: "Melle",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Кружевная чашка с выразительным цветочным рисунком, мягкая поддержка и аккуратная посадка без лишнего объема.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие бежевого комплекта с цветочным кружевом AQ7.",
      images: [
        { src: "assets/catalog-melle-floral-lace-model.jpg", alt: "Бежевый комплект с цветочным кружевом на модели" },
        { src: "assets/catalog-melle-floral-lace-set.jpg", alt: "Бежевый комплект с цветочным кружевом на белом фоне" },
        { src: "assets/catalog-melle-floral-lace-close.jpg", alt: "Крупный план бежевого бюстгальтера с цветочным кружевом" },
        { src: "assets/catalog-melle-floral-lace-back.jpg", alt: "Спинка бежевого комплекта с цветочным кружевом на модели" }
      ]
    },
    "sermija-dots-black": {
      title: "Черный комплект в сетку в горошек",
      sku: "Артикул: AQ8",
      brand: "Sermija",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Черный",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Прозрачная сетка в мелкий горошек, мягкая чашка на косточках и графичные перемычки у декольте для выразительной, но легкой посадки.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черного комплекта в сетку в горошек AQ8.",
      images: [
        { src: "assets/catalog-sermija-dots-black-model.jpg", alt: "Черный комплект в сетку в горошек на модели спереди" },
        { src: "assets/catalog-sermija-dots-black-set.jpg", alt: "Черный комплект в сетку в горошек на белом фоне" },
        { src: "assets/catalog-sermija-dots-black-back.jpg", alt: "Черный комплект в сетку в горошек на модели со спины" },
        { src: "assets/catalog-sermija-dots-black-side.jpg", alt: "Черный комплект в сетку в горошек на модели в движении" }
      ]
    },
    "sermija-ribbed-nude": {
      title: "Бежевый комплект в тонкую полоску",
      sku: "Артикул: AQ9",
      brand: "Sermija",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Формованная чашка с гладкой поддержкой, деликатная вертикальная фактура и комфортная посадка для базовых образов.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие бежевого комплекта в тонкую полоску AQ9.",
      images: [
        { src: "assets/catalog-sermija-ribbed-nude-model.jpg", alt: "Бежевый комплект в тонкую полоску на модели спереди" },
        { src: "assets/catalog-sermija-ribbed-nude-set.jpg", alt: "Бежевый комплект в тонкую полоску на белом фоне" },
        { src: "assets/catalog-sermija-ribbed-nude-close.jpg", alt: "Крупный план бежевого бюстгальтера в тонкую полоску" },
        { src: "assets/catalog-sermija-ribbed-nude-back.jpg", alt: "Спинка бежевого комплекта в тонкую полоску на модели" }
      ]
    },
    "melle-floral-white": {
      title: "Белый комплект с цветочным кружевом",
      sku: "Артикул: AQ10",
      brand: "Melle",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Цветочное кружево на чашке, мягкая поддержка на косточках и аккуратная белая база для светлой одежды.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белого комплекта с цветочным кружевом AQ10.",
      images: [
        { src: "assets/catalog-melle-floral-white-model.jpg", alt: "Белый комплект с цветочным кружевом на модели спереди" },
        { src: "assets/catalog-melle-floral-white-set.jpg", alt: "Белый комплект с цветочным кружевом на белом фоне" },
        { src: "assets/catalog-melle-floral-white-close.jpg", alt: "Крупный план белого бюстгальтера с цветочным кружевом" },
        { src: "assets/catalog-melle-floral-white-back.jpg", alt: "Спинка белого комплекта с цветочным кружевом на модели" }
      ]
    },
    "melle-mesh-black": {
      title: "Черный комплект с прозрачной сеткой",
      sku: "Артикул: AQ11",
      brand: "Melle",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Черный",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Прозрачная сетка, мягкая чашка на косточках и широкая посадка трусов для выразительного комплекта с хорошей поддержкой.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черного комплекта с прозрачной сеткой AQ11.",
      images: [
        { src: "assets/catalog-melle-mesh-black-model.jpg", alt: "Черный комплект с прозрачной сеткой на модели спереди" },
        { src: "assets/catalog-melle-mesh-black-set.jpg", alt: "Черный комплект с прозрачной сеткой на белом фоне" },
        { src: "assets/catalog-melle-mesh-black-close.jpg", alt: "Крупный план черного бюстгальтера с прозрачной сеткой" },
        { src: "assets/catalog-melle-mesh-black-back.jpg", alt: "Спинка черного комплекта с прозрачной сеткой на модели" }
      ]
    },
    "melle-mesh-nude": {
      title: "Бежевый комплект с мягкой сеткой",
      sku: "Артикул: AQ12",
      brand: "Melle",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Мягкая сетчатая чашка, легкая бежевая фактура и аккуратная конструкция для спокойной поддержки каждый день.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие бежевого комплекта с мягкой сеткой AQ12.",
      images: [
        { src: "assets/catalog-melle-mesh-nude-model.jpg", alt: "Бежевый комплект с мягкой сеткой на модели спереди" },
        { src: "assets/catalog-melle-mesh-nude-set.jpg", alt: "Бежевый комплект с мягкой сеткой на белом фоне" },
        { src: "assets/catalog-melle-mesh-nude-close.jpg", alt: "Крупный план бежевого бюстгальтера с мягкой сеткой" },
        { src: "assets/catalog-melle-mesh-nude-back.jpg", alt: "Спинка бежевого комплекта с мягкой сеткой на модели" }
      ]
    },
    "melle-smooth-nude": {
      title: "Бежевый гладкий бюстгальтер",
      sku: "Артикул: AQ13",
      brand: "Melle",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Гладкая формованная чашка, тонкие бретели и возможность перекрестной посадки для открытой спины.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие бежевого гладкого бюстгальтера AQ13.",
      images: [
        { src: "assets/catalog-melle-smooth-nude-model.jpg", alt: "Бежевый гладкий бюстгальтер на модели спереди" },
        { src: "assets/catalog-melle-smooth-nude-close.jpg", alt: "Крупный план бежевого гладкого бюстгальтера" },
        { src: "assets/catalog-melle-smooth-nude-back.jpg", alt: "Спинка бежевого гладкого бюстгальтера на модели" },
        { src: "assets/catalog-melle-smooth-nude-crossback.jpg", alt: "Бежевый гладкий бюстгальтер с перекрестными бретелями" }
      ]
    },
    "melle-ribbed-nude": {
      title: "Бежевый бюстгальтер в тонкую полоску",
      sku: "Артикул: AQ14",
      brand: "Melle",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Мягкая чашка с вертикальной фактурой, прозрачные вставки у декольте и спокойная поддержка для повседневной посадки.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие бежевого бюстгальтера в тонкую полоску AQ14.",
      images: [
        { src: "assets/catalog-melle-ribbed-nude-model.jpg", alt: "Бежевый бюстгальтер в тонкую полоску на модели спереди" },
        { src: "assets/catalog-melle-ribbed-nude-close.jpg", alt: "Крупный план бежевого бюстгальтера в тонкую полоску" },
        { src: "assets/catalog-melle-ribbed-nude-side.jpg", alt: "Бежевый бюстгальтер в тонкую полоску на модели сбоку" },
        { src: "assets/catalog-melle-ribbed-nude-back.jpg", alt: "Спинка бежевого бюстгальтера в тонкую полоску" }
      ]
    },
    "melle-lace-taupe": {
      title: "Комплект тауп с кружевом",
      sku: "Артикул: AQ15",
      brand: "Melle",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Тауп",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Гладкая чашка, кружевная деталь по поясу и мягкий оттенок тауп для базового комплекта с декоративным акцентом.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие комплекта тауп с кружевом AQ15.",
      images: [
        { src: "assets/catalog-melle-lace-taupe-model.jpg", alt: "Комплект тауп с кружевом на модели спереди" },
        { src: "assets/catalog-melle-lace-taupe-set.jpg", alt: "Комплект тауп с кружевом на белом фоне" },
        { src: "assets/catalog-melle-lace-taupe-close.jpg", alt: "Крупный план бюстгальтера тауп с кружевом" },
        { src: "assets/catalog-melle-lace-taupe-back.jpg", alt: "Спинка комплекта тауп с кружевом на модели" }
      ]
    },
    "sermija-dots-high-black": {
      title: "Черный комплект в горошек с высокой посадкой",
      sku: "Артикул: AQ16",
      brand: "Sermija",
      line: "Aquamuse selection",
      price: "Цена уточняется",
      color: "Черный",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Прозрачная сетка в горошек, графичные перемычки на бюстгальтере и трусы с высокой посадкой.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черного комплекта в горошек с высокой посадкой AQ16.",
      images: [
        { src: "assets/catalog-sermija-dots-high-black-model.jpg", alt: "Черный комплект в горошек с высокой посадкой на модели спереди" },
        { src: "assets/catalog-sermija-dots-high-black-set.jpg", alt: "Черный комплект в горошек с высокой посадкой на белом фоне" },
        { src: "assets/catalog-sermija-dots-high-black-close.jpg", alt: "Крупный план черного бюстгальтера в горошек" },
        { src: "assets/catalog-sermija-dots-high-black-back.jpg", alt: "Спинка черного комплекта в горошек с высокой посадкой" }
      ]
    },
    "melle-lace-blush-panties": {
      title: "Розовые кружевные трусы",
      sku: "Артикул: AQ17",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Розовый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Кружевная посадка с мягким краем, полупрозрачная спинка и аккуратная передняя деталь для легкого комплекта.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие розовых кружевных трусов AQ17.",
      images: [
        { src: "assets/catalog-melle-lace-blush-panties-front.jpg", alt: "Розовые кружевные трусы спереди" },
        { src: "assets/catalog-melle-lace-blush-panties-back.jpg", alt: "Розовые кружевные трусы со спины" },
        { src: "assets/catalog-melle-lace-blush-panties-close.jpg", alt: "Крупный план кружева розовых трусов" }
      ]
    },
    "melle-lace-blush-high-panties": {
      title: "Розовые трусы с высокой посадкой",
      sku: "Артикул: AQ18",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Розовый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Высокая мягкая посадка, гладкая передняя деталь и кружевные вставки по бокам и спинке.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие розовых трусов с высокой посадкой AQ18.",
      images: [
        { src: "assets/catalog-melle-lace-blush-high-panties-front.jpg", alt: "Розовые трусы с высокой посадкой спереди" },
        { src: "assets/catalog-melle-lace-blush-high-panties-back.jpg", alt: "Розовые трусы с высокой посадкой со спины" },
        { src: "assets/catalog-melle-lace-blush-high-panties-close.jpg", alt: "Крупный план кружевной вставки розовых трусов" }
      ]
    },
    "melle-lace-blush-bikini-panties": {
      title: "Розовые кружевные трусы бикини",
      sku: "Артикул: AQ19",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Розовый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Средняя посадка, мягкая гладкая вставка спереди и широкое кружево по бокам и спинке.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие розовых кружевных трусов бикини AQ19.",
      images: [
        { src: "assets/catalog-melle-lace-blush-bikini-panties-front.jpg", alt: "Розовые кружевные трусы бикини спереди" },
        { src: "assets/catalog-melle-lace-blush-bikini-panties-back.jpg", alt: "Розовые кружевные трусы бикини со спины" }
      ]
    },
    "melle-lace-blush-classic-panties": {
      title: "Розовые кружевные трусы с гладкой вставкой",
      sku: "Артикул: AQ20",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Розовый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Средняя посадка, гладкая передняя вставка и мягкие кружевные детали по бокам и спинке.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие розовых кружевных трусов с гладкой вставкой AQ20.",
      images: [
        { src: "assets/catalog-melle-lace-blush-classic-panties-front.jpg", alt: "Розовые кружевные трусы с гладкой вставкой спереди" },
        { src: "assets/catalog-melle-lace-blush-classic-panties-back.jpg", alt: "Розовые кружевные трусы с гладкой вставкой со спины" }
      ]
    },
    "melle-lace-blush-mesh-panties": {
      title: "Розовые трусы с кружевным поясом",
      sku: "Артикул: AQ21",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Розовый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Средняя посадка, гладкая передняя вставка, мягкая сетка и широкий кружевной пояс по бокам и спинке.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие розовых трусов с кружевным поясом AQ21.",
      images: [
        { src: "assets/catalog-melle-lace-blush-mesh-panties-front.jpg", alt: "Розовые трусы с кружевным поясом спереди" },
        { src: "assets/catalog-melle-lace-blush-mesh-panties-back.jpg", alt: "Розовые трусы с кружевным поясом со спины" },
        { src: "assets/catalog-melle-lace-blush-mesh-panties-close.jpg", alt: "Крупный план кружева розовых трусов с кружевным поясом" }
      ]
    },
    "melle-dots-black-bikini-panties": {
      title: "Черные трусы бикини в горошек",
      sku: "Артикул: AQ23",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черный",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Средняя посадка, прозрачная сетка в мелкий горошек и графичные линии по передней части.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черных трусов бикини в горошек AQ23.",
      images: [
        { src: "assets/catalog-melle-dots-black-bikini-panties-front.jpg", alt: "Черные трусы бикини в горошек спереди" },
        { src: "assets/catalog-melle-dots-black-bikini-panties-back.jpg", alt: "Черные трусы бикини в горошек со спины" }
      ]
    },
    "melle-dots-black-thong-panties": {
      title: "Черные трусы стринг в горошек",
      sku: "Артикул: AQ24",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черный",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Низкая посадка, прозрачная сетка в мелкий горошек, тонкие боковые линии и минимальная спинка.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черных трусов стринг в горошек AQ24.",
      images: [
        { src: "assets/catalog-melle-dots-black-thong-panties-front.jpg", alt: "Черные трусы стринг в горошек спереди" },
        { src: "assets/catalog-melle-dots-black-thong-panties-back.jpg", alt: "Черные трусы стринг в горошек со спины" }
      ]
    },
    "melle-floral-blush-thong-panties": {
      title: "Бежевые кружевные трусы стринг",
      sku: "Артикул: AQ25",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Низкая посадка, цветочное кружево и декоративные перемычки со спины с небольшим металлическим кольцом.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие бежевых кружевных трусов стринг AQ25.",
      images: [
        { src: "assets/catalog-melle-floral-blush-thong-panties-front.jpg", alt: "Бежевые кружевные трусы стринг спереди" },
        { src: "assets/catalog-melle-floral-blush-thong-panties-back.jpg", alt: "Бежевые кружевные трусы стринг со спины" },
        { src: "assets/catalog-melle-floral-blush-thong-panties-close.jpg", alt: "Крупный план бежевых кружевных трусов стринг" }
      ]
    },
    "melle-floral-white-thong-panties": {
      title: "Белые кружевные трусы стринг",
      sku: "Артикул: AQ26",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Низкая посадка, цветочное кружево по линии пояса и декоративные перемычки со спины с небольшим металлическим кольцом.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белых кружевных трусов стринг AQ26.",
      images: [
        { src: "assets/catalog-melle-floral-white-thong-panties-front.jpg", alt: "Белые кружевные трусы стринг спереди" },
        { src: "assets/catalog-melle-floral-white-thong-panties-back.jpg", alt: "Белые кружевные трусы стринг со спины" },
        { src: "assets/catalog-melle-floral-white-thong-panties-front-close.jpg", alt: "Крупный план белых кружевных трусов стринг спереди" },
        { src: "assets/catalog-melle-floral-white-thong-panties-back-close.jpg", alt: "Крупный план декоративных перемычек белых трусов стринг" }
      ]
    },
    "melle-floral-blue-bikini-panties": {
      title: "Синие трусы бикини с цветочным узором",
      sku: "Артикул: AQ27",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Синий",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Средняя посадка, мягкая прозрачная сетка с крупным цветочным узором и аккуратные плоские края.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие синих трусов бикини с цветочным узором AQ27.",
      images: [
        { src: "assets/catalog-melle-floral-blue-bikini-panties-front.jpg", alt: "Синие трусы бикини с цветочным узором спереди" },
        { src: "assets/catalog-melle-floral-blue-bikini-panties-back.jpg", alt: "Синие трусы бикини с цветочным узором со спины" }
      ]
    },
    "melle-floral-black-bikini-panties": {
      title: "Черные трусы бикини с цветочным узором",
      sku: "Артикул: AQ28",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черный",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Средняя посадка, мягкая полупрозрачная сетка с крупным цветочным узором и гладкая передняя вставка.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черных трусов бикини с цветочным узором AQ28.",
      images: [
        { src: "assets/catalog-melle-floral-black-bikini-panties-front.jpg", alt: "Черные трусы бикини с цветочным узором спереди" },
        { src: "assets/catalog-melle-floral-black-bikini-panties-back.jpg", alt: "Черные трусы бикини с цветочным узором со спины" },
        { src: "assets/catalog-melle-floral-black-bikini-panties-model-back.jpg", alt: "Черные трусы бикини с цветочным узором на модели со спины" }
      ]
    },
    "melle-lace-black-nude-bra": {
      title: "Черный кружевной бюстгальтер с бежевой основой",
      sku: "Артикул: AQ29",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Черный / бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Мягкая кружевная чашка на косточках, широкие кружевные бретели и выразительная линия декольте.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черного кружевного бюстгальтера с бежевой основой AQ29.",
      images: [
        { src: "assets/catalog-melle-lace-black-nude-bra-model-front.jpg", alt: "Черный кружевной бюстгальтер с бежевой основой на модели спереди" },
        { src: "assets/catalog-melle-lace-black-nude-bra-set.jpg", alt: "Черный кружевной бюстгальтер с бежевой основой в комплекте" },
        { src: "assets/catalog-melle-lace-black-nude-bra-model-side.jpg", alt: "Черный кружевной бюстгальтер с бежевой основой на модели сбоку" },
        { src: "assets/catalog-melle-lace-black-nude-bra-model-back.jpg", alt: "Черный кружевной бюстгальтер с бежевой основой на модели со спины" }
      ]
    },
    "melle-lace-white-bra": {
      title: "Белый кружевной бюстгальтер с бежевой основой",
      sku: "Артикул: AQ30",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Белый / бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Кружевная чашка на косточках, декоративная верхняя линия и широкие бретели с кружевной отделкой.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белого кружевного бюстгальтера с бежевой основой AQ30.",
      images: [
        { src: "assets/catalog-melle-lace-white-bra-model-front.jpg", alt: "Белый кружевной бюстгальтер с бежевой основой на модели спереди" },
        { src: "assets/catalog-melle-lace-white-bra-set.jpg", alt: "Белый кружевной бюстгальтер с бежевой основой в комплекте" },
        { src: "assets/catalog-melle-lace-white-bra-model-side.jpg", alt: "Белый кружевной бюстгальтер с бежевой основой на модели сбоку" },
        { src: "assets/catalog-melle-lace-white-bra-model-back.jpg", alt: "Белый кружевной бюстгальтер с бежевой основой на модели со спины" }
      ]
    },
    "melle-lace-ivory-bra": {
      title: "Белый кружевной бюстгальтер с мягкой чашкой",
      sku: "Артикул: AQ31",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Мягкая чашка на косточках, прозрачная верхняя вставка, кружевной пояс и деликатная поддержка по бокам.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белого кружевного бюстгальтера с мягкой чашкой AQ31.",
      images: [
        { src: "assets/catalog-melle-lace-ivory-bra-model-front.jpg", alt: "Белый кружевной бюстгальтер с мягкой чашкой на модели спереди" },
        { src: "assets/catalog-melle-lace-ivory-bra-set.jpg", alt: "Белый кружевной бюстгальтер с мягкой чашкой в комплекте" },
        { src: "assets/catalog-melle-lace-ivory-bra-model-side.jpg", alt: "Белый кружевной бюстгальтер с мягкой чашкой на модели сбоку" },
        { src: "assets/catalog-melle-lace-ivory-bra-model-back.jpg", alt: "Белый кружевной бюстгальтер с мягкой чашкой на модели со спины" }
      ]
    },
    "melle-lace-white-longline-bra": {
      title: "Белый кружевной бюстгальтер с удлиненным поясом",
      sku: "Артикул: AQ32",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Чашка на косточках, прозрачная верхняя вставка и удлиненный кружевной пояс для более выразительной посадки.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белого кружевного бюстгальтера с удлиненным поясом AQ32.",
      images: [
        { src: "assets/catalog-melle-lace-white-longline-bra-model-front.jpg", alt: "Белый кружевной бюстгальтер с удлиненным поясом на модели спереди" },
        { src: "assets/catalog-melle-lace-white-longline-bra-set.jpg", alt: "Белый кружевной бюстгальтер с удлиненным поясом в комплекте" },
        { src: "assets/catalog-melle-lace-white-longline-bra-model-side.jpg", alt: "Белый кружевной бюстгальтер с удлиненным поясом на модели сбоку" },
        { src: "assets/catalog-melle-lace-white-longline-bra-model-back.jpg", alt: "Белый кружевной бюстгальтер с удлиненным поясом на модели со спины" }
      ]
    },
    "melle-lace-black-longline-bra": {
      title: "Черный кружевной бюстгальтер с удлиненным поясом",
      sku: "Артикул: AQ33",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Черный",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Чашка на косточках, прозрачная верхняя вставка и удлиненный кружевной пояс с выразительным нижним краем.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черного кружевного бюстгальтера с удлиненным поясом AQ33.",
      images: [
        { src: "assets/catalog-melle-lace-black-longline-bra-model-front.jpg", alt: "Черный кружевной бюстгальтер с удлиненным поясом на модели спереди" },
        { src: "assets/catalog-melle-lace-black-longline-bra-set.jpg", alt: "Черный кружевной бюстгальтер с удлиненным поясом в комплекте" },
        { src: "assets/catalog-melle-lace-black-longline-bra-model-side.jpg", alt: "Черный кружевной бюстгальтер с удлиненным поясом на модели сбоку" },
        { src: "assets/catalog-melle-lace-black-longline-bra-model-back.jpg", alt: "Черный кружевной бюстгальтер с удлиненным поясом на модели со спины" }
      ]
    },
    "melle-black-beige-embroidered-bra": {
      title: "Черно-бежевый бюстгальтер с вышивкой",
      sku: "Артикул: AQ34",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Черный / бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Формованная чашка на косточках, контрастная вышивка и плотные черные детали по поясу и бретелям.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черно-бежевого бюстгальтера с вышивкой AQ34.",
      images: [
        { src: "assets/catalog-melle-black-beige-embroidered-bra-model-front.jpg", alt: "Черно-бежевый бюстгальтер с вышивкой на модели спереди" },
        { src: "assets/catalog-melle-black-beige-embroidered-bra-set.jpg", alt: "Черно-бежевый бюстгальтер с вышивкой в комплекте" },
        { src: "assets/catalog-melle-black-beige-embroidered-bra-model-side.jpg", alt: "Черно-бежевый бюстгальтер с вышивкой на модели сбоку" },
        { src: "assets/catalog-melle-black-beige-embroidered-bra-model-back.jpg", alt: "Черно-бежевый бюстгальтер с вышивкой на модели со спины" }
      ]
    },
    "melle-black-beige-satin-bra": {
      title: "Черно-бежевый бюстгальтер с сатиновыми деталями",
      sku: "Артикул: AQ35",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Черный / бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Формованная чашка на косточках, сатиновые черные детали и декоративная вышивка по верхней линии.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черно-бежевого бюстгальтера с сатиновыми деталями AQ35.",
      images: [
        { src: "assets/catalog-melle-black-beige-satin-bra-model-front.jpg", alt: "Черно-бежевый бюстгальтер с сатиновыми деталями на модели спереди" },
        { src: "assets/catalog-melle-black-beige-satin-bra-set.jpg", alt: "Черно-бежевый бюстгальтер с сатиновыми деталями в комплекте" },
        { src: "assets/catalog-melle-black-beige-satin-bra-model-side.jpg", alt: "Черно-бежевый бюстгальтер с сатиновыми деталями на модели сбоку" },
        { src: "assets/catalog-melle-black-beige-satin-bra-model-back.jpg", alt: "Черно-бежевый бюстгальтер с сатиновыми деталями на модели со спины" }
      ]
    },
    "melle-black-bronze-leaf-bra": {
      title: "Черно-бронзовый бюстгальтер с кружевом",
      sku: "Артикул: AQ36",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Черный / бронзовый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Чашка на косточках, контрастное кружево с листовым узором и плотный пояс с декоративной центральной деталью.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черно-бронзового бюстгальтера с кружевом AQ36.",
      images: [
        { src: "assets/catalog-melle-black-bronze-leaf-bra-model-front.jpg", alt: "Черно-бронзовый бюстгальтер с кружевом на модели спереди" },
        { src: "assets/catalog-melle-black-bronze-leaf-bra-set.jpg", alt: "Черно-бронзовый бюстгальтер с кружевом в комплекте" },
        { src: "assets/catalog-melle-black-bronze-leaf-bra-model-side.jpg", alt: "Черно-бронзовый бюстгальтер с кружевом на модели сбоку" }
      ]
    },
    "melle-black-geometric-bra": {
      title: "Черный бюстгальтер с геометрической сеткой",
      sku: "Артикул: AQ37",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Черный",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Чашка на косточках, плотная черная основа и прозрачные геометрические вставки по бокам.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черного бюстгальтера с геометрической сеткой AQ37.",
      images: [
        { src: "assets/catalog-melle-black-geometric-bra-model-front.jpg", alt: "Черный бюстгальтер с геометрической сеткой на модели спереди" },
        { src: "assets/catalog-melle-black-geometric-bra-set.jpg", alt: "Черный бюстгальтер с геометрической сеткой в комплекте" },
        { src: "assets/catalog-melle-black-geometric-bra-model-side.jpg", alt: "Черный бюстгальтер с геометрической сеткой на модели сбоку" },
        { src: "assets/catalog-melle-black-geometric-bra-model-back.jpg", alt: "Черный бюстгальтер с геометрической сеткой на модели со спины" }
      ]
    },
    "melle-black-beige-beaded-bra": {
      title: "Черно-бежевый бюстгальтер с вышивкой и подвеской",
      sku: "Артикул: AQ38",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Черный / бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Чашка на косточках, бежевая сетка с черной вышивкой и декоративная подвеска по центру.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черно-бежевого бюстгальтера с вышивкой и подвеской AQ38.",
      images: [
        { src: "assets/catalog-melle-black-beige-beaded-bra-model-front.jpg", alt: "Черно-бежевый бюстгальтер с вышивкой и подвеской на модели спереди" },
        { src: "assets/catalog-melle-black-beige-beaded-bra-set.jpg", alt: "Черно-бежевый бюстгальтер с вышивкой и подвеской в комплекте" },
        { src: "assets/catalog-melle-black-beige-beaded-bra-model-side.jpg", alt: "Черно-бежевый бюстгальтер с вышивкой и подвеской на модели сбоку" },
        { src: "assets/catalog-melle-black-beige-beaded-bra-model-back.jpg", alt: "Черно-бежевый бюстгальтер с вышивкой и подвеской на модели со спины" }
      ]
    },
    "melle-rose-embroidered-bra": {
      title: "Розовый бюстгальтер с прозрачной вышивкой",
      sku: "Артикул: AQ39",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "byustgaltery",
      price: "Цена уточняется",
      color: "Розовый / пудровый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Чашка на косточках, прозрачная сетка с вышивкой и мягкая пудровая отделка.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие розового бюстгальтера с прозрачной вышивкой AQ39.",
      images: [
        { src: "assets/catalog-melle-rose-embroidered-bra-model-front.jpg", alt: "Розовый бюстгальтер с прозрачной вышивкой на модели спереди" },
        { src: "assets/catalog-melle-rose-embroidered-bra-set.jpg", alt: "Розовый бюстгальтер с прозрачной вышивкой в комплекте" },
        { src: "assets/catalog-melle-rose-embroidered-bra-model-side.jpg", alt: "Розовый бюстгальтер с прозрачной вышивкой на модели сбоку" },
        { src: "assets/catalog-melle-rose-embroidered-bra-model-back.jpg", alt: "Розовый бюстгальтер с прозрачной вышивкой на модели со спины" }
      ]
    },
    "melle-white-lace-panties": {
      title: "Белые кружевные трусы",
      sku: "Артикул: AQ40",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Кружевные панели, прозрачная сетка и мягкая посадка.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белых кружевных трусов AQ40.",
      images: [
        { src: "assets/catalog-melle-white-lace-panties-set.jpg", alt: "Белые кружевные трусы без модели" },
        { src: "assets/catalog-melle-white-lace-panties-model-front.jpg", alt: "Белые кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-white-lace-panties-model-back.jpg", alt: "Белые кружевные трусы на модели со спины" }
      ]
    },
    "melle-black-lace-panties": {
      title: "Черно-бежевые кружевные трусы",
      sku: "Артикул: AQ41",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черно-бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Кружевная передняя часть, прозрачная сетка и комфортная посадка.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черно-бежевых кружевных трусов AQ41.",
      images: [
        { src: "assets/catalog-melle-black-lace-panties-set.jpg", alt: "Черно-бежевые кружевные трусы без модели" },
        { src: "assets/catalog-melle-black-lace-panties-model-front.jpg", alt: "Черно-бежевые кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-black-lace-panties-model-back.jpg", alt: "Черно-бежевые кружевные трусы на модели со спины" }
      ]
    },
    "melle-black-beige-high-panties": {
      title: "Черно-бежевые трусы с высокой посадкой",
      sku: "Артикул: AQ42",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черно-бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Высокая посадка, контрастные черные панели и декоративное кружево.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черно-бежевых трусов с высокой посадкой AQ42.",
      images: [
        { src: "assets/catalog-melle-black-beige-high-panties-set.jpg", alt: "Черно-бежевые трусы с высокой посадкой без модели" },
        { src: "assets/catalog-melle-black-beige-high-panties-model-front.jpg", alt: "Черно-бежевые трусы с высокой посадкой на модели спереди" },
        { src: "assets/catalog-melle-black-beige-high-panties-model-back.jpg", alt: "Черно-бежевые трусы с высокой посадкой на модели со спины" }
      ]
    },
    "melle-white-high-lace-panties": {
      title: "Белые кружевные трусы с высокой посадкой",
      sku: "Артикул: AQ43",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Высокая посадка, мягкая сетка и кружевная отделка по бедру.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белых кружевных трусов с высокой посадкой AQ43.",
      images: [
        { src: "assets/catalog-melle-white-high-lace-panties-set.jpg", alt: "Белые кружевные трусы с высокой посадкой без модели" },
        { src: "assets/catalog-melle-white-high-lace-panties-model-front.jpg", alt: "Белые кружевные трусы с высокой посадкой на модели спереди" },
        { src: "assets/catalog-melle-white-high-lace-panties-model-back.jpg", alt: "Белые кружевные трусы с высокой посадкой на модели со спины" }
      ]
    },
    "melle-white-bikini-lace-panties": {
      title: "Белые кружевные трусы бикини",
      sku: "Артикул: AQ44",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Средняя посадка, прозрачная сетка и кружевные боковые панели.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белых кружевных трусов бикини AQ44.",
      images: [
        { src: "assets/catalog-melle-white-bikini-lace-panties-set.jpg", alt: "Белые кружевные трусы бикини без модели" },
        { src: "assets/catalog-melle-white-bikini-lace-panties-model-front.jpg", alt: "Белые кружевные трусы бикини на модели спереди" },
        { src: "assets/catalog-melle-white-bikini-lace-panties-model-back.jpg", alt: "Белые кружевные трусы бикини на модели со спины" }
      ]
    },
    "melle-white-high-mesh-lace-panties": {
      title: "Белые высокие кружевные трусы",
      sku: "Артикул: AQ45",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Высокая посадка, мягкая сетка и широкая кружевная отделка.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белых высоких кружевных трусов AQ45.",
      images: [
        { src: "assets/catalog-melle-white-high-mesh-lace-panties-set.jpg", alt: "Белые высокие кружевные трусы без модели" },
        { src: "assets/catalog-melle-white-high-mesh-lace-panties-model-front.jpg", alt: "Белые высокие кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-white-high-mesh-lace-panties-model-back.jpg", alt: "Белые высокие кружевные трусы на модели со спины" }
      ]
    },
    "melle-black-beige-mesh-lace-panties": {
      title: "Черно-бежевые кружевные трусы",
      sku: "Артикул: AQ46",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черно-бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Прозрачная сетка, черное кружево и декоративные перемычки спереди.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черно-бежевых кружевных трусов AQ46.",
      images: [
        { src: "assets/catalog-melle-black-beige-mesh-lace-panties-set.jpg", alt: "Черно-бежевые кружевные трусы без модели" },
        { src: "assets/catalog-melle-black-beige-mesh-lace-panties-model-front.jpg", alt: "Черно-бежевые кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-black-beige-mesh-lace-panties-model-back.jpg", alt: "Черно-бежевые кружевные трусы на модели со спины" }
      ]
    },
    "melle-white-low-lace-panties": {
      title: "Белые кружевные трусы",
      sku: "Артикул: AQ47",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Кружевные панели, прозрачная сетка и классическая посадка.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белых кружевных трусов AQ47.",
      images: [
        { src: "assets/catalog-melle-white-low-lace-panties-set.jpg", alt: "Белые кружевные трусы без модели" },
        { src: "assets/catalog-melle-white-low-lace-panties-model-front.jpg", alt: "Белые кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-white-low-lace-panties-model-back.jpg", alt: "Белые кружевные трусы на модели со спины" }
      ]
    },
    "melle-white-classic-lace-panties": {
      title: "Белые кружевные трусы",
      sku: "Артикул: AQ48",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Белый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Классическая посадка, прозрачная сетка и кружевная отделка по бокам.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие белых кружевных трусов AQ48.",
      images: [
        { src: "assets/catalog-melle-white-classic-lace-panties-set.jpg", alt: "Белые кружевные трусы без модели" },
        { src: "assets/catalog-melle-white-classic-lace-panties-model-front.jpg", alt: "Белые кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-white-classic-lace-panties-model-back.jpg", alt: "Белые кружевные трусы на модели со спины" }
      ]
    },
    "melle-black-low-lace-panties": {
      title: "Черные кружевные трусы",
      sku: "Артикул: AQ49",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черно-бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Классическая посадка, прозрачная сетка и черное кружево.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черных кружевных трусов AQ49.",
      images: [
        { src: "assets/catalog-melle-black-low-lace-panties-set.jpg", alt: "Черные кружевные трусы без модели" },
        { src: "assets/catalog-melle-black-low-lace-panties-model-front.jpg", alt: "Черные кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-black-low-lace-panties-model-back.jpg", alt: "Черные кружевные трусы на модели со спины" }
      ]
    },
    "melle-black-high-lace-panties": {
      title: "Черные высокие кружевные трусы",
      sku: "Артикул: AQ50",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черно-бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Высокая посадка, прозрачная сетка и выразительное черное кружево.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черных высоких кружевных трусов AQ50.",
      images: [
        { src: "assets/catalog-melle-black-high-lace-panties-set.jpg", alt: "Черные высокие кружевные трусы без модели" },
        { src: "assets/catalog-melle-black-high-lace-panties-model-front.jpg", alt: "Черные высокие кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-black-high-lace-panties-model-back.jpg", alt: "Черные высокие кружевные трусы на модели со спины" }
      ]
    },
    "melle-black-high-lace-panties-alt": {
      title: "Черные высокие кружевные трусы",
      sku: "Артикул: AQ51",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черно-бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Высокая посадка, прозрачная сетка и черное кружево.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черных высоких кружевных трусов AQ51.",
      images: [
        { src: "assets/catalog-melle-black-high-lace-panties-alt-set.jpg", alt: "Черные высокие кружевные трусы без модели" },
        { src: "assets/catalog-melle-black-high-lace-panties-alt-model-front.jpg", alt: "Черные высокие кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-black-high-lace-panties-alt-model-back.jpg", alt: "Черные высокие кружевные трусы на модели со спины" }
      ]
    },
    "melle-black-classic-lace-panties": {
      title: "Черные кружевные трусы",
      sku: "Артикул: AQ52",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Черно-бежевый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Классическая посадка, прозрачная сетка и черное кружево по бокам.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие черных кружевных трусов AQ52.",
      images: [
        { src: "assets/catalog-melle-black-classic-lace-panties-set.jpg", alt: "Черные кружевные трусы без модели" },
        { src: "assets/catalog-melle-black-classic-lace-panties-model-front.jpg", alt: "Черные кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-black-classic-lace-panties-model-back.jpg", alt: "Черные кружевные трусы на модели со спины" }
      ]
    },
    "melle-blush-lace-panties": {
      title: "Пудровые кружевные трусы",
      sku: "Артикул: AQ53",
      brand: "Melle",
      line: "Aquamuse selection",
      category: "trusy",
      price: "Цена уточняется",
      color: "Пудровый",
      sizes: [],
      sizeText: "уточнить наличие",
      fit: "Классическая посадка, мягкая сетка и кружевная отделка.",
      note: "Цена и размерная сетка подтянутся после синхронизации с таблицей. Если модель понравилась, можно написать нам и уточнить примерку.",
      whatsappText: "Здравствуйте! Хочу уточнить наличие пудровых кружевных трусов AQ53.",
      images: [
        { src: "assets/catalog-melle-blush-lace-panties-model-front.jpg", alt: "Пудровые кружевные трусы на модели спереди" },
        { src: "assets/catalog-melle-blush-lace-panties-model-back.jpg", alt: "Пудровые кружевные трусы на модели со спины" },
        { src: "assets/catalog-melle-blush-lace-panties-close.jpg", alt: "Крупный план пудровых кружевных трусов" }
      ]
    }
  };
  let productOpeners = document.querySelectorAll("[data-product-open]");
  const catalogFilterButtons = document.querySelectorAll("[data-catalog-filter]");
  const sizeToggle = document.querySelector(".size-filter-toggle");
  const sizeDialog = document.querySelector("#catalog-sizes");
  const catalogBrandSelect = document.querySelector("[data-catalog-brand]");
  const productClose = productModal.querySelector(".product-modal-close");
  const productScroll = productModal.querySelector("[data-product-scroll]");
  // Use the same purchase information in the catalog, favorites and cart.
  productModal.querySelector(".product-description").insertAdjacentHTML("afterend", `
    <details class="product-description product-service">
      <summary>Доставка и оплата</summary>
      <p>Заказы оформляем в WhatsApp. В чате можно уточнить наличие товара, стоимость доставки и время получения.</p>
      <p>По Бишкеку отправляем заказы через Яндекс Доставку после <strong>100% предоплаты</strong> за товар. Доставка оплачивается отдельно.</p>
    </details>
    <details class="product-description product-service">
      <summary>Примерка в шоуруме</summary>
      <p><strong>Craft Shop</strong> · 10:00–20:00<br>
        <a href="https://2gis.kg/bishkek/firm/70000001047364576?m=74.615762%2C42.851601%2F18.51" target="_blank" rel="noopener">Бишкек, ул. Медерова, 44/1</a>
      </p>
      <p>Примерка обычно занимает 30–45 минут. Индивидуальный подбор белья без покупки стоит <strong>2&nbsp;000&nbsp;сом</strong>.</p>
      <p>Перед визитом уточните, можно ли примерить эту модель и есть ли ваш размер.</p>
      <p><a data-fitting-request target="_blank" rel="noopener">Записаться в WhatsApp</a></p>
    </details>
  `);
  const shareProduct = document.createElement("a");
  shareProduct.className = "size-help";
  shareProduct.textContent = "Ссылка на товар";
  shareProduct.target = "_blank";
  shareProduct.rel = "noopener";
  shareProduct.hidden = true;
  productModal.querySelector(".product-description").append(shareProduct);
  shareProduct.addEventListener("click", async event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !navigator.clipboard?.writeText) return;
    event.preventDefault();
    const url = shareProduct.href;
    try {
      await navigator.clipboard.writeText(url);
      if (shareProduct.href === url) shareProduct.textContent = "Ссылка скопирована";
    } catch {
      if (shareProduct.href === url) window.prompt("Скопируйте ссылку на товар", url);
    }
  });
  const productSections = productModal.querySelectorAll(".product-description");
  const fittingRequest = productModal.querySelector("[data-fitting-request]");
  productSections.forEach(section => {
    section.addEventListener("toggle", () => {
      if (!section.open || productModal.hidden) return;
      const panel = productScroll.getBoundingClientRect();
      const bounds = section.getBoundingClientRect();
      if (bounds.bottom > panel.bottom) {
        productScroll.scrollTop += Math.max(0, Math.min(bounds.bottom - panel.bottom, bounds.top - panel.top - 56));
      }
    });
  });

  const productGalleryMain = productModal.querySelector("[data-product-zoom]");
  const productMainImage = productModal.querySelector("[data-product-main-image]");
  const productThumbsContainer = productModal.querySelector("[data-product-thumbs]");
  const productSku = productModal.querySelector("[data-product-sku]");
  const productTitle = productModal.querySelector("[data-product-title]");
  const productBrand = productModal.querySelector("[data-product-brand]");
  const productKit = productModal.querySelector("[data-product-kit]");
  const productNewBadge = productModal.querySelector("[data-product-new-arrival]");
  const productKitList = productModal.querySelector("[data-product-kit-list]");
  const productPrice = productModal.querySelector("[data-product-price]");
  const productColor = productModal.querySelector("[data-product-color]");
  const productSizes = productModal.querySelector("[data-product-sizes]");
  const productFit = productModal.querySelector("[data-product-fit]");
  const productWhatsapp = productModal.querySelector("[data-product-whatsapp]");
  const productCart = productModal.querySelector("[data-product-cart]");
  const productNote = productModal.querySelector("[data-product-note]");
  let lastFocusedElement = null;
  let currentProduct = null;
  let currentSelectedSize = "";
  let productCloseWatcher = null;
  let productBackPending = false;
  const catalogQuery = new URLSearchParams(window.location.search);
  const requestedCatalogCategory = catalogQuery.get("category") || "all";
  const requestedCatalogBrand = catalogQuery.get("brand") || "";
  const cleanCatalogBrand = (value) => String(value || "").normalize("NFKC").trim().replace(/\s+/g, " ");
  const normalizeCatalogBrand = (value) => cleanCatalogBrand(value).toLocaleLowerCase("ru");
  const unbrandedKey = "__unbranded__";
  const productBrandKey = (product) => normalizeCatalogBrand(product?.brand) || unbrandedKey;
  let activeCatalogBrand = normalizeCatalogBrand(requestedCatalogBrand);
  let catalogBrands = new Map();
  const normalizeSizeKey = (value) => String(value || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/\//g, "");
  // Only merge look-alike characters for search. Preserve original SKU size and price keys.
  const sizeLetters = { А: "A", В: "B", С: "C", Е: "E", Н: "H", К: "K", М: "M", О: "O", Р: "P", Т: "T", Х: "X" };
  const normalizeCatalogSearchSize = value => normalizeSizeKey(value)
    .replace(/[АВСЕНКМОРТХ]/g, char => sizeLetters[char]);
  let activeCatalogFilter = ["all", "byustgaltery", "trusy", "discounts", "new", "soon"].includes(requestedCatalogCategory)
    ? requestedCatalogCategory
    : "all";
  let activeSizes = new Set(catalogQuery.getAll("size").flatMap(value => value.split(","))
    .map(normalizeCatalogSearchSize).filter(Boolean));
  let requestedProductCode = "";
  const favoritesGrid = document.querySelector("[data-favorites-grid]");
  const catalogGrid = document.querySelector(".catalog-product-grid:not([data-favorites-grid])");
  const catalogStatus = document.querySelector("[data-catalog-status]");
  const catalogToolbar = document.querySelector(".catalog-toolbar");
  const catalogSort = document.querySelector("[data-catalog-sort]");
  if (catalogSort) {
    const requestedSort = catalogQuery.get("sort");
    catalogSort.value = [...catalogSort.options].some(option => option.value === requestedSort)
      ? requestedSort : "recommended";
  }
  const catalogSizeNotice = document.querySelector(".catalog-size-filter") || document.createElement("div");
  const catalogSizeNoticeText = document.createElement("span");
  const catalogSizeReset = document.createElement("button");
  catalogSizeNotice.hidden = true;
  catalogSizeNoticeText.setAttribute("role", "status");
  catalogSizeNoticeText.setAttribute("aria-live", "polite");
  catalogSizeNoticeText.setAttribute("aria-atomic", "true");
  catalogSizeNoticeText.textContent = "Загружаем каталог…";
  catalogSizeReset.type = "button";
  catalogSizeReset.textContent = "Сбросить фильтры";
  catalogSizeReset.hidden = true;
  catalogSizeNotice.prepend(catalogSizeNoticeText, catalogSizeReset);
  const catalogEmpty = document.createElement("div");
  catalogEmpty.className = "catalog-empty";
  catalogEmpty.hidden = true;
  catalogEmpty.innerHTML = "<strong>Подходящих товаров пока нет</strong><p>Попробуйте другой бренд, категорию или размер.</p>";

  if (catalogGrid) {
    catalogGrid.appendChild(catalogEmpty);
  }

  const matchesCatalogContext = (opener, product) => {
    if (!product || (activeCatalogBrand && productBrandKey(product) !== activeCatalogBrand)) return false;
    switch (activeCatalogFilter) {
      case "all": return true;
      case "discounts": return product.discountPercent > 0;
      case "new": return product.isNewArrival;
      case "soon": return product.isComingSoon;
      default: return (opener.dataset.productCategory || "byustgaltery") === activeCatalogFilter;
    }
  };

  const matchesSizes = (product, sizes) =>
    !sizes.size || product.sizes.some(size => sizes.has(normalizeCatalogSearchSize(size)));

  const productCountText = count => {
    const form = new Intl.PluralRules("ru").select(count);
    return count + " " + ({one: "товар", few: "товара", many: "товаров"}[form] || "товаров");
  };

  const sizeGroups = choices => {
    const bands = new Map();
    const letters = ["XXXS", "XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "XXXL", "3XL", "4XL", "5XL", "6XL"];
    const alpha = [], numeric = [], other = [];
    for (const size of choices) {
      const bra = size.match(/^(\d{2,3})[A-Z]+$/);
      if (letters.includes(size)) alpha.push(size);
      else if (bra) {
        if (!bands.has(bra[1])) bands.set(bra[1], []);
        bands.get(bra[1]).push(size);
      } else if (/^\d+$/.test(size)) numeric.push(size);
      else other.push(size);
    }
    const groups = [];
    if (bands.size) {
      const rows = [...bands.keys()].sort((a, b) => a - b).map(band => bands.get(band).sort());
      groups.push(["Обхват и чашка", rows]);
    }
    if (alpha.length) groups.push(["Буквенные размеры", [alpha.sort((a, b) => letters.indexOf(a) - letters.indexOf(b))]]);
    if (numeric.length) groups.push(["Числовые размеры", [numeric.sort((a, b) => a - b)]]);
    if (other.length) groups.push(["Другие размеры", [other.sort()]]);
    return groups;
  };

  if (sizeDialog) {
    const options = sizeDialog.querySelector(".size-options");
    const apply = sizeDialog.querySelector("[data-sizes-apply]");
    const clear = sizeDialog.querySelector("[data-sizes-clear]");
    let draft;
    let products;
    const choices = new Set();

    const preview = () => {
      const count = products.filter(product => matchesSizes(product, draft)).length;
      apply.textContent = "Показать " + productCountText(count);
      apply.disabled = !count && draft.size > 0;
      clear.disabled = !draft.size;
      for (const button of options.querySelectorAll("button")) {
        button.disabled = !choices.has(button.value) && !draft.has(button.value);
        button.setAttribute("aria-pressed", String(draft.has(button.value)));
      }
    };

    sizeToggle.addEventListener("click", () => {
      draft = new Set(activeSizes);
      products = [];
      choices.clear();
      productOpeners.forEach(opener => {
        const product = catalogProducts[opener.dataset.productOpen];
        if (!matchesCatalogContext(opener, product)) return;
        products.push(product);
        product.sizes.forEach(size => choices.add(normalizeCatalogSearchSize(size)));
      });
      const groups = sizeGroups(choices);
      const missing = [...draft].filter(size => !choices.has(size));
      if (missing.length) groups.unshift(["Нет в текущей подборке", [missing]]);
      options.replaceChildren();
      for (const [name, rows] of groups) {
        const group = document.createElement("fieldset");
        const title = document.createElement("legend");
        title.textContent = name;
        group.append(title);
        for (const sizes of rows) {
          const row = document.createElement("div");
          for (const size of sizes) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = button.value = size;
            button.addEventListener("click", () => {
              if (!draft.delete(size)) draft.add(size);
              preview();
            });
            row.append(button);
          }
          group.append(row);
        }
        options.append(group);
      }
      if (!choices.size) options.append("Нет доступных размеров. Попробуйте другой бренд или категорию.");
      preview();
      sizeDialog.showModal();
      options.scrollTop = 0;
    });
    sizeDialog.querySelector("[data-sizes-close]").addEventListener("click", () => sizeDialog.close());
    clear.addEventListener("click", () => {
      draft.clear();
      preview();
    });
    apply.addEventListener("click", () => {
      activeSizes = draft;
      sizeDialog.close();
      applyCatalogFilter();
      updateCatalogFilterUrl();
    });
  }

  const syncCatalogBrandOptions = () => {
    if (!catalogBrandSelect) return;
    catalogBrands = new Map();
    productOpeners.forEach((opener) => {
      const product = catalogProducts[opener.dataset.productOpen];
      if (!product) return;
      const key = productBrandKey(product);
      if (!catalogBrands.has(key)) catalogBrands.set(key, cleanCatalogBrand(product.brand) || "Без бренда");
    });
    catalogBrandSelect.textContent = "";
    const appendOption = (value, label) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      catalogBrandSelect.appendChild(option);
    };
    appendOption("", "Все бренды");
    [...catalogBrands].sort((left, right) => left[1].localeCompare(right[1], "ru", { sensitivity: "base" }))
      .forEach(([key, label]) => appendOption(key, label));
    if (activeCatalogBrand && !catalogBrands.has(activeCatalogBrand)) {
      appendOption(activeCatalogBrand, `${cleanCatalogBrand(requestedCatalogBrand) || activeCatalogBrand} — нет товаров`);
    }
    catalogBrandSelect.value = activeCatalogBrand;
    catalogBrandSelect.disabled = false;
  };

  const updateCatalogFilterUrl = () => {
    const url = new URL(window.location.href);
    const filters = { category: activeCatalogFilter === "all" ? "" : activeCatalogFilter, brand: activeCatalogBrand, size: [...activeSizes].join(","),
      sort: catalogSort?.value === "recommended" ? "" : catalogSort?.value };
    Object.entries(filters).forEach(([key, value]) => {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    });
    url.hash = "catalog-list";
    window.history.replaceState(window.history.state, "", url);
  };

  const syncCatalogFilterButtons = () => {
    catalogFilterButtons.forEach((item) => {
      const isActive = (item.dataset.catalogFilter || "all") === activeCatalogFilter;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
  };

  const catalogSwipeMedia = window.matchMedia("(max-width: 980px), (pointer: coarse)");
  const syncCatalogCardGallery = (opener) => {
    if (!catalogSwipeMedia.matches || !opener.matches(".catalog-product-card")) return;
    const media = opener.querySelector(".catalog-product-media");
    const product = catalogProducts[opener.dataset.productOpen];
    if (!media || !product) return;
    media.querySelector(".catalog-card-gallery")?.remove();
    media.querySelector(".catalog-photo-count")?.remove();
    media.classList.remove("has-swipe-gallery");
    const images = (product.images || []).filter((item, index, all) => item.src && all.findIndex((other) => other.src === item.src) === index);
    if (images.length < 2) return;

    const gallery = document.createElement("span");
    gallery.className = "catalog-card-gallery";
    images.forEach((item, index) => {
      const img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      setSmallPhoto(img, item.src, photoLabel(product, index));
      img.draggable = false;
      gallery.appendChild(img);
    });
    const counter = document.createElement("span");
    counter.className = "catalog-photo-count";
    counter.textContent = `1 / ${images.length}`;
    gallery.addEventListener("scroll", () => {
      const index = Math.round(gallery.scrollLeft / (gallery.clientWidth || 1));
      counter.textContent = `${Math.min(images.length, index + 1)} / ${images.length}`;
    }, { passive: true });

    // Let the browser scroll both the photo strip and the page naturally.
    let start = null;
    gallery.addEventListener("touchstart", (event) => {
      const touch = event.touches.length === 1 ? event.touches[0] : null;
      start = touch ? { x: touch.clientX, y: touch.clientY } : null;
      opener.dataset.suppressPhotoClickUntil = "0";
    }, { passive: true });
    gallery.addEventListener("touchmove", (event) => {
      if (!start || event.touches.length !== 1) return;
      const dx = Math.abs(event.touches[0].clientX - start.x);
      const dy = Math.abs(event.touches[0].clientY - start.y);
      if (dx > 12 && dx > dy) opener.dataset.suppressPhotoClickUntil = String(Date.now() + 700);
    }, { passive: true });
    gallery.addEventListener("touchend", () => { start = null; }, { passive: true });
    gallery.addEventListener("touchcancel", () => { start = null; }, { passive: true });
    media.append(gallery, counter);
    media.classList.add("has-swipe-gallery");
  };
  catalogSwipeMedia.addEventListener("change", () => productOpeners.forEach(syncCatalogCardGallery));

  const bindCatalogProductOpener = (opener) => {
    if (!opener || opener.dataset.productBound === "1") {
      return;
    }

    opener.dataset.productBound = "1";
    opener.addEventListener("click", (event) => {
      if (Date.now() < Number(opener.dataset.suppressPhotoClickUntil || 0)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    opener.addEventListener("click", openProductModal);
  };

  const refreshProductOpeners = () => {
    productOpeners = document.querySelectorAll("[data-product-open]");
  };

  const inferCatalogCategory = (product) => {
    const text = String(product?.title || "").toLowerCase();
    return /\u0442\u0440\u0443\u0441|стринг|slip|brief|bikini/.test(text) ? "trusy" : "byustgaltery";
  };

  const createDynamicCatalogProduct = (productCode, syncedProduct) => {
    if (findProductByCode(productCode)) {
      return null;
    }

    const productId = `dynamic-${productCode.toLowerCase()}`;
    const images = syncedProduct.images?.length
      ? syncedProduct.images
      : [{ src: HOME_CATALOG_MEDIA[productCode] || "assets/logo-aquamuse.svg", alt: syncedProduct.title || productCode }];

    catalogProducts[productId] = {
      productCode,
      sku: `Артикул: ${productCode}`,
      title: syncedProduct.title || productCode,
      brand: syncedProduct.brand || "",
      line: "",
      price: syncedProduct.price || "",
      color: "",
      sizes: syncedProduct.sizes || [],
      sizePrices: syncedProduct.sizePrices || {},
      sizeDiscounts: syncedProduct.sizeDiscounts || {},
      kitProductIds: syncedProduct.kitProductIds || [],
      kitProductId: syncedProduct.kitProductIds?.[0] || "",
      discountPercent: syncedProduct.discountPercent || 0,
      isNewArrival: Boolean(syncedProduct.isNewArrival),
      isComingSoon: Boolean(syncedProduct.isComingSoon),
      sizeText: syncedProduct.sizes?.length ? "" : "уточнить наличие",
      fit: "",
      note: "",
      whatsappText: "",
      images
    };

    if (catalogGrid) catalogGrid.appendChild(createCatalogCard(productId, productCode));
  };

  const createCatalogCard = (productId, productCode) => {
    const product = catalogProducts[productId];
    const card = document.createElement("button");
    card.className = "catalog-product-card";
    card.type = "button";
    card.dataset.productOpen = productId;
    card.dataset.productCode = productCode;
    card.dataset.productCategory = inferCatalogCategory(product);
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-controls", "product-modal");
    card.innerHTML = `
      <span class="catalog-product-media" aria-hidden="true">
        <img class="catalog-product-photo catalog-product-photo-primary" loading="lazy" decoding="async" alt="">
        <img class="catalog-product-photo catalog-product-photo-hover" loading="lazy" decoding="async" alt="">
      </span>
      <span class="catalog-product-brand"></span>
      <span class="catalog-product-title"></span>
      <span class="catalog-product-price"></span>
      <span class="catalog-product-sizes" aria-label="Размеры в наличии"></span>
    `;

    bindCatalogProductOpener(card);
    return card;
  };

  let catalogDisplayRanks = new Map();
  // Lower scores appear first. Unknown prices stay last in both directions.
  const catalogSortScore = (product, mode) => {
    if (!product || mode === "recommended") return 0;
    if (mode === "new") return product.isNewArrival ? -1 : 0;

    const sizes = product.sizes.filter(size => !activeSizes.size || activeSizes.has(normalizeCatalogSearchSize(size)));
    if (mode === "discount") {
      return sizes.length
        ? -Math.max(...sizes.map(size => getSizeDiscountPercent(product, size)))
        : -(product.discountPercent || 0);
    }

    const prices = sizes.length && Object.keys(product.sizePrices || {}).length
      ? sizes.flatMap(size => getPriceNumbers(getProductOrderPriceText(product, size)))
      : getPriceNumbers(getProductOrderPriceText(product));
    if (!prices.length) return Infinity;
    return mode === "price-desc" ? -Math.max(...prices) : Math.min(...prices);
  };

  const sortCatalogCards = () => {
    if (!catalogGrid) return;
    const mode = catalogSort.value;
    const aqNumber = (card) => {
      const code = card.dataset.productCode || catalogProducts[card.dataset.productOpen]?.productCode || "";
      const match = String(code).match(/^AQ(\d+(?:\.\d+)?)$/i);
      return match ? Number(match[1]) : -Infinity;
    };
    [...productOpeners]
      .filter(card => catalogGrid.contains(card))
      .map(card => ({
        card,
        score: catalogSortScore(catalogProducts[card.dataset.productOpen], mode),
        rank: catalogDisplayRanks.get(card.dataset.productCode) ?? Infinity,
        number: aqNumber(card)
      }))
      .sort((a, b) => (a.score - b.score) || (a.rank - b.rank) || (b.number - a.number))
      .forEach(({ card }) => catalogGrid.insertBefore(card.closest(".product-tile") || card, catalogEmpty));
  };

  const applyCatalogFilter = () => {
    sortCatalogCards();
    let visibleCount = 0;

    productOpeners.forEach((opener) => {
      const product = catalogProducts[opener.dataset.productOpen];
      const isVisible = matchesCatalogContext(opener, product) && matchesSizes(product, activeSizes);
      opener.hidden = !isVisible;
      if (opener.parentElement?.classList.contains("product-tile")) opener.parentElement.hidden = !isVisible;

      if (isVisible) {
        opener.querySelectorAll(".catalog-product-sizes span").forEach(badge => {
          badge.classList.toggle("matches-filter", activeSizes.has(normalizeCatalogSearchSize(badge.textContent)));
        });
        visibleCount += 1;
      }
    });

    const categoryLabel = { byustgaltery: "Бюстгальтеры", trusy: "Трусы", discounts: "Скидки", new: "Новинки", soon: comingSoonLabel }[activeCatalogFilter];
    const brandLabel = activeCatalogBrand ? catalogBrands.get(activeCatalogBrand) || cleanCatalogBrand(requestedCatalogBrand) || activeCatalogBrand : "";
    const description = [brandLabel, categoryLabel].filter(Boolean);
    if (sizeToggle) {
      const names = [...activeSizes];
      sizeToggle.querySelector("strong").textContent = names.length > 2 ? "Выбрано " + names.length : names.join(", ") || "Все размеры";
      sizeToggle.classList.toggle("has-sizes", Boolean(names.length));
      if (names.length > 2) description.push(names.join(", "));
    }
    catalogSizeNoticeText.textContent = ["Найдено: " + productCountText(visibleCount), ...description].join(" · ");
    catalogSizeReset.hidden = !activeCatalogBrand && !activeSizes.size && activeCatalogFilter === "all";
    catalogEmpty.hidden = visibleCount > 0;
  };

  catalogSort?.addEventListener("change", () => {
    sortCatalogCards();
    updateCatalogFilterUrl();
  });

  catalogSizeReset.addEventListener("click", () => {
    activeSizes.clear();
    activeCatalogFilter = "all";
    activeCatalogBrand = "";
    if (catalogBrandSelect) catalogBrandSelect.value = "";
    syncCatalogFilterButtons();
    applyCatalogFilter();
    updateCatalogFilterUrl();
  });

  catalogBrandSelect?.addEventListener("change", () => {
    activeCatalogBrand = catalogBrandSelect.value;
    applyCatalogFilter();
    updateCatalogFilterUrl();
  });

  catalogFilterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCatalogFilter = button.dataset.catalogFilter || "all";
      syncCatalogFilterButtons();
      applyCatalogFilter();
      updateCatalogFilterUrl();
    });
  });

  syncCatalogFilterButtons();

  const stopProductZoom = () => {
    if (productGalleryMain) {
      productGalleryMain.classList.remove("is-zooming");
    }
  };

  const moveProductZoom = (event) => {
    if (!productGalleryMain || !productMainImage || window.matchMedia("(max-width: 980px)").matches) {
      stopProductZoom();
      return;
    }

    const rect = productGalleryMain.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width);
    const y = Math.min(Math.max(event.clientY - rect.top, 0), rect.height);
    const xPercent = rect.width ? (x / rect.width) * 100 : 50;
    const yPercent = rect.height ? (y / rect.height) * 100 : 50;

    productGalleryMain.style.setProperty("--zoom-x", `${xPercent}%`);
    productGalleryMain.style.setProperty("--zoom-y", `${yPercent}%`);
    productGalleryMain.classList.add("is-zooming");
  };

  if (productGalleryMain && productMainImage) {
    productGalleryMain.addEventListener("mousemove", moveProductZoom);
    productGalleryMain.addEventListener("mouseenter", moveProductZoom);
    productGalleryMain.addEventListener("mouseleave", stopProductZoom);
    productGalleryMain.addEventListener("touchstart", stopProductZoom, { passive: true });
  }

  const setText = (element, value) => {
    if (element) {
      element.textContent = value;
    }
  };

  const parseCellValue = (cell) => {
    if (!cell || cell.v === null || cell.v === undefined) {
      return "";
    }

    return String(cell.f || cell.v).trim();
  };

  const normalizeCatalogColumnLabel = (value) => String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

  const findCatalogColumn = (columns, labels, fallbackIndex) => {
    const normalizedLabels = labels.map(normalizeCatalogColumnLabel);
    const index = columns.findIndex((column) => {
      return normalizedLabels.includes(normalizeCatalogColumnLabel(column.label))
        || normalizedLabels.includes(normalizeCatalogColumnLabel(column.id));
    });
    return index >= 0 ? index : fallbackIndex;
  };


  const normalizePriceText = (value) => {
    const text = String(value || "").trim();

    if (!text) {
      return "";
    }

    const cleanNumber = text.replace(/^(\d+)(?:[.,]0+)?$/, "$1");
    const spacedNumber = cleanNumber.replace(/^(\d{4,})$/, (match) => match.replace(/\B(?=(\d{3})+(?!\d))/g, " "));

    return /сом/i.test(spacedNumber) ? spacedNumber : `${spacedNumber} сом`;
  };

  const normalizeProductCode = (value) => {
    const match = String(value || "").trim().toUpperCase().match(/AQ\d+/);
    return match ? match[0] : "";
  };

  requestedProductCode = normalizeProductCode(window.history.state?.aquamuseProduct || catalogQuery.get("product"));

  const parseProductCodes = (value) => {
    if (Array.isArray(value)) {
      return [...new Set(value.flatMap(parseProductCodes))];
    }

    return [...new Set(String(value || "")
      .toUpperCase()
      .match(/AQ\d+(?:\.\d+)?/g) || [])]
      .map(normalizeProductCode)
      .filter(Boolean);
  };

  const extractSizeFromText = (value) => {
    const match = String(value || "").toUpperCase().match(/\b(\d{2,3}\s*[A-ZА-Я]{1,2}|XXXL|XXL|XL|XS|S|M|L)\b/);
    return match ? match[1].replace(/\s+/g, "") : "";
  };

  const stripSizeFromProductTitle = (value) => String(value || "")
    .replace(/\s+(?:\d{2,3}\s*[A-ZА-Я]{1,2}|\d{2,3}\s*\(\s*EU\s*\)|XXXL|XXL|XL|XS|S|M|L)\s*$/i, "")
    .trim();

  const parseStockCount = (value) => {
    const text = String(value || "").replace(",", ".");
    const count = Number.parseFloat(text);
    return Number.isFinite(count) ? count : 0;
  };

  const getPriceNumber = (value) => {
    const number = Number.parseInt(String(value || "").replace(/[^\d]/g, ""), 10);
    return Number.isFinite(number) ? number : 0;
  };

  const getPriceNumbers = (value) => {
    const matches = String(value || "").match(/(?:\d[\d\s]*\d|\d)(?:[.,]\d+)?/g) || [];
    return matches
      .map((item) => Number.parseInt(item.replace(/[^\d]/g, ""), 10))
      .filter((number) => Number.isFinite(number) && number > 0);
  };

  const formatSomPrice = (value) => `${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} сом`;

  const getSizeDiscountPercent = (product, size = "") => {
    const sizeDiscounts = product?.sizeDiscounts || {};
    const sizeKey = normalizeSizeKey(size);

    if (sizeKey && sizeDiscounts[sizeKey]) {
      return sizeDiscounts[sizeKey];
    }

    if (!Object.keys(sizeDiscounts).length) {
      return product?.discountPercent || 0;
    }

    return 0;
  };

  const getDisplayDiscountPercent = (product) => {
    const sizeDiscounts = product?.sizeDiscounts || {};
    const discountedValues = Object.values(sizeDiscounts).filter(Boolean);

    if (!discountedValues.length) {
      return product?.discountPercent || 0;
    }

    const sizes = product?.sizes || [];
    const allSizesDiscounted = sizes.length
      && sizes.every((size) => sizeDiscounts[normalizeSizeKey(size)] > 0);
    const uniqueDiscounts = [...new Set(discountedValues)];

    return allSizesDiscounted && uniqueDiscounts.length === 1 ? uniqueDiscounts[0] : 0;
  };

  const getDiscountedPriceText = (product, priceText = product?.price, selectedSize = "") => {
    const discount = selectedSize
      ? getSizeDiscountPercent(product, selectedSize)
      : getDisplayDiscountPercent(product);
    const prices = getPriceNumbers(priceText);

    if (!discount || !prices.length) {
      return "";
    }

    const discountedPrices = prices.map((price) => price * (100 - discount) / 100);
    const uniquePrices = [...new Set(discountedPrices.map((price) => Math.round(price)))].sort((a, b) => a - b);

    return uniquePrices.length === 1
      ? formatSomPrice(uniquePrices[0])
      : `${formatSomPrice(uniquePrices[0]).replace(/\s*сом$/i, "")} - ${formatSomPrice(uniquePrices[uniquePrices.length - 1])}`;
  };

  const getEffectivePriceRangeText = (product, priceText = product?.price) => {
    const sizeDiscounts = product?.sizeDiscounts || {};
    const sizePrices = product?.sizePrices || {};
    const sizes = product?.sizes || [];

    if (!sizes.length || !Object.keys(sizeDiscounts).length) {
      return "";
    }

    const values = sizes
      .map((size) => {
        const price = getPriceNumber(sizePrices[normalizeSizeKey(size)]);
        const discount = getSizeDiscountPercent(product, size);

        if (!price) {
          return 0;
        }

        return Math.round(discount ? price * (100 - discount) / 100 : price);
      })
      .filter(Boolean);

    const uniqueValues = [...new Set(values)].sort((a, b) => a - b);

    if (uniqueValues.length < 2) {
      return "";
    }

    const currentValues = getPriceNumbers(priceText).map((price) => Math.round(price)).sort((a, b) => a - b);
    const isSameRange = currentValues.length
      && uniqueValues[0] === currentValues[0]
      && uniqueValues[uniqueValues.length - 1] === currentValues[currentValues.length - 1];

    return isSameRange
      ? ""
      : `${formatSomPrice(uniqueValues[0]).replace(/\s+\S+$/, "")} - ${formatSomPrice(uniqueValues[uniqueValues.length - 1])}`;
  };

  const renderProductPrice = (element, product, priceText = product?.price, selectedSize = "") => {
    if (!element) {
      return;
    }

    const discountedPrice = getDiscountedPriceText(product, priceText, selectedSize);
    const effectivePriceRange = selectedSize ? "" : getEffectivePriceRangeText(product, priceText);
    element.textContent = "";

    if (!discountedPrice) {
      element.textContent = effectivePriceRange || priceText || "";
      element.classList.remove("has-discount-price");
      return;
    }

    element.classList.add("has-discount-price");
    const oldPrice = document.createElement("span");
    const newPrice = document.createElement("strong");
    oldPrice.className = "old-price";
    newPrice.className = "new-price";
    oldPrice.textContent = priceText;
    newPrice.textContent = discountedPrice;
    element.append(oldPrice, newPrice);
  };

  const buildPriceRange = (prices) => {
    const values = [...new Set(prices.map(getPriceNumber).filter(Boolean))].sort((a, b) => a - b);

    if (!values.length) {
      return "";
    }

    const format = (value) => normalizePriceText(String(value));
    return values.length === 1 ? format(values[0]) : `${format(values[0]).replace(/\s*сом$/i, "")} - ${format(values[values.length - 1])}`;
  };

  const parseSizeWithPrice = (value) => {
    const text = String(value || "").trim();
    const match = text.match(/^(.+?)\s*[:=]\s*(.+)$/);

    if (!match) {
      return { size: text, price: "" };
    }

    return {
      size: match[1].trim(),
      price: normalizePriceText(match[2])
    };
  };

  const addSizePrice = (map, size, price) => {
    const key = normalizeSizeKey(size);
    const normalizedPrice = normalizePriceText(price);

    if (key && normalizedPrice) {
      map[key] = normalizedPrice;
    }
  };

  const parseSizePriceMap = (source) => {
    const result = {};

    if (!source) {
      return result;
    }

    if (Array.isArray(source)) {
      source.forEach((item) => {
        if (typeof item === "string") {
          const parsed = parseSizeWithPrice(item);
          addSizePrice(result, parsed.size, parsed.price);
          return;
        }

        if (item && typeof item === "object") {
          const size = item.size || item.razmer || item["размер"];
          const price = item.price || item.cena || item["цена"];
          addSizePrice(result, size, price);
        }
      });

      return result;
    }

    if (typeof source === "object") {
      Object.entries(source).forEach(([size, price]) => {
        addSizePrice(result, size, price);
      });
    }

    return result;
  };

  const addSizeDiscount = (map, size, discount) => {
    const key = normalizeSizeKey(size);
    const percent = parseDiscountPercent(discount);

    if (key && percent > 0) {
      map[key] = Math.max(map[key] || 0, percent);
    }
  };

  const parseSizeDiscountMap = (source) => {
    const result = {};

    if (!source) {
      return result;
    }

    if (Array.isArray(source)) {
      source.forEach((item) => {
        if (item && typeof item === "object") {
          const size = item.size || item.razmer || item["размер"];
          const discount = item.skidki || item.skidka || item.discount || item.sale || item["скидки"] || item["скидка"];
          addSizeDiscount(result, size, discount);
        }
      });

      return result;
    }

    if (typeof source === "object") {
      Object.entries(source).forEach(([size, discount]) => {
        addSizeDiscount(result, size, discount);
      });
    }

    return result;
  };

  const getSyncedJson = (value) => {
    if (!value) {
      return {};
    }

    try {
      return JSON.parse(value);
    } catch (error) {
      return {};
    }
  };

  const setProductPriceForSize = (product, size) => {
    if (!productPrice) {
      return;
    }

    const selectedPrice = product.sizePrices?.[normalizeSizeKey(size)];
    renderProductPrice(productPrice, product, selectedPrice || "Цена уточняется", size);
  };

  const getProductOrderPriceText = (product, selectedSize = "") => {
    const selectedPrice = selectedSize && product.sizePrices?.[normalizeSizeKey(selectedSize)]
      ? product.sizePrices[normalizeSizeKey(selectedSize)]
      : "";
    if (selectedSize && !selectedPrice) {
      return "";
    }

    const basePrice = selectedPrice || product.price || "";
    const discountedPrice = getDiscountedPriceText(product, basePrice, selectedSize);
    const effectivePriceRange = selectedSize ? "" : getEffectivePriceRangeText(product, basePrice);

    return discountedPrice || effectivePriceRange || basePrice;
  };

  const getProductWhatsappUrl = (product, selectedSize) => {
    const price = getProductOrderPriceText(product, selectedSize);
    const text = "Здравствуйте! Хочу заказать «" + product.title + "», размер " + selectedSize
      + (price ? " — " + price : "") + ".";

    return 'https://wa.me/996550333087?text=' + encodeURIComponent(text);
  };

  const renderSizeBadges = (container, sizes, fallbackText = "уточнить", options = {}) => {
    if (!container) {
      return;
    }

    container.textContent = "";

    if (!sizes.length) {
      const fallback = document.createElement("span");
      fallback.textContent = fallbackText;
      container.appendChild(fallback);
      return;
    }

    sizes.forEach((size) => {
      const badge = document.createElement(options.interactive ? "button" : "span");
      const discountPercent = options.getDiscountPercent?.(size) || 0;
      badge.textContent = size;

      if (discountPercent > 0) {
        badge.classList.add("is-discount-size");
        badge.dataset.discountLabel = `-${discountPercent}%`;
        badge.setAttribute("aria-label", `${size}, скидка ${discountPercent}%`);
      }

      if (options.interactive) {
        badge.type = "button";
        badge.dataset.productSize = size;
        badge.setAttribute("aria-pressed", "false");
        badge.addEventListener("click", () => {
          container.querySelectorAll("[data-product-size]").forEach((item) => {
            item.classList.toggle("is-active", item === badge);
            item.setAttribute("aria-pressed", String(item === badge));
          });
          options.onSelect?.(size);
        });
      }

      container.appendChild(badge);
    });
  };

  const buildProductMessage = (product) => {
    const sizes = product.sizes.length ? ` Размеры в наличии: ${product.sizes.join(", ")}.` : "";
    return `Здравствуйте! Хочу уточнить наличие ${product.title}.${sizes}`;
  };

  const parseCatalogSyncPayload = (payload) => {
    const rows = payload.table?.rows || [];
    const columns = payload.table?.cols || [];
    const columnCount = columns.length || (rows[0]?.c || []).length;
    const hasNewCatalogShape = columnCount >= 9;
    const productCodeIndex = findCatalogColumn(columns, ["product_id"], 0);
    const kitProductIndex = findCatalogColumn(columns, ["komplekt_id", "kit_id", "related_product_id", "related_product", "set_product_id"], -1);
    const brandIndex = findCatalogColumn(columns, ["brend", "brand", "бренд"], -1);
    const articleIndex = findCatalogColumn(columns, ["article", "artikul", "артикул", "_source_artikul", "source_artikul"], -1);
    const titleIndex = findCatalogColumn(columns, ["name", "наименование"], hasNewCatalogShape ? 2 : 2);
    const sizesIndex = findCatalogColumn(columns, ["available_sizes", "sizes", "размеры"], hasNewCatalogShape ? 3 : -1);
    const priceIndex = findCatalogColumn(columns, ["цена_craft", "cena_craft", "price_craft", "craft_price", "цена craft", "cena craft", "price", "цена"], hasNewCatalogShape ? 4 : 4);
    const discountIndex = findCatalogColumn(columns, ["skidki", "skidka", "discount", "sale", "скидки", "скидка"], -1);
    const newArrivalIndex = findCatalogColumn(columns, ["novoe_postuplenie", "new_arrival", "new", "новое_поступление", "новинка"], -1);
    const stockIndex = findCatalogColumn(columns, ["остаток", "ostatok", "stock", "qty", "quantity"], -1);
    const jsonIndex = findCatalogColumn(columns, ["_json", "json"], hasNewCatalogShape ? 6 : -1);

    return rows.reduce((result, row) => {
      const cells = row.c || [];
      const rawProductCode = parseCellValue(cells[productCodeIndex]).toUpperCase();
      const productCode = normalizeProductCode(rawProductCode);

      if (!productCode) {
        return result;
      }

      const syncedJson = jsonIndex >= 0 ? getSyncedJson(parseCellValue(cells[jsonIndex])) : {};
      const isComingSoon = parseMarkedValue(syncedJson.coming_soon);
      const isOutOfStock = stockIndex >= 0 && parseStockCount(parseCellValue(cells[stockIndex])) <= 0;
      if (isOutOfStock && !isComingSoon) return result;

      const rawTitle = parseCellValue(cells[titleIndex]);
      const title = stripSizeFromProductTitle(syncedJson.name || syncedJson.title || rawTitle);
      const brand = brandIndex >= 0
        ? parseCellValue(cells[brandIndex])
        : (syncedJson.brend || syncedJson.brand || "");
      const article = articleIndex >= 0
        ? parseCellValue(cells[articleIndex])
        : (syncedJson.article || syncedJson.row_product_id || rawProductCode);
      const kitProductIds = parseProductCodes(parseCellValue(cells[kitProductIndex]));
      if (!kitProductIds.length) {
        kitProductIds.push(...parseProductCodes(
          syncedJson.related_product_ids
          || syncedJson.related_product_id
          || syncedJson.komplekt_ids
          || syncedJson.komplekt_id
          || syncedJson.kit_id
          || syncedJson.set_product_id
        ));
      }
      const sizesFromCell = parseCellValue(cells[sizesIndex])
        .split(",")
        .map((size) => parseSizeWithPrice(size.trim()).size)
        .filter(Boolean);
      const sizesFromJson = Array.isArray(syncedJson.available_sizes)
        ? syncedJson.available_sizes
          .map((item) => (typeof item === "string" ? parseSizeWithPrice(item).size : item?.size || item?.razmer || item?.["размер"]))
          .filter(Boolean)
        : [];
      const sizes = isOutOfStock ? [] : (sizesFromJson.length ? sizesFromJson : sizesFromCell);
      const price = parseCellValue(cells[priceIndex]);
      const discountPercent = Math.max(
        parseDiscountPercent(parseCellValue(cells[discountIndex])),
        parseDiscountPercent(syncedJson.skidki || syncedJson["скидки"] || syncedJson.discount || syncedJson.sale)
      );
      const isNewArrival = isCatalogNewArrival(parseCellValue(cells[newArrivalIndex]), syncedJson, isOutOfStock);
      const sizePrices = {
        ...parseSizePriceMap(syncedJson.size_prices),
        ...parseSizePriceMap(syncedJson.prices_by_size),
        ...parseSizePriceMap(syncedJson.price_by_size),
        ...parseSizePriceMap(syncedJson.sizePrices),
        ...parseSizePriceMap(syncedJson.variants),
        ...parseSizePriceMap(syncedJson.available_sizes)
      };
      const rowSize = isOutOfStock ? "" : (extractSizeFromText(rawTitle) || (sizes.length === 1 ? sizes[0] : ""));
      const sizeDiscounts = {
        ...parseSizeDiscountMap(syncedJson.size_discounts),
        ...parseSizeDiscountMap(syncedJson.discounts_by_size),
        ...parseSizeDiscountMap(syncedJson.discount_by_size),
        ...parseSizeDiscountMap(syncedJson.sizeDiscounts)
      };
      const images = parseCatalogImages(syncedJson.images || syncedJson.product_images || syncedJson.photos);

      if (rowSize && price) {
        addSizePrice(sizePrices, rowSize, price);
      }

      if (rowSize && discountPercent > 0) {
        addSizeDiscount(sizeDiscounts, rowSize, discountPercent);
      }

      columns.forEach((column, columnIndex) => {
        const label = normalizeCatalogColumnLabel(column.label);
        const rawValue = parseCellValue(cells[columnIndex]);
        let sizeLabel = "";

        if (/^(price_|цена_|cena_|size_price_|razmer_)/.test(label)) {
          sizeLabel = label
            .replace(/^(price_|цена_|cena_|size_price_|razmer_)/, "")
            .replace(/_/g, "");
        } else if (/(_price|_цена|_cena)$/.test(label)) {
          sizeLabel = label
            .replace(/(_price|_цена|_cena)$/, "")
            .replace(/_/g, "");
        } else if (/^(\d{2,3}[a-z]{1,2}|xs|s|m|l|xl|xxl|xxxl)$/.test(label)) {
          sizeLabel = label;
        }

        if (sizeLabel && rawValue) {
          addSizePrice(sizePrices, sizeLabel, rawValue);
        }
      });

      const existing = result[productCode] || {
        article: "",
        brand: "",
        title: "",
        sizes: [],
        price: "",
        sizePrices: {},
        sizeDiscounts: {},
        kitProductIds: [],
        color: "",
        fit: "",
        note: "",
        discountPercent: 0,
        isNewArrival: false
      };
      const nextSizePrices = { ...existing.sizePrices, ...sizePrices };
      const nextSizeDiscounts = { ...existing.sizeDiscounts, ...sizeDiscounts };
      const nextSizes = [...existing.sizes];

      sizes.forEach((size) => {
        if (!nextSizes.some((item) => normalizeSizeKey(item) === normalizeSizeKey(size))) {
          nextSizes.push(size);
        }
      });

      if (rowSize && !nextSizes.some((item) => normalizeSizeKey(item) === normalizeSizeKey(rowSize))) {
        nextSizes.push(rowSize);
      }

      result[productCode] = {
        article: existing.article || article || rawProductCode,
        brand: existing.brand || brand,
        title: existing.title || title,
        sizes: nextSizes,
        price: buildPriceRange(Object.values(nextSizePrices)) || existing.price || price,
        sizePrices: nextSizePrices,
        sizeDiscounts: nextSizeDiscounts,
        images: existing.images?.length ? existing.images : images,
        kitProductIds: existing.kitProductIds?.length ? existing.kitProductIds : kitProductIds,
        color: existing.color || syncedJson.color || syncedJson.cvet || syncedJson["цвет"] || "",
        fit: existing.fit || syncedJson.fit || syncedJson.fit_description || syncedJson.fitDescription || syncedJson.posadka || syncedJson["посадка"] || "",
        note: existing.note || syncedJson.note || syncedJson.hint || syncedJson.podskazka || syncedJson["подсказка"] || "",
        discountPercent: Math.max(existing.discountPercent || 0, ...Object.values(nextSizeDiscounts), discountPercent),
        isNewArrival: existing.isNewArrival || isNewArrival,
        isComingSoon: existing.isComingSoon || isComingSoon
      };

      return result;
    }, {});
  };

  const parseCatalogSyncResponse = (text) => {
    const match = text.match(/setResponse\(([\s\S]+)\);?$/);

    if (!match) {
      return {};
    }

    return parseCatalogSyncPayload(JSON.parse(match[1]));
  };

  const populateCatalogCard = (opener, product, productCode) => {
    const cardTitle = opener.querySelector(".catalog-product-title");
    setText(cardTitle, product.title);
    opener.querySelector(".catalog-coming-soon-badge")?.remove();
    if (product.isComingSoon) cardTitle?.after(makeComingSoonBadge());
    opener.querySelector(".catalog-nursing-badge")?.remove();
    if (cardTitle && nursingProductCodes.has(productCode)) {
      const badge = document.createElement("span");
      badge.className = "catalog-nursing-badge";
      badge.textContent = "Для кормящих";
      cardTitle.after(badge);
    }
    setText(opener.querySelector(".catalog-product-brand"), product.brand);
    opener.dataset.productCategory = inferCatalogCategory(product);
    const productMedia = opener.querySelector(".catalog-product-media");
    const primaryImage = opener.querySelector(".catalog-product-photo-primary");
    const hoverImage = opener.querySelector(".catalog-product-photo-hover");
    if (primaryImage && product.images?.[0]) {
      setSmallPhoto(primaryImage, product.images[0].src, photoLabel(product));
    }
    if (hoverImage && product.images?.length) {
      const index = product.images[1] ? 1 : 0;
      setSmallPhoto(hoverImage, product.images[index].src, photoLabel(product, index));
    }
    syncCatalogCardGallery(opener);
    opener.classList.toggle("has-discount", product.discountPercent > 0);
    opener.classList.toggle("has-new-arrival", product.isNewArrival);
    if (product.discountPercent > 0) {
      opener.dataset.discountLabel = `-${product.discountPercent}%`;
      if (productMedia) {
        productMedia.dataset.discountLabel = `-${product.discountPercent}%`;
      }
    } else {
      delete opener.dataset.discountLabel;
      if (productMedia) {
        delete productMedia.dataset.discountLabel;
      }
    }
    if (productMedia) {
      if (product.isNewArrival) {
        productMedia.dataset.newArrivalLabel = "Новинка";
      } else {
        delete productMedia.dataset.newArrivalLabel;
      }
    }
    renderProductPrice(opener.querySelector(".catalog-product-price"), product);
    renderSizeBadges(opener.querySelector(".catalog-product-sizes"), product.sizes, product.sizeText, {
      getDiscountPercent: (size) => getSizeDiscountPercent(product, size)
    });
  };

  const initFavoritesPage = catalogSync => {
    const unavailable = document.querySelector("[data-unavailable-list]");
    const empty = document.querySelector("[data-favorites-empty]");
    const ids = new Map(Object.entries(catalogProducts).map(([id, product]) => [
      normalizeProductCode(product.productCode || product.sku), id
    ]));
    const render = () => {
      const existing = new Map([...favoritesGrid.children].map(tile => [tile.querySelector("[data-favorite-code]").dataset.favoriteCode, tile]));
      const tiles = [];
      unavailable.replaceChildren();
      for (const code of [...favorites].reverse()) {
        const id = ids.get(code);
        if (!id || !catalogSync[code]) {
          const row = document.createElement("p");
          row.className = "unavailable-favorite";
          row.append(code + " · Сейчас нет в каталоге", makeFavoriteButton(code, code));
          unavailable.append(row);
          continue;
        }
        if (existing.has(code)) {
          tiles.push(existing.get(code));
          continue;
        }
        const card = createCatalogCard(id, code);
        populateCatalogCard(card, catalogProducts[id], code);
        tiles.push(favoriteTile(card, code, catalogProducts[id].title));
      }
      favoritesGrid.replaceChildren(...tiles);
      refreshProductOpeners();
      document.querySelector("[data-favorite-total]").textContent = favorites.size ? "(" + favorites.size + ")" : "";
      empty.hidden = Boolean(favorites.size);
      favoritesGrid.hidden = !tiles.length;
      document.querySelector(".favorites-caption").hidden = !favorites.size;
      document.querySelector(".favorites-heading a").hidden = !favorites.size;
    };
    render();
    document.addEventListener("aquamuse:favorites", render);
  };

  const applyCatalogSync = (catalogSync) => {
    Object.entries(catalogSync).forEach(([productCode, syncedProduct]) => {
      if (!findProductByCode(productCode)) {
        createDynamicCatalogProduct(productCode, syncedProduct);
      }
    });
    refreshProductOpeners();

    Object.entries(catalogSync).forEach(([productCode, syncedProduct]) => {
      const product = findProductByCode(productCode);

      if (!product) {
        return;
      }

      product.productCode = productCode;
      product.sku = syncedProduct.article ? `\u0410\u0440\u0442\u0438\u043a\u0443\u043b: ${syncedProduct.article}` : product.sku;
      product.brand = Object.prototype.hasOwnProperty.call(syncedProduct, "brand")
        ? syncedProduct.brand
        : product.brand;
      product.title = syncedProduct.title || product.title;
      product.color = Object.prototype.hasOwnProperty.call(syncedProduct, "color")
        ? syncedProduct.color
        : product.color;
      product.fit = Object.prototype.hasOwnProperty.call(syncedProduct, "fit")
        ? syncedProduct.fit
        : product.fit;
      product.note = Object.prototype.hasOwnProperty.call(syncedProduct, "note")
        ? syncedProduct.note
        : product.note;
      product.price = syncedProduct.price || product.price;
      product.sizes = syncedProduct.sizes;
      product.sizePrices = syncedProduct.sizePrices || {};
      product.sizeDiscounts = syncedProduct.sizeDiscounts || {};
      if (syncedProduct.images?.length) {
        product.images = syncedProduct.images;
      }
      product.kitProductIds = syncedProduct.kitProductIds || [];
      product.kitProductId = product.kitProductIds[0] || "";
      product.discountPercent = syncedProduct.discountPercent || 0;
      product.isNewArrival = Boolean(syncedProduct.isNewArrival);
      product.isComingSoon = Boolean(syncedProduct.isComingSoon);
      product.sizeText = product.sizes.length ? "" : "\u0443\u0442\u043e\u0447\u043d\u0438\u0442\u044c \u043d\u0430\u043b\u0438\u0447\u0438\u0435";
      product.whatsappText = buildProductMessage(product);
    });

    productOpeners.forEach((opener, index) => {
      const productId = opener.dataset.productOpen;
      const productCode = (opener.dataset.productCode || `AQ${index + 1}`).toUpperCase();
      const product = catalogProducts[productId];
      const syncedProduct = catalogSync[productCode];

      if (!product) {
        return;
      }

      if (!syncedProduct) {
        delete catalogProducts[productId];
        opener.hidden = true;
        return;
      }

      product.productCode = productCode;
      product.sku = syncedProduct.article ? `Артикул: ${syncedProduct.article}` : product.sku;
      product.brand = Object.prototype.hasOwnProperty.call(syncedProduct, "brand")
        ? syncedProduct.brand
        : product.brand;
      product.title = syncedProduct.title || product.title;
      product.color = Object.prototype.hasOwnProperty.call(syncedProduct, "color")
        ? syncedProduct.color
        : product.color;
      product.fit = Object.prototype.hasOwnProperty.call(syncedProduct, "fit")
        ? syncedProduct.fit
        : product.fit;
      product.note = Object.prototype.hasOwnProperty.call(syncedProduct, "note")
        ? syncedProduct.note
        : product.note;
      product.price = syncedProduct.price || product.price;
      product.sizes = syncedProduct.sizes;
      product.sizePrices = syncedProduct.sizePrices || {};
      product.sizeDiscounts = syncedProduct.sizeDiscounts || {};
      if (syncedProduct.images?.length) {
        product.images = syncedProduct.images;
      }
      product.kitProductIds = syncedProduct.kitProductIds || [];
      product.kitProductId = product.kitProductIds[0] || "";
      product.discountPercent = syncedProduct.discountPercent || 0;
      product.isNewArrival = Boolean(syncedProduct.isNewArrival);
      product.isComingSoon = Boolean(syncedProduct.isComingSoon);
      product.sizeText = product.sizes.length ? "" : "уточнить наличие";
      product.whatsappText = buildProductMessage(product);

      populateCatalogCard(opener, product, productCode);
      if (catalogGrid) catalogGrid.insertBefore(favoriteTile(opener, productCode, product.title), catalogEmpty);
    });

    const hasDiscounts = Object.values(catalogProducts).some((product) => (product.discountPercent || 0) > 0);
    const hasNewArrivals = Object.values(catalogProducts).some((product) => product.isNewArrival);
    const hasComingSoon = Object.values(catalogProducts).some((product) => product.isComingSoon);
    catalogFilterButtons.forEach((button) => {
      if ((button.dataset.catalogFilter || "") === "discounts") {
        button.hidden = !hasDiscounts;
      }
      if ((button.dataset.catalogFilter || "") === "new") {
        button.hidden = !hasNewArrivals;
      }
      if (button.dataset.catalogFilter === "soon") {
        button.hidden = !hasComingSoon;
      }
    });

    if (!productModal.hidden && currentProduct) {
      renderProduct(currentProduct);
    }
  };

  const loadCatalogSync = async () => {
    let catalogSync;
    try {
      const catalogPayload = await getCatalogSyncPayload();
      if (!Array.isArray(catalogPayload?.table?.rows) || catalogPayload.status === "error") {
        throw new Error("Invalid catalog response");
      }
      catalogSync = parseCatalogSyncPayload(catalogPayload);
      applyCatalogSync(catalogSync);
      const order = Array.isArray(catalogPayload.catalogOrder) ? catalogPayload.catalogOrder : [];
      catalogDisplayRanks = new Map(order.map((code, index) => [code, index]));
      if (favoritesGrid) {
        initFavoritesPage(catalogSync);
      } else {
        syncCatalogBrandOptions();
        applyCatalogFilter();
      }
    } catch (error) {
      console.warn("Catalog sync unavailable", error);
      if (catalogStatus) {
        catalogStatus.querySelector("strong").textContent = favoritesGrid ? "Не удалось загрузить избранное." : "Не удалось загрузить каталог.";
        const retry = catalogStatus.querySelector("button");
        retry.hidden = false;
        retry.addEventListener("click", () => window.location.reload());
      }
      return;
    }

    if (catalogStatus) catalogStatus.hidden = true;
    if (catalogToolbar) catalogToolbar.hidden = false;
    catalogSizeNotice.hidden = false;
    if (catalogGrid) catalogGrid.hidden = false;
    openRequestedCatalogProduct();
    return catalogSync;
  };

  const findProductByCode = (productCode) => {
    const normalizedCode = normalizeProductCode(productCode);

    if (!normalizedCode) {
      return null;
    }

    return Object.values(catalogProducts).find((product) => normalizeProductCode(product.productCode || product.sku || "") === normalizedCode) || null;
  };

  const renderProductKit = (product) => {
    if (!productKit || !productKitList) {
      return;
    }

    productKitList.textContent = "";
    const relatedProducts = (product.kitProductIds?.length ? product.kitProductIds : [product.kitProductId])
      .map(findProductByCode)
      .filter((relatedProduct, index, list) => relatedProduct && relatedProduct !== product && list.indexOf(relatedProduct) === index);

    if (!relatedProducts.length) {
      productKit.hidden = true;
      return;
    }

    productKit.hidden = false;

    relatedProducts.forEach((relatedProduct) => {
      const image = relatedProduct.images?.[0];
      const button = document.createElement("button");
      const thumb = document.createElement("img");
      const title = document.createElement("span");

      button.className = "product-kit-card";
      button.type = "button";
      title.textContent = relatedProduct.title || "";

      if (image) {
        setSmallPhoto(thumb, image.src, photoLabel(relatedProduct));
      }

      button.append(thumb, title);
      button.addEventListener("click", () => {
        openProduct(relatedProduct);
      });
      productKitList.appendChild(button);
    });
  };

  const sizeStatus = productModal.querySelector("[data-size-status]");
  const sizeLabel = productModal.querySelector("#size-label");
  const sizeConsult = productModal.querySelector("[data-size-consult]");
  let editingCartId = "";

  const cartSelection = (product, size) => ({
    title: product.title || "",
    size,
    price: getProductOrderPriceText(product, size),
    discountPercent: getSizeDiscountPercent(product, size) || 0
  });

  const renderProductSizes = (product) => {
    if (!productSizes) {
      return;
    }

    const fallback = product.isComingSoon ? comingSoonLabel : (product.sizeText || "уточнить");
    const sizes = product.isComingSoon ? [] : product.sizes;
    const code = normalizeProductCode(product.productCode || product.sku);
    const updateFittingRequest = size => {
      const model = "«" + product.title + "» (" + code + ")" + (size ? ", размер " + size : "");
      fittingRequest.href = "https://wa.me/996550333087?text=" + encodeURIComponent(
        "Здравствуйте! Хочу записаться на примерку. Подскажите, можно ли примерить модель " + model + "?"
      );
    };
    updateFittingRequest("");
    const source = lastFocusedElement?.dataset;
    editingCartId = source?.cartProductCode === code ? source.cartItemId : "";
    productCart.textContent = editingCartId ? "Сохранить" : "В корзину";
    productCart.hidden = productWhatsapp.hidden = !sizes.length;
    sizeLabel.textContent = sizes.length ? "Выберите размер" : "Наличие";
    sizeConsult.href = "https://wa.me/996550333087?text=" + encodeURIComponent(
      "Здравствуйте! Подскажите, пожалуйста, какие размеры модели «" + product.title + "» (" + code + ") есть в наличии?"
    );
    sizeStatus.textContent = "";
    productSizes.classList.remove("needs-size");
    renderSizeBadges(productSizes, sizes, fallback, {
      interactive: true,
      getDiscountPercent: (size) => getSizeDiscountPercent(product, size),
      onSelect: (size) => {
        currentSelectedSize = size;
        updateFittingRequest(size);
        productSizes.classList.remove("needs-size");
        sizeStatus.textContent = "Выбран размер " + size;
        setProductPriceForSize(product, size);
      }
    });
    const buttons = [...productSizes.querySelectorAll("[data-product-size]")];
    const matches = buttons.filter(button => editingCartId
      ? button.dataset.productSize === source.cartSize
      : activeSizes.has(normalizeCatalogSearchSize(button.dataset.productSize)));
    // Two selected sizes may both fit this item. Leave the purchase choice to the customer.
    if (buttons.length === 1) buttons[0].click();
    else if (matches.length === 1) matches[0].click();
  };

  const setActiveThumb = (button) => {
    if (!productThumbsContainer) {
      return;
    }

    productThumbsContainer.querySelectorAll("[data-product-thumb]").forEach((item) => {
      item.classList.toggle("is-active", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
  };

  const renderProductThumbs = (product) => {
    if (!productThumbsContainer || !productMainImage) {
      return;
    }

    productThumbsContainer.textContent = "";
    productThumbsContainer.hidden = product.images.length < 2;
    productThumbsContainer.scrollLeft = 0;

    product.images.forEach((image, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.productThumb = "";
      button.setAttribute("aria-label", "Фото " + (index + 1));
      button.setAttribute("aria-pressed", String(index === 0));
      button.dataset.src = image.src;
      button.dataset.alt = photoLabel(product, index);
      if (index === 0) {
        button.classList.add("is-active");
      }

      const img = document.createElement("img");
      setSmallPhoto(img, image.src, "");
      button.appendChild(img);

      button.addEventListener("click", () => {
        productMainImage.src = image.src;
        productMainImage.alt = button.dataset.alt;
        stopProductZoom();
        setActiveThumb(button);
      });

      productThumbsContainer.appendChild(button);
    });
  };

  const renderProduct = (product) => {
    if (!product) {
      return;
    }

    currentProduct = product;
    currentSelectedSize = "";
    const favorite = makeFavoriteButton(normalizeProductCode(product.productCode || product.sku), product.title);
    productModal.querySelector(".favorite-toggle")?.remove();
    productClose.before(favorite);

    if (productMainImage && product.images[0]) {
      productMainImage.src = product.images[0].src;
      productMainImage.alt = photoLabel(product);
      stopProductZoom();
    }

    const pageCode = normalizeProductCode(product.productCode || product.sku);
    shareProduct.hidden = !window.aquamusePages?.has(pageCode);
    shareProduct.textContent = navigator.clipboard?.writeText ? "Скопировать ссылку на товар" : "Открыть страницу товара";
    shareProduct.href = pageCode.toLowerCase() + ".html";
    setText(productSku, product.sku);
    setText(productTitle, product.title);
    setText(productBrand, product.brand);
    if (productNewBadge) productNewBadge.hidden = !product.isNewArrival;
    renderProductKit(product);
    renderProductPrice(productPrice, product);
    setText(productColor, product.color);
    setText(productFit, product.fit);
    setText(productNote, product.note);
    renderProductSizes(product);
    renderProductThumbs(product);
    productSections.forEach(section => { section.open = false; });
    productScroll.scrollTop = 0;
  };

  let pendingConfirmation = null;
  const confirmation = document.querySelector(".cart-confirm");
  const hideProductModal = () => {
    if (productModal.hidden) return;

    productModal.hidden = true;
    document.body.classList.remove("modal-open");
    productCloseWatcher?.destroy();
    productCloseWatcher = null;
    requestAnimationFrame(() => {
      if (!productModal.hidden) return;
      lastFocusedElement?.focus({ preventScroll: true });
      if (pendingConfirmation) {
        const item = pendingConfirmation;
        pendingConfirmation = null;
        confirmation.querySelector("[data-added-item]").textContent =
          [item.title, "Размер " + item.size, item.price].filter(Boolean).join(" · ");
        confirmation.showModal();
      }
    });
  };

  const closeProductModal = () => {
    if (productModal.hidden || productBackPending) return;

    requestedProductCode = "";
    if (window.history.state?.aquamuseProduct) {
      productBackPending = true;
      window.history.back();
    } else {
      hideProductModal();
    }
  };

  const showProductModal = (product, opener) => {
    const isNewView = productModal.hidden || currentProduct !== product;
    if (productModal.hidden) {
      lastFocusedElement = opener;
      if (typeof window.CloseWatcher === "function") {
        productCloseWatcher = new window.CloseWatcher();
        productCloseWatcher.addEventListener("close", closeProductModal);
      }
    }
    renderProduct(product);
    productModal.hidden = false;
    document.body.classList.add("modal-open");
    productClose?.focus();
    if (isNewView) {
      const productCode = normalizeProductCode(product.productCode || product.sku);
      if (productCode) window.aquamuseAnalytics?.goal("catalog_item_open", { product_code: productCode });
    }
  };

  const openProduct = (product, opener = document.activeElement) => {
    if (!product || productBackPending) return;

    requestedProductCode = "";
    const productCode = normalizeProductCode(product.productCode || product.sku);
    const state = { ...window.history.state, aquamuseProduct: productCode };
    if (window.history.state?.aquamuseProduct) {
      window.history.replaceState(state, "");
    } else {
      const productUrl = new URL(window.location.href);
      if (productUrl.searchParams.has("product")) {
        const catalogUrl = new URL(productUrl);
        catalogUrl.searchParams.delete("product");
        window.history.replaceState(window.history.state, "", catalogUrl);
      }
      window.history.pushState(state, "", productUrl);
    }
    showProductModal(product, opener);
  };

  const openProductModal = (event) => {
    const opener = event.currentTarget;
    openProduct(catalogProducts[opener.dataset.productOpen], opener);
  };

  const getProductOpener = (productCode) => {
    return [...productOpeners].find((item) => item.dataset.productCode === productCode && !item.hidden)
      || [...document.querySelectorAll("[data-cart-product-code]")].find((item) => item.dataset.cartProductCode === productCode);
  };

  const checkCurrentProduct = async (button, product) => {
    if (!currentSelectedSize) {
      productSizes.classList.add("needs-size");
      sizeStatus.textContent = "Выберите размер, чтобы продолжить.";
      productSizes.querySelector("button")?.focus({ preventScroll: true });
      productSizes.closest(".size-picker").scrollIntoView({ block: "center", behavior: "instant" });
      return false;
    }
    const productCode = normalizeProductCode(product.productCode || product.sku || "");
    button.disabled = true;
    try {
      return await canOrderProducts([productCode], product.isComingSoon)
        && currentProduct === product && !productModal.hidden;
    } finally {
      button.disabled = false;
    }
  };

  const addCurrentProductToCart = async () => {
    if (!currentProduct || !(await checkCurrentProduct(productCart, currentProduct))) return;

    const item = {
      id: crypto.randomUUID(),
      productCode: normalizeProductCode(currentProduct.productCode || currentProduct.sku || ""),
      ...cartSelection(currentProduct, currentSelectedSize)
    };
    const items = readCartItems();
    if (editingCartId) {
      const index = items.findIndex(entry => entry.id === editingCartId && entry.productCode === item.productCode);
      if (index === -1) return;
      items[index] = { ...item, id: editingCartId };
    } else {
      items.push(item);
    }
    writeCartItems(items);
    updateCartIndicators();
    if (!editingCartId) window.aquamuseAnalytics?.addToCart(item);
    document.dispatchEvent(new Event("aquamuse:cart-updated"));
    if (!editingCartId) pendingConfirmation = item;
    closeProductModal();
  };

  const openRequestedCatalogProduct = () => {
    if (catalogGrid?.hidden || !requestedProductCode) return;

    const product = findProductByCode(requestedProductCode);
    if (product) openProduct(product, getProductOpener(requestedProductCode));
  };

  productOpeners.forEach(bindCatalogProductOpener);

  productCart?.addEventListener("click", addCurrentProductToCart);
  productWhatsapp?.addEventListener("click", async () => {
    if (!currentProduct || !(await checkCurrentProduct(productWhatsapp, currentProduct))) return;
    window.aquamuseAnalytics?.goal("whatsapp_click", { placement: "product" });
    window.location.href = getProductWhatsappUrl(currentProduct, currentSelectedSize);
  });
  document.addEventListener("aquamuse:open-product", async (event) => {
    const { productCode, opener } = event.detail;
    const catalog = await catalogReady;
    if (!opener.isConnected || !productModal.hidden) return;
    if (!catalog?.[productCode]) {
      window.alert(catalog ? productUnavailableMessage : "Не удалось загрузить размеры. Обновите страницу.");
      return;
    }
    openProduct(findProductByCode(productCode), opener);
  });

  window.addEventListener("popstate", (event) => {
    productBackPending = false;
    requestedProductCode = normalizeProductCode(event.state?.aquamuseProduct);
    if (requestedProductCode) {
      openRequestedCatalogProduct();
    } else {
      hideProductModal();
    }
  });

  const catalogReady = loadCatalogSync();
  initCartPage(catalogReady, findProductByCode, cartSelection);

  productModal.addEventListener("click", (event) => {
    if (event.target.closest("[data-product-close]")) {
      closeProductModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !productModal.hidden) {
      event.preventDefault();
      closeProductModal();
    }
  });
}
