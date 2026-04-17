import './style.css';

// Xiao: 1. Aggiornata l'interfaccia con la quantità
interface Product {
  id: number;
  name: string;
  price: number;
  category: string | null;
  quantity: number; // NUOVO CAMPO
}

// Xiao: 2. Definiamo la pagina Home
const renderHome = () => {
  return `
    <div class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">Il Futuro del Market, <br><span class="highlight">A Casa Tua.</span></h1>
        <p class="hero-subtitle">Esplora la nostra selezione di dispositivi elettronici, periferiche e accessori. Prestazioni al top, design senza compromessi.</p>
        <div class="hero-buttons">
          <a href="#prodotti" class="btn-primary">Esplora il Catalogo</a>
          <a href="#admin" class="btn-secondary">Gestione Magazzino</a>
        </div>
      </div>
    </div>
  `;
};

// ==========================================
// Xiao: --- SEZIONE ADMIN (Dashboard) ---
// ==========================================

let editingProductId: number | null = null; 
let adminProducts: Product[] = []; // Xiao: Array globale per la ricerca admin

const renderAdmin = () => {
  return `
    <div class="container">
      <h1>Dashboard Magazzino</h1>
      <p>Gestisci il tuo catalogo: aggiungi, modifica o elimina prodotti.</p>
      
      <form id="admin-form" class="admin-form">
        <h2 id="form-title" style="margin-bottom: 1rem;">✨ Aggiungi Nuovo Prodotto</h2>
        
        <div class="form-group">
          <label for="p-name">Nome Prodotto</label>
          <input type="text" id="p-name" class="search-input" required>
        </div>
        
        <div class="form-group">
          <label for="p-price">Prezzo (€)</label>
          <input type="number" step="0.01" id="p-price" class="search-input" required>
        </div>

        <div class="form-group">
          <label for="p-quantity">Quantità in Magazzino</label>
          <input type="number" step="1" min="0" id="p-quantity" class="search-input" required>
        </div>
        
        <div class="form-group">
          <label for="p-category">Categoria</label>
          <input type="text" id="p-category" class="search-input" placeholder="es. Informatica, Audio..." required>
        </div>
        
        <button type="submit" id="submit-btn" class="btn-primary" style="margin-top: 1rem; border: none; cursor: pointer; width: 100%;">Salva nel Database</button>
        <button type="button" id="cancel-btn" class="btn-secondary" style="margin-top: 0.5rem; width: 100%; display: none;">Annulla Modifica</button>
      </form>
      <div id="admin-message"></div>

      <hr style="border-color: rgba(255,255,255,0.05); margin: 3rem 0;">
      
      <h2>Prodotti Attuali</h2>
      
      <div class="search-container" style="margin-bottom: 1.5rem;">
        <input type="text" id="admin-search-box" class="search-input" placeholder="Cerca per nome o categoria nel magazzino...">
      </div>

      <div id="admin-products-list">Caricamento magazzino...</div>
    </div>
  `;
};

