const API_URL = '/api/products';
const TOKEN_KEY = 'token';
let currentPage = 1;
const limit = 3;

const loginView = document.querySelector('#login-view');
const appView = document.querySelector('#app-view');
const userBar = document.querySelector('#user-bar');
const userName = document.querySelector('#user-name');
const logoutBtn = document.querySelector('#logout-btn');
const loginForm = document.querySelector('#login-form');
const loginInput = document.querySelector('#login-input');
const passwordInput = document.querySelector('#password-input');
const loginError = document.querySelector('#login-error');

const productsList = document.querySelector('#products');
const statusText = document.querySelector('#status');
const buttons = document.querySelectorAll('.pagination button')
const prevBtn = buttons[0];
const nextBtn = buttons[1];
const pageInfo = document.querySelector('.page-info');


function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function decodePayload(token) {
  const middle = token.split('.')[1];
  const base64 = middle.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(base64));
}

function showLogin() {
  loginView.hidden = false;
  appView.hidden = true;
  userBar.hidden = true;
}

function showApp(token) {
  userName.textContent = decodePayload(token).login;
  loginView.hidden = true;
  appView.hidden = false;
  userBar.hidden = false;
  currentPage = 1;
  loadProducts(currentPage);
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  showLogin();
}


function loadProducts(page) {
  fetch(`${API_URL}?page=${page}&limit=${limit}`, {
    headers: { Authorization: `Bearer ${getToken()}` }
  })
  .then(response => {
    if (response.status === 401) {
      logout();
      throw new Error('Unauthorized');
    }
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
    if (error.message !== 'Unauthorized') {
      console.log('ERROR:', error);
      statusText.textContent = 'Failed to load products';
    }
  });

}


loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  loginError.hidden = true;

  try {
    const response = await fetch('/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        login: loginInput.value,
        password: passwordInput.value
      })
    });

    if (!response.ok) {
      loginError.textContent = 'Wrong login or password';
      loginError.hidden = false;
      return;
    }

    const { token } = await response.json();
    localStorage.setItem(TOKEN_KEY, token);
    loginForm.reset();
    showApp(token);
  } catch (error) {
    loginError.textContent = 'Server is unavailable';
    loginError.hidden = false;
  }
});

logoutBtn.addEventListener('click', logout);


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


const savedToken = getToken();
if (savedToken) {
  try {
    showApp(savedToken);
  } catch (error) {
    logout();  
  }
} else {
  showLogin();
}