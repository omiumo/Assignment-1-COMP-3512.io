
document.addEventListener("DOMContentLoaded", function(){
  let allProducts=[];

//alert functions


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
    // build specifications tab content
    function buildSpecsPanel(product) {
      const specsPanel = document.createElement("div");
      specsPanel.id = "specs-panel";
      specsPanel.className = "tab-panel";
  
      let dims = "N/A";
      if (product.dimensions) {
        dims = `${product.dimensions.width} x ${product.dimensions.height} x ${product.dimensions.depth} cm`;
      }
  
      const specLines = [
        "Weight: " + (product.weight ? product.weight + " kg" : "N/A"),
        "Dimensions: " + dims,
        "Warranty: " + (product.warrantyInformation || "N/A"),
        "Shipping: " + (product.shippingInformation || "N/A"),
        "Return Policy: " + (product.returnPolicy || "N/A")
      ];
  
      for (let line of specLines) {
        const p = document.createElement("p");
        p.textContent = line;
        specsPanel.appendChild(p);
      }
  
      return specsPanel;
    }
  
    // build reviews tab content
    function buildReviewsPanel(product) {
      const reviewsPanel = document.createElement("div");
      reviewsPanel.id = "reviews-panel";
      reviewsPanel.className = "tab-panel reviews-list invisible";
  
      if (product.reviews && product.reviews.length > 0) {
        for (let rev of product.reviews) {
          const revCard = document.createElement("div");
          revCard.className = "review-item";
  
          const revStars = "★".repeat(rev.rating) + "☆".repeat(5 - rev.rating);
          const formattedDate = new Date(rev.date).toLocaleDateString();
  
          const revHeader = document.createElement("p");
          revHeader.textContent = `${revStars} - ${rev.reviewerName} (${formattedDate})`;
  
          const revComment = document.createElement("p");
          revComment.textContent = rev.comment;
  
          revCard.appendChild(revHeader);
          revCard.appendChild(revComment);
          reviewsPanel.appendChild(revCard);
        }
      } else {
        const noRev = document.createElement("p");
        noRev.textContent = "No reviews yet.";
        reviewsPanel.appendChild(noRev);
      }
  
      return reviewsPanel;
    }
  
    // render single product view
    function renderSingleItem(productId) {
      const container = document.getElementById("single-item-details");
      container.replaceChildren();
  
      const product = allProducts.find(p => p.id === Number(productId));
      if (!product) return;
  
      const breadcrumb = document.createElement("p");
      breadcrumb.className = "breadcrumb";
      breadcrumb.textContent = `Home > ${product.category} > ${product.title}`;
      container.appendChild(breadcrumb);
  
      const layout = document.createElement("div");
      layout.className = "single-layout";
  
      const img = document.createElement("img");
      img.className = "single-img";
      if (product.images && product.images.length > 0) {
        img.src = product.images[0];
      } else {
        img.src = product.thumbnail;
      }
      img.alt = product.title;
  
      const infoCol = document.createElement("div");
      infoCol.className = "single-info";
  
      const title = document.createElement("h2");
      title.textContent = product.title;
  
      const price = document.createElement("p");
      price.className = "single-price";
      price.textContent = "$" + product.price.toFixed(2);
  
      const filledStars = Math.round(product.rating || 0);
      const stars = "★".repeat(filledStars) + "☆".repeat(5 - filledStars);
      const skuRating = document.createElement("p");
      skuRating.textContent = `SKU: ${product.sku || "N/A"} | Rating: ${stars} (${product.rating})`;
  
      const tagsDiv = document.createElement("div");
      tagsDiv.className = "tag-list";
      if (product.tags) {
        for (let tag of product.tags) {
          const pill = document.createElement("span");
          pill.className = "tag-pill";
          pill.textContent = tag;
          tagsDiv.appendChild(pill);
        }
      }
  
      const stock = document.createElement("p");
      stock.className = "stock-status";
      if (product.availabilityStatus) {
        stock.textContent = product.availabilityStatus;
      } else {
        stock.textContent = product.stock > 0 ? "In Stock" : "Out of Stock";
      }
  
      const description = document.createElement("p");
      description.textContent = product.description;
  
      const qtyLabel = document.createElement("label");
      qtyLabel.htmlFor = "single-qty";
      qtyLabel.textContent = "Quantity: ";
  
      const qtyInput = document.createElement("input");
      qtyInput.type = "number";
      qtyInput.id = "single-qty";
      qtyInput.min = "1";
      qtyInput.value = "1";
  
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.id = "single-add-btn";
      addBtn.dataset.id = product.id;
      addBtn.textContent = "+ Add to Cart";
  
      infoCol.appendChild(title);
      infoCol.appendChild(price);
      infoCol.appendChild(skuRating);
      infoCol.appendChild(tagsDiv);
      infoCol.appendChild(stock);
      infoCol.appendChild(description);
      infoCol.appendChild(qtyLabel);
      infoCol.appendChild(qtyInput);
      infoCol.appendChild(addBtn);
  
      layout.appendChild(img);
      layout.appendChild(infoCol);
      container.appendChild(layout);
  
      // tabs for specs and reviews
      const tabBar = document.createElement("div");
      tabBar.className = "tab-buttons";
  
      const specsTabBtn = document.createElement("button");
      specsTabBtn.type = "button";
      specsTabBtn.className = "tab-btn active";
      specsTabBtn.dataset.tab = "specs-panel";
      specsTabBtn.textContent = "Specifications";
  
      const reviewsTabBtn = document.createElement("button");
      reviewsTabBtn.type = "button";
      reviewsTabBtn.className = "tab-btn";
      reviewsTabBtn.dataset.tab = "reviews-panel";
      reviewsTabBtn.textContent = "Reviews";
  
      tabBar.appendChild(specsTabBtn);
      tabBar.appendChild(reviewsTabBtn);
      container.appendChild(tabBar);
  
      container.appendChild(buildSpecsPanel(product));
      container.appendChild(buildReviewsPanel(product));
    }
  

  function getFilteredAndSortedProducts() {
    const searchInput = document.getElementById("search-input")
    const sortSelect = document.getElementById("sort-select") 

    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const sortBy = sortSelect ? sortSelect.value : "default";

    let filtered = allProducts.filter(product => {
      const matchesSearch =
        !searchTerm ||
        product.title.toLowerCase().includes(searchTerm) ||
        (product.description && product.description.toLowerCase().includes(searchTerm));
      return matchesSearch;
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

    const checkedCategories = [];
    for (let cb of document.querySelectorAll('input[name="category-filter"]:checked')) {
      checkedCategories.push(cb.value);
    }
    if (checkedCategories.length > 0) {
      filtered = filtered.filter(p => checkedCategories.includes(p.category));
    }

    const checkedRatings = [];
    for (let cb of document.querySelectorAll('input[name="rating-filter"]:checked')) {
      checkedRatings.push(Number(cb.value));
    }
    if (checkedRatings.length > 0) {
      filtered = filtered.filter(p => checkedRatings.includes(Math.round(p.rating)));
    }

    const underCheck = document.getElementById("price-under-check");
    const underInput = document.getElementById("price-under");
    if (underCheck.checked && underInput.value !== "") {
      filtered = filtered.filter(p => p.price <= Number(underInput.value));
    }

    const overCheck = document.getElementById("price-over-check");
    const overInput = document.getElementById("price-over");
    if (overCheck.checked && overInput.value !== "") {
      filtered = filtered.filter(p => p.price >= Number(overInput.value));
    }

    if (sortBy === "category-asc") {
      filtered.sort((a, b) => a.category.localeCompare(b.category));
    }
    return filtered;
  }


  function displayProducts(products) {
    let container = document.getElementById("product-list");
    container.replaceChildren();

    const noMatches = document.getElementById("no-matches-msg");
    if (noMatches) {
      noMatches.classList.toggle("invisible", products.length > 0);
    }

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
      title.dataset.id = product.id;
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
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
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


  function populateCategoryCheckboxes(products) {
    const container = document.getElementById("category-checkboxes");
    if (!container) return;

    const categorySet = new Set();
    for (let product of products) {
      if (product.category) {
        categorySet.add(product.category);
      }
    }

    const categories = Array.from(categorySet).sort();
    container.replaceChildren();

    for (let cat of categories) {
      const label = document.createElement("label");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.name = "category-filter";
      checkbox.value = cat;

      const span = document.createElement("span");
      span.textContent = " " + cat;

      label.appendChild(checkbox);
      label.appendChild(span);
      container.appendChild(label);
    }
  }

  
  function applyBrowseFilters() {
    displayProducts(getFilteredAndSortedProducts());
  }

  const browseSection = document.getElementById("browse");
  if (browseSection) {
    browseSection.addEventListener("input", function (e) {
      if (
        e.target.id === "search-input" ||
        e.target.id === "price-under" ||
        e.target.id === "price-over"
      ) {
        applyBrowseFilters();
      }
    });

    browseSection.addEventListener("change", function (e) {
      if (e.target.type === "checkbox" || e.target.id === "sort-select") {
        applyBrowseFilters();
      }
    });

    browseSection.addEventListener("click", function (e) {
      if (e.target.id === "clear-filters-btn") {
        document.getElementById("search-input").value = "";
        document.getElementById("price-under").value = "";
        document.getElementById("price-over").value = "";
        for (let cb of document.querySelectorAll('#filter input[type="checkbox"]')) {
          cb.checked = false;
        }
        document.getElementById("sort-select").value = "title-asc";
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
    } else if (e.target.classList.contains("title")) {
      renderSingleItem(e.target.dataset.id);
      showView("singleitem");}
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
  const logo = document.getElementById("logo");
  if (logo) {
    logo.addEventListener("click", function (e) {
      e.preventDefault();
      showView("home");
    });
  }

  const shopNowBtn = document.getElementById("shop-now-btn");
  if (shopNowBtn) {
    shopNowBtn.addEventListener("click", function () {
      showView("browse");
    });
  }

  const closeAboutTopBtn = document.getElementById("close-about-top");
  if (closeAboutTopBtn) {
    closeAboutTopBtn.addEventListener("click", function () {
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
        }else if (e.target.classList.contains("tab-btn")) {
          const targetTab = e.target.dataset.tab;
          singleItemSection.querySelectorAll(".tab-btn").forEach(btn => {
            btn.classList.toggle("active", btn === e.target);
          });
          singleItemSection.querySelectorAll(".tab-panel").forEach(panel => {
            panel.classList.toggle("invisible", panel.id !== targetTab);
          });
      }
      });
    }

    // getting the datq
  const apiURL = "https://dummyjson.com/products?limit=100";
  const cachedProducts = localStorage.getItem("products");

 
  if (cachedProducts) {
    allProducts = JSON.parse(cachedProducts);
    populateCategoryCheckboxes(allProducts);
    applyBrowseFilters();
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
        populateCategoryCheckboxes(allProducts);
        applyBrowseFilters();
        renderFeaturedProducts(allProducts);
      })
      .catch(err => {
        console.error("Error loading products:", err);
      });
  }


    });  


