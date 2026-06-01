const products = window.STORE_PRODUCTS || [];
const formatter = new Intl.NumberFormat("uk-UA");

// После деплоя Python-сервера на Render вставьте сюда его ссылку.
// Пример: const API_URL = "https://ukc-orders.onrender.com";
const API_URL = "https://botukc.onrender.com";

const params = new URLSearchParams(window.location.search);
const requestedSlug = params.get("product");
const product = products.find((item) => item.slug === requestedSlug) || products[0];

const elements = {
  heroTitle: document.getElementById("heroTitle"),
  heroLead: document.getElementById("heroLead"),
  heroPrice: document.getElementById("heroPrice"),
  heroOldPrice: document.getElementById("heroOldPrice"),
  heroImage: document.getElementById("heroImage"),
  heroMini: document.getElementById("heroMini"),
  heroHighlights: document.getElementById("heroHighlights"),
  catalogGrid: document.getElementById("catalogGrid"),
  mainImage: document.getElementById("mainImage"),
  thumbRow: document.getElementById("thumbRow"),
  productTag: document.getElementById("productTag"),
  productName: document.getElementById("productName"),
  productSubtitle: document.getElementById("productSubtitle"),
  productPrice: document.getElementById("productPrice"),
  productOldPrice: document.getElementById("productOldPrice"),
  benefits: document.getElementById("benefits"),
  featureList: document.getElementById("featureList"),
  specList: document.getElementById("specList"),
  storyImage: document.getElementById("storyImage"),
  storyTitle: document.getElementById("storyTitle"),
  storyText: document.getElementById("storyText"),
  orderForm: document.getElementById("orderForm"),
  formMessage: document.getElementById("formMessage"),
  productSlug: document.getElementById("productSlug")
};

function formatPrice(value) {
  return `${formatter.format(value)} грн`;
}

function setText(element, value) {
  if (element) {
    element.textContent = value;
  }
}

function renderHighlights(items) {
  elements.heroHighlights.innerHTML = "";
  items.forEach((item) => {
    const chip = document.createElement("div");
    chip.className = "chip";
    chip.textContent = item;
    elements.heroHighlights.appendChild(chip);
  });
}

function renderCatalog() {
  elements.catalogGrid.innerHTML = "";

  products.forEach((item) => {
    const card = document.createElement("article");
    card.className = "catalog-card";
    if (item.slug === product.slug) {
      card.classList.add("active");
    }

    const link = `?product=${encodeURIComponent(item.slug)}`;

    card.innerHTML = `
      <img src="${item.images[0]}" alt="${item.name}">
      <div>
        <p class="product-tag">${item.category}</p>
        <h3>${item.name}</h3>
      </div>
      <p>${item.shortDescription}</p>
      <div class="catalog-meta">
        <strong>${formatPrice(item.price)}</strong>
        <a class="button button-secondary" href="${link}">Відкрити</a>
      </div>
    `;

    elements.catalogGrid.appendChild(card);
  });
}

function renderGallery(images, productName) {
  elements.mainImage.src = images[0];
  elements.mainImage.alt = productName;
  elements.thumbRow.innerHTML = "";

  images.forEach((src, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `thumb-button ${index === 0 ? "active" : ""}`;
    button.innerHTML = `<img src="${src}" alt="${productName} ${index + 1}">`;
    button.addEventListener("click", () => {
      elements.mainImage.src = src;
      Array.from(elements.thumbRow.children).forEach((thumb) => thumb.classList.remove("active"));
      button.classList.add("active");
    });
    elements.thumbRow.appendChild(button);
  });
}

function renderBenefits(items) {
  elements.benefits.innerHTML = "";
  items.forEach((item) => {
    const wrap = document.createElement("div");
    wrap.className = "benefit-item";
    wrap.innerHTML = `<strong>${item.title}</strong><span>${item.text}</span>`;
    elements.benefits.appendChild(wrap);
  });
}

function renderFeatures(items) {
  elements.featureList.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    elements.featureList.appendChild(li);
  });
}

function renderSpecs(items) {
  elements.specList.innerHTML = "";
  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "spec-item";
    row.innerHTML = `<span>${item.label}</span><strong>${item.value}</strong>`;
    elements.specList.appendChild(row);
  });
}

function hydratePage(selectedProduct) {
  document.title = `${selectedProduct.name} | UKC Store`;

  setText(elements.heroTitle, selectedProduct.heroTitle);
  setText(elements.heroLead, selectedProduct.heroLead);
  setText(elements.heroPrice, formatPrice(selectedProduct.price));
  setText(elements.heroOldPrice, formatPrice(selectedProduct.oldPrice));
  setText(elements.heroMini, selectedProduct.heroMini);
  elements.heroImage.src = selectedProduct.heroImage || selectedProduct.images[0];
  elements.heroImage.alt = selectedProduct.name;
  setText(elements.productTag, selectedProduct.category);
  setText(elements.productName, selectedProduct.name);
  setText(elements.productSubtitle, selectedProduct.subtitle);
  setText(elements.productPrice, formatPrice(selectedProduct.price));
  setText(elements.productOldPrice, formatPrice(selectedProduct.oldPrice));
  setText(elements.storyTitle, selectedProduct.storyTitle);
  setText(elements.storyText, selectedProduct.storyText);
  elements.storyImage.src = selectedProduct.storyImage || selectedProduct.images[1] || selectedProduct.images[0];
  elements.storyImage.alt = selectedProduct.name;
  elements.productSlug.value = selectedProduct.slug;

  renderHighlights(selectedProduct.highlights);
  renderCatalog();
  renderGallery(selectedProduct.images, selectedProduct.name);
  renderBenefits(selectedProduct.benefits);
  renderFeatures(selectedProduct.features);
  renderSpecs(selectedProduct.specs);
}

async function submitOrder(event) {
  event.preventDefault();

  const submitButton = elements.orderForm.querySelector("button[type='submit']");
  const payload = {
    productSlug: elements.productSlug.value,
    productName: product.name,
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    settlement: document.getElementById("settlement").value.trim(),
    region: document.getElementById("region").value.trim(),
    novaPoshtaAddress: document.getElementById("novaPoshtaAddress").value.trim(),
    branchNumber: document.getElementById("branchNumber").value.trim()
  };

  elements.formMessage.textContent = "";
  elements.formMessage.className = "form-message";

  if (
    !payload.firstName ||
    !payload.lastName ||
    !payload.phone ||
    !payload.settlement ||
    !payload.region ||
    !payload.novaPoshtaAddress ||
    !payload.branchNumber
  ) {
    elements.formMessage.textContent = "Заповніть, будь ласка, всі поля.";
    elements.formMessage.classList.add("error");
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Відправляємо...";

  try {
    const apiBase = API_URL.trim().replace(/\/$/, "");
    const orderUrl = apiBase ? `${apiBase}/api/order` : "/api/order";

    const response = await fetch(orderUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      throw new Error(data.message || "Не вдалося відправити замовлення.");
    }

    elements.orderForm.reset();
    elements.productSlug.value = product.slug;
    elements.formMessage.textContent = "Дякуємо. Ваше замовлення успішно відправлено.";
    elements.formMessage.classList.add("success");
  } catch (error) {
    elements.formMessage.textContent = error.message || "Сталася помилка під час відправки.";
    elements.formMessage.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Відправити замовлення";
  }
}

hydratePage(product);
elements.orderForm.addEventListener("submit", submitOrder);
