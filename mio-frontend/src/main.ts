import './style.css';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string | null;
  quantity: number;
}

// Nuova interfaccia per il carrello
interface CartItem extends Product {
  cartQuantity: number;
}

// Stato Globale
let cart: CartItem[] = [];
let allProducts: Product[] = [];

// ==========================================
// --- LAYOUT E NAVBAR ---
// ==========================================

// Disegna l'involucro principale con la navbar visibile
const renderLayout = (contentHtml: string) => {
  const totalItems = cart.reduce((sum, item) => sum + item.cartQuantity, 0);
  return `
    <nav class="navbar">
      <div class="logo">XiaoMarket</div>
      <ul class="nav-links">
        <li><a href="#home">Home</a></li>
        <li><a href="#prodotti">Catalogo</a></li>
        <li><a href="#carrello">Carrello <span class="cart-badge">${totalItems}</span></a></li>
      </ul>
    </nav>
    <div id="page-content">${contentHtml}</div>
  `;
};

// Funzione rapida per aggiornare solo il badge senza ricaricare la pagina
const updateCartBadge = () => {
  const badge = document.querySelector('.cart-badge');
  if (badge) {
    const totalItems = cart.reduce((sum, item) => sum + item.cartQuantity, 0);
    badge.textContent = totalItems.toString();
  }
};

// ==========================================
// --- SEZIONE HOME ---
// ==========================================

const renderHome = () => {
  return `
    <div class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">Il Futuro del Market, <br><span class="highlight">A Casa Tua.</span></h1>
        <p class="hero-subtitle">Esplora la nostra selezione di dispositivi elettronici, periferiche e accessori. Prestazioni al top, design senza compromessi.</p>
        <div class="hero-buttons">
          <a href="#prodotti" class="btn-primary">Esplora il Catalogo</a>
          </div>
      </div>
    </div>
  `;
};

// ==========================================
// --- SEZIONE CARRELLO & CHECKOUT ---
// ==========================================

const addToCart = (product: Product) => {
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    if (existingItem.cartQuantity < product.quantity) {
      existingItem.cartQuantity++;
      alert(`Hai aggiunto un altro ${product.name} al carrello.`);
    } else {
      alert(`Impossibile aggiungere! Abbiamo solo ${product.quantity} pezzi di ${product.name} in magazzino.`);
    }
  } else {
    cart.push({ ...product, cartQuantity: 1 });
    alert(`${product.name} aggiunto al carrello!`);
  }
  updateCartBadge();
};

const removeFromCart = (id: number) => {
  cart = cart.filter(item => item.id !== id);
  router(); // Ricarica la pagina per aggiornare la tabella
};

const handleCheckout = async () => {
  if (cart.length === 0) return;
  
  const checkoutBtn = document.getElementById('checkout-btn') as HTMLButtonElement;
  checkoutBtn.innerText = "Elaborazione in corso...";
  checkoutBtn.disabled = true;

  try {
    // Per ogni oggetto nel carrello, scaliamo la quantità dal database!
    for (const item of cart) {
      const newQuantity = item.quantity - item.cartQuantity;
      
      await fetch(`http://127.0.0.1:8000/api/products/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQuantity })
      });
    }

    // Svuota carrello e mostra successo
    cart = [];
    alert("🎉 Acquisto completato con successo! Le quantità nel magazzino sono state aggiornate.");
    window.location.hash = '#prodotti'; // Riporta al catalogo
    
  } catch (error) {
    alert("❌ Errore durante il checkout. Riprova più tardi.");
    checkoutBtn.innerText = "Completa Acquisto";
    checkoutBtn.disabled = false;
  }
};

const renderCartPage = () => {
  if (cart.length === 0) {
    return `
      <div class="container" style="text-align: center;">
        <h1>Il tuo Carrello</h1>
        <p style="margin: 2rem 0;">Il tuo carrello è tristemente vuoto.</p>
        <a href="#prodotti" class="btn-primary">Torna agli Acquisti</a>
      </div>
    `;
  }

  let tableHtml = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>Prodotto</th>
          <th>Quantità</th>
          <th>Prezzo Unitario</th>
          <th>Subtotale</th>
          <th>Azioni</th>
        </tr>
      </thead>
      <tbody>
  `;

  let total = 0;
  cart.forEach(item => {
    const subtotal = item.price * item.cartQuantity;
    total += subtotal;
    tableHtml += `
      <tr>
        <td><strong>${item.name}</strong></td>
        <td>${item.cartQuantity}</td>
        <td>€ ${item.price.toFixed(2)}</td>
        <td><strong>€ ${subtotal.toFixed(2)}</strong></td>
        <td><button class="btn-icon delete-btn" data-id="${item.id}">🗑️</button></td>
      </tr>
    `;
  });
  tableHtml += `</tbody></table>`;

  return `
    <div class="container">
      <h1>Il tuo Carrello</h1>
      ${tableHtml}
      
      <div class="cart-summary">
        <p>Totale da pagare:</p>
        <div class="total-price">€ ${total.toFixed(2)}</div>
        <button id="checkout-btn" class="btn-primary" style="margin-top: 1rem;">Completa Acquisto</button>
      </div>
    </div>
  `;
};

const setupCartLogic = () => {
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt((e.currentTarget as HTMLButtonElement).getAttribute('data-id')!);
      removeFromCart(id);
    });
  });

  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', handleCheckout);
  }
};

