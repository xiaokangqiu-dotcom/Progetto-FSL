import './style.css';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string | null;
}

// Xiao: 1. Definiamo le "Pagine"
const renderHome = () => {
  return `
    <h1>Benvenuto su Xiao's Shop</h1>
    <p>Il miglior e-commerce per le tue necessità.</p>
    <a href="#prodotti" style="display: inline-block; margin-top: 1rem; padding: 10px 20px; background: #2563eb; color: white; text-decoration: none; border-radius: 5px;">Vedi Catalogo</a>
  `;
};

// Xiao: Creiamo variabili globali per "ricordarci" i prodotti scaricati dal server e la categoria attuale
let allProducts: Product[] = [];
let currentCategory: string = 'Tutte'; 

// Xiao: Funzione che applica contemporaneamente i filtri di ricerca testuale e di categoria
const applyFilters = () => {
  const searchBox = document.getElementById('search-box') as HTMLInputElement;
  const textTyped = searchBox ? searchBox.value.toLowerCase() : '';

  const filteredProducts = allProducts.filter((p) => {
    const nomeProdotto = p.name.toLowerCase();
    const categoriaProdotto = p.category ?? 'Senza Categoria';

    // Xiao: Controlliamo se il nome combacia con la ricerca
    const matchesSearch = nomeProdotto.includes(textTyped);
    
    // Xiao: Controlliamo se la categoria combacia (o se abbiamo scelto "Tutte")
    const matchesCategory = currentCategory === 'Tutte' || categoriaProdotto === currentCategory;

    // Xiao: Il prodotto viene mostrato solo se supera ENTRAMBI i test
    return matchesSearch && matchesCategory;
  });

  renderProductGrid(filteredProducts);
};

// Xiao: Funzione "aiutante" che disegna solo le schede nella pagina
const renderProductGrid = (productsToRender: Product[]) => {
  const gridDiv = document.getElementById('products-grid-container')!;
  
  if (productsToRender.length === 0) {
    // Xiao: Messaggio aggiornato per quando nessun filtro produce risultati
    gridDiv.innerHTML = `<p style="margin-top: 1rem; color: #64748b;">Nessun prodotto trovato con questi filtri.</p>`;
    return;
  }

  let html = `<div class="products-grid">`;
  productsToRender.forEach(p => {
    html += `
      <div class="product-card">
        <span class="product-category">${p.category ?? 'Senza Categoria'}</span>
        <h2 class="product-name">${p.name}</h2>
        <div class="product-price">€ ${p.price.toFixed(2)}</div>
      </div>
    `;
  });
  html += `</div>`;
  
  gridDiv.innerHTML = html;
};

// Xiao: La nuova funzione della pagina prodotti che include i bottoni delle categorie
const renderProducts = async () => {
  const contentDiv = document.getElementById('content')!;
  contentDiv.innerHTML = `<h1>I Nostri Prodotti</h1><p>Caricamento in corso...</p>`;

  try {
    // Xiao: Scarichiamo i prodotti dal backend
    const response = await fetch('http://127.0.0.1:8000/api/products?limit=50');
    const json = await response.json();
    
    // Xiao: Li salviamo nella nostra memoria
    allProducts = json.items;

    // Xiao: Estraiamo tutte le categorie dai prodotti, eliminiamo i doppioni grazie a "Set", e aggiungiamo "Tutte" all'inizio
    const categorieUniche = ['Tutte', ...new Set(allProducts.map(p => p.category ?? 'Senza Categoria'))];

    // Xiao: Creiamo l'HTML dei bottoni dinamicamente
    let bottoniHtml = `<div class="category-filters">`;
    categorieUniche.forEach(cat => {
      // Xiao: Se la categoria è quella attualmente scelta, le diamo la classe "active" per colorarla
      const activeClass = cat === currentCategory ? 'active' : '';
      bottoniHtml += `<button class="filter-btn ${activeClass}" data-category="${cat}">${cat}</button>`;
    });
    bottoniHtml += `</div>`;

    // Xiao: Prepariamo lo scheletro della pagina (con i bottoni e la barra di ricerca)
    contentDiv.innerHTML = `
      <h1>I Nostri Prodotti</h1>
      
      ${bottoniHtml}

      <div class="search-container">
        <input 
          type="text" 
          id="search-box" 
          class="search-input" 
          placeholder="Cerca un prodotto (es. Mouse, Cuffie...)"
        >
      </div>

      <div id="products-grid-container"></div>
    `;

    // Xiao: Disegniamo la griglia applicando subito i filtri di base
    applyFilters();

    // Xiao: Ascoltiamo la barra di ricerca
    const searchBox = document.getElementById('search-box') as HTMLInputElement;
    searchBox.addEventListener('input', applyFilters);

    // Xiao: Ascoltiamo i click sui bottoni delle categorie
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', (event) => {
        // Xiao: Capiamo quale bottone è stato cliccato
        const clickedBtn = event.target as HTMLButtonElement;
        currentCategory = clickedBtn.getAttribute('data-category')!;

        // Xiao: Togliamo il colore (classe active) a tutti i bottoni
        filterButtons.forEach(b => b.classList.remove('active'));
        
        // Xiao: Diamo il colore solo al bottone appena cliccato
        clickedBtn.classList.add('active');

        // Xiao: Riapplichiamo i filtri (che ora useranno la nuova currentCategory e il testo nella searchbox)
        applyFilters();
      });
    });

  } catch (error) {
    // Xiao: Gestione dell'errore se il server non risponde
    contentDiv.innerHTML = `<h1>Errore</h1><p>Impossibile caricare i prodotti dal server.</p>`;
  }
};

// Xiao: 2. Il "Router" (Il controllore del traffico)
const router = () => {
  const contentDiv = document.getElementById('content')!;
  // Xiao: Leggiamo l'hashtag dall'URL (es. "#prodotti"). Se è vuoto, andiamo in "#home"
  const hash = window.location.hash || '#home';

  if (hash === '#home') {
    contentDiv.innerHTML = renderHome();
  } else if (hash === '#prodotti') {
    // Xiao: Chiamiamo la funzione asincrona che fa la fetch
    renderProducts();
  } else {
    contentDiv.innerHTML = `<h1>404</h1><p>Pagina non trovata</p>`;
  }
};

// Xiao: 3. Facciamo partire il tutto
window.addEventListener('hashchange', router); // Xiao: Ascolta i cambi di URL
window.addEventListener('load', router);       // Xiao: Esegui quando la pagina si carica