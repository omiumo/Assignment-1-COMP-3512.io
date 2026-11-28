
document.addEventListener("DOMContentLoaded", function(){
  let allProducts=[];

//alert functions

function showProductId(id) {
    alert("Product ID: " + id);
  }
let cart =JSON.parse(localStorage.getItem("cart")) || [];
function savecart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updatecart(){
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countSpan = document.getElementById("cartcount");
    if (countSpan) {
      countSpan.textContent = totalItems;
    } else {
      const headerLinks = document.querySelectorAll("header a");
      for (let link of headerLinks) {
        if (link.textContent.toLowerCase().includes("cart")) {
          link.textContent = `Cart (${totalItems})`;
        }
      }
    }
  
}
function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.style.cssText =
      "position:fixed;bottom:20px;right:20px;background:#222;color:#fff;padding:12px 18px;border-radius:6px;z-index:1000;";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.remove("invisible");
  clearTimeout(toast.hideTimer);
  toast.hideTimer = setTimeout(() => {
    toast.classList.add("invisible");
  }, 2500);
}

function addToCart(productId, qty = 1) {
  const product = allProducts.find(p => p.id === Number(productId));
  if (!product) return;

  const existingItem = cart.find(item => item.id === product.id);
  if (existingItem) {
    existingItem.quantity += qty;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      quantity: qty
    });
  }

  savecart();
  updatecart();
  showToast(`Added "${product.title}" to cart!`);
}

// set cart
updatecart();
showView("home");
  
const shippingRates = {
  standard: { CA: 10, US: 15, INT: 20 },
  express:  { CA: 25, US: 25, INT: 30 },
  priority: { CA: 35, US: 50, INT: 50 }
};

