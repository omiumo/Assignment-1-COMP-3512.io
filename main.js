
document.addEventListener("DOMContentLoaded", function(){
  let allProducts=[];

//alert functions

function showProductId(id) {
    alert("Product ID: " + id);
  }
let cart =JSON.parse(localStorage.getItem("cart")) || [];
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

  localStorage.setItem("cart", JSON.stringify(cart));
  updatecart();
  showToast(`Added "${product.title}" to cart!`);
}

// set cart
updatecart();
  
  //adding html + loop 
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
      price.textContent = "$" + product.price;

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

  // handling events
  const productList = document.getElementById("product-list");
  productList.addEventListener("click", function (e) {
    if (e.target.classList.contains("product-thumb")) {
      showProductId(e.target.dataset.id);
    } else if (e.target.classList.contains("add-btn")) {
      addToCart(e.target.dataset.id);
    }
  });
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


    // getting the datq
  const apiURL = "https://dummyjson.com/products?limit=100";
  const cachedProducts = localStorage.getItem("products");

  if (cachedProducts) {
    allProducts = JSON.parse(cachedProducts);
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
        displayProducts(allProducts);
      })
      .catch(err => {
        console.error("Error loading products:", err);
      });
  }

    });  