// ==========================================
// --- SEZIONE PRODOTTI (Vetrina) ---
// ==========================================

let currentCategory: string = 'Tutte'; 

const applyFilters = () => {
  const searchBox = document.getElementById('search-box') as HTMLInputElement;
  const textTyped = searchBox ? searchBox.value.toLowerCase() : '';

  const filteredProducts = allProducts.filter((p) => {
    const nomeProdotto = p.name.toLowerCase();
    const categoriaProdotto = p.category ?? 'Senza Categoria';
    const matchesSearch = nomeProdotto.includes(textTyped);
    const matchesCategory = currentCategory === 'Tutte' || categoriaProdotto === currentCategory;
    return matchesSearch && matchesCategory;
  });

  renderProductGrid(filteredProducts);
};

const renderProductGrid = (productsToRender: Product[]) => {
  const gridDiv = document.getElementById('products-grid-container')!;
  if (productsToRender.length === 0) {
    gridDiv.innerHTML = `<p style="margin-top: 1rem; text-align:center;">Nessun prodotto trovato.</p>`;
    return;
  }

  let html = `<div class="products-grid">`;
  productsToRender.forEach(p => {
    const isAvailable = p.quantity && p.quantity > 0;
    const qtyText = isAvailable 
      ? `<span style="font-size: 0.85rem; color: #10b981;">Disponibili: ${p.quantity}</span>`
      : `<span style="font-size: 0.85rem; color: #ef4444; font-weight: bold;">Esaurito</span>`;
    
    // Bottone condizionale (Aggiungi al carrello VS Esaurito)
    const actionBtn = isAvailable 
      ? `<button class="btn-primary add-to-cart-btn" data-id="${p.id}" style="width: 100%; padding: 0.6rem; font-size: 0.9rem; margin-top: 1rem;">🛒 Aggiungi</button>`
      : `<button class="btn-secondary" disabled style="width: 100%; padding: 0.6rem; font-size: 0.9rem; margin-top: 1rem;">Esaurito</button>`;

    html += `
      <div class="product-card">
        <span class="product-category">${p.category ?? 'Senza Categoria'}</span>
        <h2 class="product-name">${p.name}</h2>
        <div class="product-price">€ ${p.price.toFixed(2)}</div>
        <div style="margin-top: 0.5rem;">${qtyText}</div>
        ${actionBtn}
      </div>
    `;
  });
  html += `</div>`;
  gridDiv.innerHTML = html;

  // Attiva i bottoni "Aggiungi al Carrello" appena disegnati
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt((e.target as HTMLButtonElement).getAttribute('data-id')!);
      const product = allProducts.find(p => p.id === id);
      if (product) addToCart(product);
    });
  });
};