function renderCart() {
  const itemsContainer = document.getElementById("cart-items");
  const emptyMsg = document.getElementById("empty-cart-msg");
  const shipSelect = document.getElementById("shipping-method");
  const destSelect = document.getElementById("shipping-dest");
  const checkoutBtn = document.getElementById("checkout-btn");

  itemsContainer.replaceChildren();

  let merch = 0;

  if (cart.length === 0) {
    emptyMsg.classList.remove("invisible");
    shipSelect.disabled = true;
    destSelect.disabled = true;
    checkoutBtn.disabled = true;
  } else {
    emptyMsg.classList.add("invisible");
    shipSelect.disabled = false;
    destSelect.disabled = false;
    checkoutBtn.disabled = false;

    for (let item of cart) {
      const lineTotal = item.price * item.quantity;
      merch = merch + lineTotal;

      const row = document.createElement("div");
      row.className = "cart-row";

      const img = document.createElement("img");
      img.src = item.thumbnail;
      img.alt = item.title;

      const title = document.createElement("span");
      title.textContent = item.title;

      const price = document.createElement("span");
      price.textContent = "$" + item.price.toFixed(2);

      const qtyControls = document.createElement("div");
      qtyControls.className = "qty-controls";

      const decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "qty-dec";
      decBtn.dataset.id = item.id;
      decBtn.textContent = "-";

      const qty = document.createElement("span");
      qty.textContent = "Qty: " + item.quantity;

      const incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "qty-inc";
      incBtn.dataset.id = item.id;
      incBtn.textContent = "+";

      qtyControls.appendChild(decBtn);
      qtyControls.appendChild(qty);
      qtyControls.appendChild(incBtn);

      const subtotal = document.createElement("span");
      subtotal.textContent = "$" + lineTotal.toFixed(2);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "remove-btn";
      removeBtn.dataset.id = item.id;
      removeBtn.textContent = "Remove";

      row.appendChild(img);
      row.appendChild(title);
      row.appendChild(price);
      row.appendChild(qtyControls);
      row.appendChild(subtotal);
      row.appendChild(removeBtn);

      itemsContainer.appendChild(row);
    }
  }

  const method = shipSelect.value;
  const dest = destSelect.value;
  let shipping = 0;
  if (merch > 0 && merch <= 500) {
    shipping = shippingRates[method][dest];
  }

  let tax = 0;
  if (dest === "CA") {
    tax = merch * 0.05;
  }

  const total = merch + shipping + tax;

  document.getElementById("summary-merch").textContent = merch.toFixed(2);
  document.getElementById("summary-ship").textContent = shipping.toFixed(2);
  document.getElementById("summary-tax").textContent = tax.toFixed(2);
  document.getElementById("summary-total").textContent = total.toFixed(2);
}


  //adding html + loop 
  function renderSingleItem(productId) {
    const container = document.getElementById("single-item-details");
    container.replaceChildren();

    const product = allProducts.find(p => p.id === Number(productId));
    if (!product) return;

    const img = document.createElement("img");
    img.src = product.thumbnail;
    img.alt = product.title;

    const title = document.createElement("h2");
    title.textContent = product.title;

    const category = document.createElement("p");
    category.textContent = "Category: " + product.category;

    const price = document.createElement("p");
    price.textContent = "Price: $" + product.price.toFixed(2);

    const description = document.createElement("p");
    description.textContent = product.description;

    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.id = "single-qty";
    qtyInput.min = "1";
    qtyInput.value = "1";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.id = "single-add-btn";
    addBtn.dataset.id = product.id;
    addBtn.textContent = "Add to Cart";

    container.appendChild(img);
    container.appendChild(title);
    container.appendChild(category);
    container.appendChild(price);
    container.appendChild(description);
    container.appendChild(qtyInput);
    container.appendChild(addBtn);
  }

  function getFilteredAndSortedProducts() {
    const searchInput = document.getElementById("search-input") || document.getElementById("filter-input");
    const categorySelect = document.getElementById("category-filter") || document.getElementById("category-select");
    const sortSelect = document.getElementById("sort-select") || document.getElementById("sort-by");

    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const selectedCategory = categorySelect ? categorySelect.value : "all";
    const sortBy = sortSelect ? sortSelect.value : "default";

    let filtered = allProducts.filter(product => {
      const matchesSearch =
        !searchTerm ||
        product.title.toLowerCase().includes(searchTerm) ||
        (product.description && product.description.toLowerCase().includes(searchTerm));

      const matchesCategory =
        !selectedCategory ||
        selectedCategory === "all" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    if (sortBy === "price-asc" || sortBy === "price-low") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc" || sortBy === "price-high") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === "title-asc" || sortBy === "name-asc") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "title-desc" || sortBy === "name-desc") {
      filtered.sort((a, b) => b.title.localeCompare(a.title));
    }

    return filtered;
  }


  function displayProducts(products) {
    let container = document.getElementById("product-list");
    container.replaceChildren();

    for (let product of products) {
      const card = document.createElement("div");
      card.className = "card";

      const img = document.createElement("img");
      img.className = "product-thumb";
      img.dataset.id = product.id;
      img.src = product.thumbnail;
      img.alt = product.title;

      const bottom = document.createElement("div");
      bottom.className = "card-bottom";

      const info = document.createElement("div");
      info.className = "card-info";

      const title = document.createElement("div");
      title.className = "title";
      title.textContent = product.title;

      const price = document.createElement("div");
      price.className = "price";
      price.textContent = "$" + product.price.toFixed(2)

      const btn = document.createElement("button");
      btn.className = "add-btn";
      btn.dataset.id = product.id;
      btn.dataset.title = product.title;
      btn.type = "button";
      btn.textContent = "+";

      info.appendChild(title);
      info.appendChild(price);
      bottom.appendChild(info);
      bottom.appendChild(btn);
      card.appendChild(img);
      card.appendChild(bottom);

      container.appendChild(card);
    }
  }
  function renderFeaturedProducts(products) {
    const container = document.getElementById("featured-products");
    if (!container) return;

    const featured = [...products]
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
      .slice(0, 4);

    container.replaceChildren();

    for (let product of featured) {
      const card = document.createElement("div");
      card.className = "featured-card";
      card.dataset.id = product.id;

      const img = document.createElement("img");
      img.className = "featured-thumb";
      img.dataset.id = product.id;
      img.src = product.thumbnail;
      img.alt = product.title;

      const title = document.createElement("h3");
      title.className = "featured-title";
      title.dataset.id = product.id;
      title.textContent = product.title;

      const price = document.createElement("p");
      price.textContent = "$" + Number(product.price).toFixed(2);

      card.appendChild(img);
      card.appendChild(title);
      card.appendChild(price);
      container.appendChild(card);
    }
  }

  function populateCategories(products) {
    const categorySelect = document.getElementById("category-filter") || document.getElementById("category-select");
    if (!categorySelect) return;

    const categories = [...new Set(products.map(p => p.category).filter(Boolean))].sort();
    categorySelect.replaceChildren();

    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = "All Categories";
    categorySelect.appendChild(allOpt);

    for (let cat of categories) {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      categorySelect.appendChild(opt);
    }
  }

  function applyBrowseFilters() {
    displayProducts(getFilteredAndSortedProducts());
  }

  const browseSection = document.getElementById("browse");
  if (browseSection) {
    browseSection.addEventListener("input", function (e) {
      if (e.target.id === "search-input" || e.target.id === "filter-input") {
        applyBrowseFilters();
      }
    });

    browseSection.addEventListener("change", function (e) {
      if (
        e.target.id === "category-filter" ||
        e.target.id === "category-select" ||
        e.target.id === "sort-select" ||
        e.target.id === "sort-by"
      ) {
        applyBrowseFilters();
      }
    });

    browseSection.addEventListener("click", function (e) {
      if (e.target.id === "clear-filters-btn" || e.target.id === "reset-filters") {
        const searchInput = document.getElementById("search-input") || document.getElementById("filter-input");
        const categorySelect = document.getElementById("category-filter") || document.getElementById("category-select");
        const sortSelect = document.getElementById("sort-select") || document.getElementById("sort-by");

        if (searchInput) searchInput.value = "";
        if (categorySelect) categorySelect.value = "all";
        if (sortSelect) sortSelect.value = "default";
        applyBrowseFilters();
      }
    });
  }


  // handling events
  const productList = document.getElementById("product-list");
  productList.addEventListener("click", function (e) {
    if (e.target.classList.contains("product-thumb")) {
      renderSingleItem(e.target.dataset.id);
      showView("singleitem");
    } else if (e.target.classList.contains("add-btn")) {
      addToCart(e.target.dataset.id);
    }
  });
  const featuredProducts = document.getElementById("featured-products");
  if (featuredProducts) {
    featuredProducts.addEventListener("click", function (e) {
      const target = e.target.closest("[data-id]");
      if (!target) return;

      renderSingleItem(target.dataset.id);
      showView("singleitem");
    });
  }
    // view switching
  function showView(viewId) {
    const views = ["home", "browse", "singleitem", "cart"];
    for (let id of views) {
      const section = document.getElementById(id);
      if (section) {
        if (id === viewId) {
          section.classList.remove("invisible");
        } else {
          section.classList.add("invisible");
        }
      }
    }
    if (viewId === "cart") {
      renderCart();
    }
    
  }

  const nav = document.querySelector("header nav");
  if (nav) {
    nav.addEventListener("click", function (e) {
      const link = e.target.closest("a");
      if (!link) return;

      e.preventDefault();
      const target = link.dataset.view || link.getAttribute("href").replace("#", "");

      if (target === "about") {
        const aboutDialog = document.getElementById("about");
        if (aboutDialog) aboutDialog.showModal();
      } else {
        showView(target);
      }
    });
  }

  const closeAboutBtn = document.getElementById("close-about");
  if (closeAboutBtn) {
    closeAboutBtn.addEventListener("click", function () {
      document.getElementById("about").close();
    });
  }

  const cartSection = document.getElementById("cart");
  if (cartSection) {
    cartSection.addEventListener("click", function (e) {
      if (e.target.classList.contains("qty-inc")) {
        const id = Number(e.target.dataset.id);
        const item = cart.find(i => i.id === id);
        if (item) {
          item.quantity += 1;
          savecart();
          updatecart();
          renderCart();
        }
      } else if (e.target.classList.contains("qty-dec")) {
        const id = Number(e.target.dataset.id);
        const item = cart.find(i => i.id === id);
        if (item) {
          item.quantity -= 1;
          if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== id);
          }
          savecart();
          updatecart();
          renderCart();
        }
      } else if (e.target.classList.contains("remove-btn")) {
        const idToRemove = Number(e.target.dataset.id);
        cart = cart.filter(item => item.id !== idToRemove);
        savecart();
        updatecart();
        renderCart();
      } else if (e.target.id === "checkout-btn") {
        cart = [];
        savecart();
        updatecart();
        showToast("Order placed!");
        showView("home");
      }
    });
  }

    cartSection.addEventListener("change", function (e) {
      if (e.target.id === "shipping-method" || e.target.id === "shipping-dest") {
        renderCart();
      }
    });
    
    
  const singleItemSection = document.getElementById("singleitem");
    if (singleItemSection) {
      singleItemSection.addEventListener("click", function (e) {
        if (e.target.id === "back-to-browse") {
          showView("browse");
        } else if (e.target.id === "single-add-btn") {
          const qtyInput = document.getElementById("single-qty");
          const qty = Number(qtyInput.value) || 1;
          addToCart(e.target.dataset.id, qty);
        }
      });
    }

    // getting the datq
  const apiURL = "https://dummyjson.com/products?limit=100";
  const cachedProducts = localStorage.getItem("products");

  if (cachedProducts) {
    allProducts = JSON.parse(cachedProducts);
    populateCategories(allProducts);
    displayProducts(allProducts);
  } else {
    fetch(apiURL)
      .then(response => {
        if (response.ok) {
          return response.json();
        } else {
          throw new Error("HTTP error: " + response.statusText);
        }
      })
      .then(data => {
        allProducts = data.products;
        localStorage.setItem("products", JSON.stringify(allProducts));
        populateCategories(allProducts);
        displayProducts(allProducts);
      })
      .catch(err => {
        console.error("Error loading products:", err);
      });
  }
  if (cachedProducts) {
    allProducts = JSON.parse(cachedProducts);
    populateCategories(allProducts);
    displayProducts(allProducts);
    renderFeaturedProducts(allProducts);
  } else {
    fetch(apiURL)
      .then(response => {
        if (response.ok) {
          return response.json();
        } else {
          throw new Error("HTTP error: " + response.statusText);
        }
      })
      .then(data => {
        allProducts = data.products;
        localStorage.setItem("products", JSON.stringify(allProducts));
        populateCategories(allProducts);
        displayProducts(allProducts);
        renderFeaturedProducts(allProducts);
      })
      .catch(err => {
        console.error("Error loading products:", err);
      });
  }


    });  


