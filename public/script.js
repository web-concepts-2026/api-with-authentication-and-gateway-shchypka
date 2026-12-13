// Base URL: https://http-api-1.zavhorodnii.org
// Docs:     https://http-api-1.zavhorodnii.org/doc
const API_URL='https://http-api-1.zavhorodnii.org/api/products';
let currentPage = 1;
const limit = 3;

const productsList = document.querySelector('#products');
const statusText = document.querySelector('#status');
const buttons = document.querySelectorAll('.pagination button')
const prevBtn = buttons[0];
const nextBtn = buttons[1];
const pageInfo = document.querySelector('.page-info');


function loadProducts(page) {
  fetch(`${API_URL}?page=${page}&limit=${limit}`)  
  .then(response => {
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    return response.json();
  })  


    .then(result => {
    const products = result.data;
    const pagination = result.pagination;

    productsList.innerHTML = '';
    products.forEach(product => {
      const price = product.sale_price || product.price;
      productsList.innerHTML += `
      <li class="product">
        <div class="product-thumb"></div>
        <div class="product-info">
         <div class="product-top">
          <h2 class="product-title">${product.name}</h2>
         </div>
         <p class="product-desc">${product.description}</p>
         <dl class="product-specs">
          <div><dt>SKU</dt><dd>${product.sku}</dd></div>
          <div><dt>Rating</dt><dd>${product.rating_average} / 5 (${product.rating_count})</dd></div>
          <div><dt>Weight</dt><dd>${product.weight} kg</dd></div>
         </dl>
        </div>
        <div class="product-side">
          <p class="price">$${price}</p>
          <p class="stock in-stock">In stock · ${product.stock_quantity} pcs</p>
          <button type="button" class="btn btn-primary">Add to wishlist</button>
        </div>
      </li>
      `;
    });

    statusText.textContent = `Showing ${products.length} of ${pagination.total} products`;
    prevBtn.disabled = !pagination.hasPrev;
    nextBtn.disabled = !pagination.hasNext;
    pageInfo.textContent = `${pagination.page} / ${pagination.totalPages}`;
  })
    .catch(error => {
    console.log('ERROR:', error);
  });

}



prevBtn.addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage--;
    loadProducts(currentPage);
  }
});

nextBtn.addEventListener('click', () => {
  currentPage++;
  loadProducts(currentPage);
});


loadProducts(currentPage);