const container = document.getElementById("container");
const searchInput = document.getElementById("searchInput");
const filterTabs = document.getElementById("filterTabs");
const darkToggle = document.getElementById("darkToggle");

let allProducts = [];
let activeCategory = "all";

// ===== Dark Mode =====
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark");
  darkToggle.textContent = "🌙";
}

darkToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  darkToggle.textContent = isDark ? "🌙" : "☀️";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// ===== Fetch =====
async function Getter() {
  try {
    const response = await fetch("https://fakestoreapi.com/products");
    allProducts = await response.json();

    buildTabs(allProducts);
    renderCards(allProducts);
  } catch (err) {
    console.error(err);
    container.innerHTML = `
      <div class="empty-state">
        <span style="font-size:2rem">⚠️</span>
        <p>Failed to load products. Try again later.</p>
      </div>`;
  }
}

// ===== Build Filter Tabs =====
function buildTabs(products) {
  const categories = ["all", ...new Set(products.map((p) => p.category))];

  filterTabs.innerHTML = categories
    .map(
      (cat) =>
        `<button class="tab ${cat === "all" ? "active" : ""}" data-cat="${cat}">${cat}</button>`,
    )
    .join("");

  filterTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn) return;

    document
      .querySelectorAll(".tab")
      .forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");

    activeCategory = btn.dataset.cat;
    applyFilters();
  });
}

// ===== Search =====
let searchTimeout;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(applyFilters, 250); // debounce
});

// ===== Apply Filters =====
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = allProducts.filter((p) => {
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    const matchSearch =
      !query ||
      p.title.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query);

    return matchCat && matchSearch;
  });

  renderCards(filtered);
}

// ===== Render Cards =====
function renderCards(products) {
  if (products.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span style="font-size:2rem">🔍</span>
        <p>No products found.</p>
      </div>`;
    return;
  }

  // بناء كل الكروت دفعة واحدة (مش innerHTML += في loop)
  const html = products
    .map(
      (e, i) => `
    <div class="card" style="animation-delay: ${i * 40}ms">
      <div class="card-img-container">
        <img src="${e.image}" alt="${e.title}" loading="lazy" />
        <span class="rate-badge">${e.rating.rate}★</span>
        <span class="count-badge">${e.rating.count}<br>Pcs</span>
      </div>
      <div class="card-body">
        <h2 title="${e.title}">${e.title}</h2>
        <p class="description">${e.description}</p>
        <span class="card-category">${e.category}</span>
        <span class="price">${e.price}</span>
      </div>
    </div>`,
    )
    .join("");

  container.innerHTML = html;
}

Getter();
