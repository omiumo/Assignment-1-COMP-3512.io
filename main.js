
document.addEventListener("DOMContentLoaded", function(){
  let allProducts=[];

//alert functions

function showProductId(id) {
    alert("Product ID: " + id);
  }

  function showProductDetails(id, title) {
    alert("Product ID: " + id + "\nTitle: " + title);
  }
  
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
      showProductDetails(e.target.dataset.id, e.target.dataset.title);
    }
  });
    
    // getting the datq
    
    const jsonURL = "./data-minifed.json";

    fetch(jsonURL)
      .then(response => {
        if (response.ok) {
          return response.json();
        } else {
          throw new Error("HTTP error: " + response.statusText);
        }
      })
      .then(data => {
        // Pass the products array from data-minifed.json
        displayProducts(data.products);
      })
      .catch(err => {
        console.error("Error loading products from JSON:", err);
      }) 
    });  