// --- LOGICA ADMIN (Aggiungi/Modifica) ---
const setupAdminLogic = () => {
  const form = document.getElementById('admin-form') as HTMLFormElement;
  const cancelBtn = document.getElementById('cancel-btn')!;
  const formTitle = document.getElementById('form-title')!;
  const submitBtn = document.getElementById('submit-btn')!;
  const searchBox = document.getElementById('admin-search-box') as HTMLInputElement;

  if (!form) return;

  // Xiao: Listener ricerca admin
  if (searchBox) {
    searchBox.addEventListener('input', applyAdminFilter);
  }

  cancelBtn.addEventListener('click', () => {
    form.reset();
    editingProductId = null;
    formTitle.innerText = "✨ Aggiungi Nuovo Prodotto";
    submitBtn.innerText = "Salva nel Database";
    cancelBtn.style.display = "none";
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = (document.getElementById('p-name') as HTMLInputElement).value;
    const price = parseFloat((document.getElementById('p-price') as HTMLInputElement).value);
    const quantity = parseInt((document.getElementById('p-quantity') as HTMLInputElement).value); // Xiao: Recupero quantità
    const category = (document.getElementById('p-category') as HTMLInputElement).value;
    const messageDiv = document.getElementById('admin-message')!;

    messageDiv.innerHTML = `<p style="color: var(--text-muted);">Salvataggio in corso...</p>`;

    try {
      const url = editingProductId 
        ? `http://127.0.0.1:8000/api/products/${editingProductId}` 
        : 'http://127.0.0.1:8000/api/products';
      
      const method = editingProductId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, price, quantity, category }) // Xiao: Invio quantità al backend
      });

      if (response.ok) {
        messageDiv.innerHTML = `<p style="color: #10b981; font-weight: bold;">✅ Operazione completata!</p>`;
        cancelBtn.click(); 
        loadAdminTable();  
      } else {
        const errorData = await response.json();
        messageDiv.innerHTML = `<p style="color: #ef4444;">❌ Errore: ${errorData.message}</p>`;
      }
    } catch (error) {
      messageDiv.innerHTML = `<p style="color: #ef4444;">❌ Errore di connessione.</p>`;
    }
  });

  loadAdminTable();
};

// --- LOGICA TABELLA ADMIN E RICERCA ---
const loadAdminTable = async () => {
  const container = document.getElementById('admin-products-list')!;
  try {
    const response = await fetch('http://127.0.0.1:8000/api/products?limit=100');
    const json = await response.json();
    adminProducts = json.items; 

    // Disegniamo la tabella iniziale con tutti i prodotti
    renderAdminTable(adminProducts);
  } catch (error) {
    container.innerHTML = `<p style="color: red;">Errore nel caricamento del magazzino.</p>`;
  }
};

const applyAdminFilter = () => {
  const searchBox = document.getElementById('admin-search-box') as HTMLInputElement;
  const term = searchBox.value.toLowerCase();

  const filtered = adminProducts.filter(p => 
    p.name.toLowerCase().includes(term) || 
    (p.category && p.category.toLowerCase().includes(term))
  );

  renderAdminTable(filtered);
};

const renderAdminTable = (productsToDisplay: Product[]) => {
  const container = document.getElementById('admin-products-list')!;
  
  if (productsToDisplay.length === 0) {
    container.innerHTML = "<p style='color: var(--text-muted);'>Nessun prodotto trovato.</p>";
    return;
  }

  let html = `<table class="admin-table">
    <thead>
      <tr>
        <th>N°</th>
        <th>Nome</th>
        <th>Prezzo</th>
        <th>Quantità</th>
        <th>Categoria</th>
        <th>Azioni</th>
      </tr>
    </thead>
    <tbody>`;
  
  productsToDisplay.forEach((p, index) => {
    const numeroRiga = index + 1; 
    // Xiao: Aggiunto indicatore visivo se scorte basse
    const qtyStyle = p.quantity === 0 ? 'color: #ef4444; font-weight: bold;' : (p.quantity < 5 ? 'color: #f59e0b;' : '');

    html += `
      <tr>
        <td><strong>${numeroRiga}</strong></td>
        <td><strong>${p.name}</strong></td>
        <td>€ ${p.price.toFixed(2)}</td>
        <td style="${qtyStyle}">${p.quantity ?? 0} pz.</td>
        <td><span class="badge">${p.category ?? 'Nessuna'}</span></td>
        <td class="actions">
          <button class="btn-icon edit-btn" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}" data-quantity="${p.quantity ?? 0}" data-category="${p.category ?? ''}">✏️</button>
          <button class="btn-icon delete-btn" data-id="${p.id}">🗑️</button>
        </td>
      </tr>
    `;
  });
  html += `</tbody></table>`;
  container.innerHTML = html;

  attachAdminActionListeners();
};