const renderProducts = async () => {
  const containerHTML = `
    <div class="container" style="text-align: center;">
      <h1>I Nostri Prodotti</h1>
      <div id="catalog-content"><p>Caricamento in corso...</p></div>
    </div>
  `;
  document.getElementById('page-content')!.innerHTML = containerHTML;

  try {
    const response = await fetch('http://127.0.0.1:8000/api/products?limit=100');
    const json = await response.json();
    allProducts = json.items;
    
    const categorieUniche = ['Tutte', ...new Set(allProducts.map(p => p.category ?? 'Senza Categoria'))];

    let bottoniHtml = `<div class="category-filters">`;
    categorieUniche.forEach(cat => {
      const activeClass = cat === currentCategory ? 'active' : '';
      bottoniHtml += `<button class="filter-btn ${activeClass}" data-category="${cat}">${cat}</button>`;
    });
    bottoniHtml += `</div>`;

    document.getElementById('catalog-content')!.innerHTML = `
      ${bottoniHtml}
      <div class="search-container">
        <input type="text" id="search-box" class="search-input" placeholder="Cerca un prodotto...">
      </div>
      <div id="products-grid-container"></div>
    `;

    applyFilters();

    document.getElementById('search-box')?.addEventListener('input', applyFilters);

    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (event) => {
        const clickedBtn = event.target as HTMLButtonElement;
        currentCategory = clickedBtn.getAttribute('data-category')!;
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        clickedBtn.classList.add('active');
        applyFilters();
      });
    });

  } catch (error) {
    document.getElementById('catalog-content')!.innerHTML = `<p style="color: red;">Impossibile caricare i prodotti.</p>`;
  }
};


// ==========================================
// --- SEZIONE ADMIN (Dashboard) ---
// ==========================================
// Nota: questa sezione è raggiungibile SOLO digitando #admin nell'URL

let editingProductId: number | null = null; 
let adminProducts: Product[] = [];

const renderAdmin = () => {
  return `
    <div class="container" style="text-align: center;">
      <h1>Dashboard Magazzino</h1>
      <p>Gestisci il tuo catalogo: aggiungi, modifica o elimina prodotti.</p>
      
      <form id="admin-form" class="admin-form">
        <h2 id="form-title" style="margin-bottom: 1rem;">✨ Aggiungi Nuovo Prodotto</h2>
        <div class="form-group">
          <label>Nome Prodotto</label>
          <input type="text" id="p-name" class="search-input" required>
        </div>
        <div class="form-group">
          <label>Prezzo (€)</label>
          <input type="number" step="0.01" id="p-price" class="search-input" required>
        </div>
        <div class="form-group">
          <label>Quantità in Magazzino</label>
          <input type="number" step="1" min="0" id="p-quantity" class="search-input" required>
        </div>
        <div class="form-group">
          <label>Categoria</label>
          <input type="text" id="p-category" class="search-input" required>
        </div>
        <button type="submit" id="submit-btn" class="btn-primary" style="width: 100%;">Salva</button>
        <button type="button" id="cancel-btn" class="btn-secondary" style="width: 100%; margin-top: 0.5rem; display: none;">Annulla</button>
      </form>
      <div id="admin-message"></div>

      <hr style="border-color: rgba(255,255,255,0.05); margin: 3rem 0;">
      <h2>Prodotti Attuali</h2>
      <div class="search-container">
        <input type="text" id="admin-search-box" class="search-input" placeholder="Cerca nel magazzino...">
      </div>
      <div id="admin-products-list">Caricamento magazzino...</div>
    </div>
  `;
};

const setupAdminLogic = () => {
  const form = document.getElementById('admin-form') as HTMLFormElement;
  const cancelBtn = document.getElementById('cancel-btn')!;
  
  document.getElementById('admin-search-box')?.addEventListener('input', () => {
    const term = (document.getElementById('admin-search-box') as HTMLInputElement).value.toLowerCase();
    const filtered = adminProducts.filter(p => p.name.toLowerCase().includes(term) || (p.category && p.category.toLowerCase().includes(term)));
    renderAdminTable(filtered);
  });

  cancelBtn.addEventListener('click', () => {
    form.reset();
    editingProductId = null;
    document.getElementById('form-title')!.innerText = "✨ Aggiungi Nuovo Prodotto";
    cancelBtn.style.display = "none";
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (document.getElementById('p-name') as HTMLInputElement).value;
    const price = parseFloat((document.getElementById('p-price') as HTMLInputElement).value);
    const quantity = parseInt((document.getElementById('p-quantity') as HTMLInputElement).value);
    const category = (document.getElementById('p-category') as HTMLInputElement).value;
    const msg = document.getElementById('admin-message')!;

    msg.innerHTML = `<p style="color: var(--text-muted);">Salvataggio in corso...</p>`;
    try {
      const url = editingProductId ? `http://127.0.0.1:8000/api/products/${editingProductId}` : 'http://127.0.0.1:8000/api/products';
      const method = editingProductId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, price, quantity, category })
      });

      if (res.ok) {
        msg.innerHTML = `<p style="color: #10b981;">✅ Fatto!</p>`;
        cancelBtn.click();
        loadAdminTable();
      } else {
        const err = await res.json();
        msg.innerHTML = `<p style="color: #ef4444;">❌ Errore: ${err.message}</p>`;
      }
    } catch (err) {
      msg.innerHTML = `<p style="color: #ef4444;">❌ Errore di connessione.</p>`;
    }
  });
  loadAdminTable();
};

