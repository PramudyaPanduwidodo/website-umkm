const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

console.log("Target DOM katalog:", {
  catalogStatus,
  produkGrid,
  produkRingkasan,
  produkUnggulan,
  jumlahTombolFilter: tombolFilter.length,
});

let products = [];
let activeCategory = "Semua";

function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

function statusStok(stok) {
  if (stok <= 0) return { label: "Habis", className: "empty" };
  if (stok <= 5) return { label: "Stok terbatas", className: "warning" };
  return { label: "Tersedia", className: "" };
}

function setStatus(state, message) {
  if (!catalogStatus) return;
  catalogStatus.className = "catalog-status mb-2";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

function createProductCard(product) {
  const col = document.createElement("article");
  col.className = "col-md-6 col-lg-4";

  const card = document.createElement("div");
  card.className = "card js-product-card h-100 shadow-sm";

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column gap-2";

  if (product.featured) {
    const featuredBadge = document.createElement("span");
    featuredBadge.className = "featured-badge align-self-start";
    featuredBadge.textContent = "Unggulan";
    body.append(featuredBadge);
  }

  const title = document.createElement("h3");
  title.className = "h5 card-title mb-0";
  title.textContent = product.name;

  const category = document.createElement("p");
  category.className = "category-note small text-muted mb-0";
  category.textContent = `Kategori: ${product.category}`;

  const desc = document.createElement("p");
  desc.className = "card-text mb-0";
  desc.textContent = product.description;

  const price = document.createElement("p");
  price.className = "price mb-1 mt-auto";
  price.textContent = formatRupiah(product.price);

  const stock = document.createElement("span");
  const status = statusStok(product.stock);
  stock.classList.add("stock-badge");
  if (status.className) {
    stock.classList.add(status.className);
  }
  stock.textContent = `${status.label} (${product.stock})`;

  body.append(title, category, desc, price, stock);
  card.append(body);
  col.append(card);
  return col;
}

function createEmptyState(category) {
  const col = document.createElement("div");
  col.className = "col-12";

  const empty = document.createElement("p");
  empty.className = "empty-state mb-0";
  empty.textContent =
    category === "Semua"
      ? "Belum ada produk pada data JSON."
      : `Belum ada produk pada kategori "${category}".`;

  col.append(empty);
  return col;
}

function createErrorState(message) {
  const col = document.createElement("div");
  col.className = "col-12";

  const errorBox = document.createElement("p");
  errorBox.className = "error-state mb-0";
  errorBox.textContent = `Terjadi kesalahan saat mengambil katalog: ${message}`;

  col.append(errorBox);
  return col;
}

function updateFeaturedSummary(items) {
  if (!produkUnggulan) return;
  const unggulanNames = items
    .filter((item) => item.featured)
    .map((item) => item.name);

  produkUnggulan.textContent =
    unggulanNames.length > 0
      ? `Produk unggulan: ${unggulanNames.join(", ")}.`
      : "Belum ada produk unggulan.";
}

function renderProducts(items) {
  if (!produkGrid) return;
  produkGrid.replaceChildren();

  if (items.length === 0) {
    produkGrid.append(createEmptyState(activeCategory));
    if (produkRingkasan) {
      produkRingkasan.textContent = "0 produk ditemukan.";
    }
    setStatus(
      "empty",
      activeCategory === "Semua"
        ? "Request berhasil, tetapi data produk kosong."
        : `Tidak ada produk untuk kategori "${activeCategory}".`
    );
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  if (produkRingkasan) {
    produkRingkasan.textContent = `Menampilkan ${items.length} produk (kategori: ${activeCategory}).`;
  }
}

function applyFilter(category) {
  activeCategory = category;
  const filtered =
    category === "Semua"
      ? products
      : products.filter((product) => product.category === category);

  renderProducts(filtered);
  if (filtered.length > 0) {
    setStatus(
      "success",
      `${filtered.length} produk berhasil ditampilkan untuk kategori ${category}.`
    );
  }
}

async function loadProducts() {
  if (!catalogStatus || !produkGrid) return;

  try {
    setStatus("loading", "Memuat data produk...");
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Format data JSON harus berupa array.");
    }

    products = data;
    updateFeaturedSummary(products);
    applyFilter(activeCategory);
    setStatus("success", `${products.length} produk berhasil dimuat.`);
  } catch (error) {
    produkGrid.replaceChildren(createErrorState(error.message));
    if (produkRingkasan) {
      produkRingkasan.textContent = "Data produk gagal dimuat.";
    }
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  }
}

tombolFilter.forEach((button) => {
  button.addEventListener("click", (event) => {
    tombolFilter.forEach((item) => item.classList.remove("is-active"));
    event.currentTarget.classList.add("is-active");
    applyFilter(event.currentTarget.dataset.filter ?? "Semua");
  });
});

loadProducts();