const attachAdminActionListeners = () => {
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = (e.currentTarget as HTMLButtonElement).getAttribute('data-id');
      if (confirm(`Sei sicuro di voler eliminare il prodotto #${id}?`)) {
        await fetch(`http://127.0.0.1:8000/api/products/${id}`, { method: 'DELETE' });
        loadAdminTable(); 
      }
    });
  });

  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const button = e.currentTarget as HTMLButtonElement;
      
      editingProductId = parseInt(button.getAttribute('data-id')!);
      
      (document.getElementById('p-name') as HTMLInputElement).value = button.getAttribute('data-name')!;
      (document.getElementById('p-price') as HTMLInputElement).value = button.getAttribute('data-price')!;
      (document.getElementById('p-quantity') as HTMLInputElement).value = button.getAttribute('data-quantity')!; // Xiao: Popoliamo la quantità
      (document.getElementById('p-category') as HTMLInputElement).value = button.getAttribute('data-category')!;
      
      document.getElementById('form-title')!.innerText = `✏️ Modifica Prodotto #${editingProductId}`;
      document.getElementById('submit-btn')!.innerText = "Aggiorna Prodotto";
      document.getElementById('cancel-btn')!.style.display = "block";
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
};


// ==========================================
// Xiao: --- SEZIONE PRODOTTI (Vetrina) ---
// ==========================================

let allProducts: Product[] = [];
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
    gridDiv.innerHTML = `<p style="margin-top: 1rem; color: #64748b;">Nessun prodotto trovato con questi filtri.</p>`;
    return;
  }
  let html = `<div class="products-grid">`;
  productsToRender.forEach(p => {
    // Xiao: Mostriamo la quantità o "Esaurito" se a 0
    const qtyText = (p.quantity && p.quantity > 0) 
      ? `<span style="font-size: 0.85rem; color: #10b981;">Disponibili: ${p.quantity}</span>`
      : `<span style="font-size: 0.85rem; color: #ef4444; font-weight: bold;">Esaurito</span>`;

    html += `
      <div class="product-card">
        <span class="product-category">${p.category ?? 'Senza Categoria'}</span>
        <h2 class="product-name">${p.name}</h2>
        <div class="product-price">€ ${p.price.toFixed(2)}</div>
        <div style="margin-top: 0.5rem;">${qtyText}</div>
      </div>
    `;
  });
  html += `</div>`;
  gridDiv.innerHTML = html;
};

const renderProducts = async () => {
  const contentDiv = document.getElementById('content')!;
  contentDiv.innerHTML = `<h1>I Nostri Prodotti</h1><p>Caricamento in corso...</p>`;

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

    contentDiv.innerHTML = `
      <h1>I Nostri Prodotti</h1>
      ${bottoniHtml}
      <div class="search-container">
        <input type="text" id="search-box" class="search-input" placeholder="Cerca un prodotto...">
      </div>
      <div id="products-grid-container"></div>
    `;

    applyFilters();

    const searchBox = document.getElementById('search-box') as HTMLInputElement;
    searchBox.addEventListener('input', applyFilters);

    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', (event) => {
        const clickedBtn = event.target as HTMLButtonElement;
        currentCategory = clickedBtn.getAttribute('data-category')!;
        filterButtons.forEach(b => b.classList.remove('active'));
        clickedBtn.classList.add('active');
        applyFilters();
      });
    });

  } catch (error) {
    contentDiv.innerHTML = `<h1>Errore</h1><p>Impossibile caricare i prodotti.</p>`;
  }
};


// ==========================================
// Xiao: --- ROUTER E AVVIO ---
// ==========================================

const router = () => {
  const contentDiv = document.getElementById('content')!;
  const hash = window.location.hash || '#home';

  editingProductId = null;

  if (hash === '#home') {
    contentDiv.innerHTML = renderHome();
  } else if (hash === '#prodotti') {
    renderProducts();
  } else if (hash === '#admin') {
    contentDiv.innerHTML = renderAdmin();
    setupAdminLogic();
  } else {
    contentDiv.innerHTML = `<h1>404</h1><p>Pagina non trovata</p>`;
  }
};

window.addEventListener('hashchange', router);
window.addEventListener('load', router);