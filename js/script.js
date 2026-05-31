// Interacciones principales: menú móvil, animaciones al hacer scroll y botón volver arriba.
const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-menu a");
const backToTop = document.querySelector(".back-to-top");
const revealItems = document.querySelectorAll(".reveal");
const productButtons = document.querySelectorAll(".product-more");
const orderButtons = document.querySelectorAll(".order-button");
const orderModal = document.querySelector("#orderModal");
const orderForm = document.querySelector("#orderForm");
const orderFormPanel = document.querySelector(".order-form-panel");
const orderSummary = document.querySelector("#orderSummary");
const selectedProduct = document.querySelector("#selectedProduct");
const orderQuantity = document.querySelector("#orderQuantity");
const liveTotal = document.querySelector("#liveTotal");
const closeOrderButtons = document.querySelectorAll("[data-close-order]");

let selectedPrice = 0;

function updateHeader() {
  header.classList.toggle("scrolled", window.scrollY > 30);
  backToTop.classList.toggle("visible", window.scrollY > 500);
}

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const activeLink = document.querySelector(`.nav-menu a[href="#${entry.target.id}"]`);
      navLinks.forEach((link) => link.classList.remove("active"));
      if (activeLink) activeLink.classList.add("active");
    });
  },
  { rootMargin: "-42% 0px -52% 0px" }
);

document.querySelectorAll("main section[id]").forEach((section) => {
  sectionObserver.observe(section);
});

productButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    card.classList.toggle("expanded");
    button.textContent = card.classList.contains("expanded") ? "Producto destacado" : "Ver más";
  });
});

function formatCurrency(amount) {
  return `Q${Number(amount).toFixed(2)}`;
}

function updateOrderTotal() {
  const quantity = Number(orderQuantity.value) || 1;
  liveTotal.textContent = formatCurrency(selectedPrice * quantity);
}

function openOrderModal(product, price) {
  selectedPrice = Number(price);
  orderForm.reset();
  selectedProduct.value = product;
  orderQuantity.value = 1;
  orderFormPanel.hidden = false;
  orderSummary.hidden = true;
  updateOrderTotal();
  orderModal.classList.add("open");
  orderModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  setTimeout(() => document.querySelector("#customerName").focus(), 80);
}

function closeOrderModal() {
  orderModal.classList.remove("open");
  orderModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

orderButtons.forEach((button) => {
  button.addEventListener("click", () => {
    openOrderModal(button.dataset.product, button.dataset.price);
  });
});

closeOrderButtons.forEach((button) => {
  button.addEventListener("click", closeOrderModal);
});

orderQuantity.addEventListener("input", updateOrderTotal);

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(orderForm);
  const quantity = Number(formData.get("orderQuantity")) || 1;
  const total = selectedPrice * quantity;

  document.querySelector("#summaryName").textContent = formData.get("customerName");
  document.querySelector("#summaryProduct").textContent = formData.get("selectedProduct");
  document.querySelector("#summaryQuantity").textContent = quantity;
  document.querySelector("#summaryAddress").textContent = formData.get("customerAddress");
  document.querySelector("#summaryPayment").textContent = formData.get("paymentMethod");
  document.querySelector("#summaryTotal").textContent = formatCurrency(total);

  orderFormPanel.hidden = true;
  orderSummary.hidden = false;
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && orderModal.classList.contains("open")) {
    closeOrderModal();
  }
});

const branches = [
  {
    name: "Sucursal Salcajá, Quetzaltenango",
    address: "4a Calle 2-18, zona 1, Salcajá.",
    hours: "Lunes a sábado · 8:00 a 18:00",
    phone: "+502 7768 1201",
    coords: [14.8796, -91.4569],
  },
  {
    name: "Sucursal Quetzaltenango Centro",
    address: "12 Avenida 5-40, zona 1, Quetzaltenango.",
    hours: "Lunes a domingo · 9:00 a 19:00",
    phone: "+502 7765 4420",
    coords: [14.8347, -91.5181],
  },
  {
    name: "Sucursal Ciudad de Guatemala",
    address: "Diagonal 6, zona 10, Ciudad de Guatemala.",
    hours: "Lunes a sábado · 10:00 a 20:00",
    phone: "+502 2334 9088",
    coords: [14.5995, -90.5153],
  },
  {
    name: "Sucursal Antigua Guatemala",
    address: "5a Avenida Norte 24, Antigua Guatemala.",
    hours: "Lunes a domingo · 9:00 a 18:00",
    phone: "+502 7832 6510",
    coords: [14.5586, -90.7338],
  },
];

function initBranchMap() {
  const mapElement = document.querySelector("#map");
  if (!mapElement) return;

  if (typeof L === "undefined") {
    mapElement.innerHTML = "<div class='map-unavailable'>Mapa interactivo no disponible</div>";
    return;
  }

  const map = L.map("map", {
    center: [14.8796, -91.4569],
    zoom: 12,
    scrollWheelZoom: true,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  const storeIcon = L.divIcon({
    className: "custom-store-marker",
    html: `
      <div class="store-pin">
        <span>🏪</span>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 44],
    popupAnchor: [0, -44],
  });

  const markers = branches.map((branch) => {
    const marker = L.marker(branch.coords, { icon: storeIcon }).addTo(map);
    marker.bindPopup(`
      <div class="branch-popup">
        <strong>${branch.name}</strong>
        <span>${branch.address}</span>
        <span>${branch.hours}</span>
        <span>${branch.phone}</span>
      </div>
    `);
    return marker;
  });

  const bounds = L.latLngBounds(branches.map((branch) => branch.coords));
  map.fitBounds(bounds, { padding: [34, 34] });

  document.querySelectorAll(".map-focus-button").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.branch);
      const branch = branches[index];
      if (!branch) return;

      document.querySelectorAll(".branch-card").forEach((card) => card.classList.remove("active"));
      button.closest(".branch-card").classList.add("active");
      map.flyTo(branch.coords, 14, { duration: 0.8 });
      markers[index].openPopup();
    });
  });

  setTimeout(() => {
    map.invalidateSize(true);
  }, 500);
  window.addEventListener("resize", () => map.invalidateSize(true));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initBranchMap);
} else {
  initBranchMap();
}

function showImageFallback(image) {
  image.style.display = "none";
  const fallback = image.nextElementSibling;
  if (fallback) fallback.style.display = "grid";
}

document.querySelectorAll("img").forEach((image) => {
  image.addEventListener("error", () => {
    showImageFallback(image);
  });

  // Si el archivo no existe y el error ocurrió antes de cargar este script.
  if (image.complete && image.naturalWidth === 0) {
    image.style.display = "none";
    showImageFallback(image);
  }
});

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();
