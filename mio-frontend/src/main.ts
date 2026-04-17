// Svuotiamo la pagina e mettiamo un titolo
document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div>
    <h1>I Miei Prodotti</h1>
    <ul id="lista-prodotti">Caricamento in corso...</ul>
  </div>
`;

// Creiamo un'interfaccia (il vero potere di TypeScript!) 
// per dire al codice che forma hanno i nostri dati
interface Product {
  id: number;
  name: string;
  price: number;
  category: string | null;
}

// Funzione per chiamare l'API di Symfony
async function fetchProducts() {
  try {
    // Xiao: Assicurati che l'URL e la porta siano quelli giusti di Symfony!
    const response = await fetch('http://127.0.0.1:8000/api/products');
    
    // Convertiamo la risposta in JSON
    const json = await response.json();
    
    // Se hai usato la paginazione, i prodotti sono dentro json.items (o json.data)
    const products: Product[] = json.items; 

    // Prendiamo la lista HTML
    const listaHtml = document.getElementById('lista-prodotti')!;
    listaHtml.innerHTML = ''; // Togliamo il "Caricamento in corso..."

    // Cicliamo i prodotti e li stampiamo
    products.forEach((product) => {
      const li = document.createElement('li');
      li.textContent = `${product.name} - €${product.price} (${product.category ?? 'Nessuna'})`;
      listaHtml.appendChild(li);
    });

  } catch (error) {
    console.error("Errore di connessione a Symfony:", error);
    document.getElementById('lista-prodotti')!.innerHTML = 'Errore nel caricamento dei dati.';
  }
}

// Eseguiamo la funzione
fetchProducts();