const loadAdminTable = async () => {
  try {
    const res = await fetch('http://127.0.0.1:8000/api/products?limit=100');
    const json = await res.json();
    adminProducts = json.items;
    renderAdminTable(adminProducts);
  } catch (err) {
    document.getElementById('admin-products-list')!.innerHTML = `<p style="color: red;">Errore caricamento.</p>`;
  }
};

const renderAdminTable = (productsToDisplay: Product[]) => {
  const container = document.getElementById('admin-products-list')!;
  if (productsToDisplay.length === 0) {
    container.innerHTML = "<p>Nessun prodotto trovato.</p>";
    return;
  }

  let html = `<table class="admin-table">
    <thead><tr><th>N°</th><th>Nome</th><th>Prezzo</th><th>Qtà</th><th>Cat</th><th>Azioni</th></tr></thead><tbody>`;
  
  productsToDisplay.forEach((p, i) => {
    const qtyStyle = p.quantity === 0 ? 'color: #ef4444; font-weight: bold;' : '';
    html += `<tr>
      <td>${i + 1}</td>
      <td><strong>${p.name}</strong></td>
      <td>€ ${p.price.toFixed(2)}</td>
      <td style="${qtyStyle}">${p.quantity} pz.</td>
      <td><span class="badge">${p.category ?? 'Nessuna'}</span></td>
      <td class="actions">
        <button class="btn-icon edit-btn" data-id="${p.id}">✏️</button>
        <button class="btn-icon delete-btn" data-id="${p.id}">🗑️</button>
      </td>
    </tr>`;
  });
  html += `</tbody></table>`;
  container.innerHTML = html;

  // Bottoni Tabella
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = (e.currentTarget as HTMLButtonElement).getAttribute('data-id');
      if (confirm(`Eliminare il prodotto #${id}?`)) {
        await fetch(`http://127.0.0.1:8000/api/products/${id}`, { method: 'DELETE' });
        loadAdminTable();
      }
    });
  });

  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt((e.currentTarget as HTMLButtonElement).getAttribute('data-id')!);
      const p = adminProducts.find(prod => prod.id === id);
      if (!p) return;
      
      editingProductId = p.id;
      (document.getElementById('p-name') as HTMLInputElement).value = p.name;
      (document.getElementById('p-price') as HTMLInputElement).value = p.price.toString();
      (document.getElementById('p-quantity') as HTMLInputElement).value = p.quantity.toString();
      (document.getElementById('p-category') as HTMLInputElement).value = p.category ?? '';
      
      document.getElementById('form-title')!.innerText = `✏️ Modifica Prodotto #${p.id}`;
      document.getElementById('cancel-btn')!.style.display = "block";
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
};

// ==========================================
// --- ROUTER PRINCIPALE ---
// ==========================================

const router = () => {
  const appDiv = document.getElementById('app')!;
  const hash = window.location.hash || '#home';
  editingProductId = null;

  let pageContentHtml = "";

  if (hash === '#home') {
    pageContentHtml = renderHome();
    appDiv.innerHTML = renderLayout(pageContentHtml);
  } 
  else if (hash === '#prodotti') {
    appDiv.innerHTML = renderLayout(""); 
    renderProducts(); // Questa funzione inietta il suo HTML e fa le chiamate API
  }
  else if (hash === '#carrello') {
    pageContentHtml = renderCartPage();
    appDiv.innerHTML = renderLayout(pageContentHtml);
    setupCartLogic();
  }
  else if (hash === '#admin') {
    // La pagina Admin ha la navbar per comodità (così puoi tornare alla Home)
    pageContentHtml = renderAdmin();
    appDiv.innerHTML = renderLayout(pageContentHtml);
    setupAdminLogic();
  } 
  else {
    pageContentHtml = `<div class="container" style="text-align: center;"><h1>404</h1><p>Pagina non trovata</p></div>`;
    appDiv.innerHTML = renderLayout(pageContentHtml);
  }
};

window.addEventListener('hashchange', router);
window.addEventListener('load', router);