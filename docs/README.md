# 📖 DOCUMENTAZIONE COMPLETA - PROGETTO FSL (Xiao Shop)

## 📋 Indice
1. [Panoramica Generale](#panoramica-generale)
2. [Architettura e Stack Tecnologico](#architettura)
3. [Backend Symfony](#backend-symfony)
4. [Frontend TypeScript](#frontend-typescript)
5. [Funzionalità Chiave](#funzionalità-chiave)
6. [Comandi di Importazione Dati](#comandi-importazione)
7. [API Endpoints](#api-endpoints)
8. [Guida per Sviluppatori](#guida-sviluppatori)

---

## 🎯 Panoramica Generale {#panoramica-generale}

**Progetto FSL** è un'applicazione di e-commerce moderna e completa che combina:

- **Backend robusto** basato su Symfony 7 con Doctrine ORM
- **Frontend interattivo** costruito con TypeScript e Vite
- **Sistema di carrello** con gestione dell'inventario in tempo reale
- **Dashboard Admin** per la gestione prodotti e magazzino
- **Importazione dati automatica** da file CSV

La piattaforma offre un'esperienza di shopping completa: navigazione prodotti, ricerca per categoria, gestione carrello, e checkout con aggiornamento automatico delle quantità disponibili.

---

## 🏗️ Architettura e Stack Tecnologico {#architettura}

### Backend
```
Framework: Symfony 7
ORM: Doctrine
Database: Database relazionale (configurato in doctrine.yaml)
Server: PHP 8.0+
Librerie CORS: Nelmio CORS Bundle
```

### Frontend
```
Linguaggio: TypeScript 6.0.2
Build Tool: Vite 8.0.4
CSS: Vanilla CSS + Google Fonts (Poppins)
Architettura: Single Page Application (SPA) con routing hash
```

### Struttura Directory
```
mio-backend/
├── src/
│   ├── Entity/          # Modelli dati (Product, Category)
│   ├── Controller/      # API REST endpoints
│   ├── Repository/      # Query database
│   ├── Command/         # Comandi CLI
│   └── Kernel.php       # Kernel Symfony
├── config/              # Configurazioni
├── data/                # CSV per importazione
├── migrations/          # Migrazioni database
└── public/index.php     # Entry point

mio-frontend/
├── src/
│   ├── main.ts          # Logica applicazione principale
│   ├── counter.ts       # Componente contatore
│   ├── style.css        # Stilizzazione
│   └── assets/          # Risorse statiche
├── index.html           # Template HTML
└── package.json         # Dipendenze npm
```

---

## 🔧 Backend Symfony {#backend-symfony}

### 📦 Entità (Entity)

#### **Classe Product**
```php
App\Entity\Product
```
Rappresenta un prodotto nel catalogo.

**Attributi:**
- `id` (int, Primary Key): Identificatore univoco
- `name` (string, 255 char max): Nome del prodotto
- `price` (float): Prezzo in euro
- `quantity` (int): Quantità disponibile in magazzino
- `category` (Category, Many-to-One): Riferimento alla categoria

**Metodi principali:**
- `getId()`: Ritorna l'ID del prodotto
- `setName(string)` / `getName()`: Gestisce il nome
- `setPrice(float)` / `getPrice()`: Gestisce il prezzo
- `setQuantity(int)` / `getQuantity()`: Gestisce la quantità
- `setCategory(Category)` / `getCategory()`: Gestisce la categoria

**Relazioni:**
- Molti prodotti appartengono a una categoria (Many-to-One)
- Cascade: [`persist`] - le categorie create durante il salvataggio persistono

---

#### **Classe Category**
```php
App\Entity\Category
```
Rappresenta una categoria di prodotti.

**Attributi:**
- `id` (int, Primary Key): Identificatore univoco
- `name` (string, 255 char max): Nome della categoria
- `products` (Collection): Elenco dei prodotti in questa categoria

**Metodi principali:**
- `getId()`: Ritorna l'ID
- `setName(string)` / `getName()`: Gestisce il nome
- `getProducts()`: Ritorna la collezione di prodotti
- `addProduct(Product)`: Aggiunge un prodotto
- `removeProduct(Product)`: Rimuove un prodotto

**Relazioni:**
- Una categoria ha molti prodotti (One-to-Many)
- Cascade: [`persist`] - i prodotti eliminati rimangono (soft delete non implementato)

---

### 🎮 Controller (API REST)

#### **ProductController**
```php
App\Controller\ProductController
```
Gestisce tutte le operazioni sui prodotti tramite API REST.

**Routes:**
| Metodo | Path | Nome | Descrizione |
|--------|------|------|-------------|
| POST | `/api/products` | product_create | Crea un nuovo prodotto |
| GET | `/api/products` | product_list | Elenca i prodotti (paginato) |
| GET | `/api/products/{id}` | product_show | Dettagli di un prodotto |
| PUT/PATCH | `/api/products/{id}` | product_update | Aggiorna un prodotto |
| DELETE | `/api/products/{id}` | product_delete | Elimina un prodotto |

**Validazioni implementate:**
- ✅ Controllo campi obbligatori (name, price, quantity, category)
- ✅ Validazione prezzo > 0
- ✅ Validazione quantità >= 0
- ✅ Verifica esistenza categoria nel database
- ✅ Controllo quantità massima disponibile

**Endpoint dettagliato: `POST /api/products`**

Request:
```json
{
  "name": "Laptop Gaming ASUS",
  "price": 1299.99,
  "quantity": 5,
  "category": "Informatica"
}
```

Response (201):
```json
{
  "message": "Prodotto creato e relazionato con successo!",
  "id": 42
}
```

**Endpoint dettagliato: `GET /api/products?page=1&limit=100`**

Response (200):
```json
{
  "items": [
    {
      "id": 1,
      "name": "Mouse Wireless",
      "price": 29.99,
      "quantity": 50,
      "category": "Periferiche"
    },
    {
      "id": 2,
      "name": "Keyboard RGB",
      "price": 79.99,
      "quantity": 30,
      "category": "Periferiche"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 3,
    "total_items": 250
  }
}
```

---

#### **CategoryController**
```php
App\Controller\CategoryController
```
Gestisce tutte le operazioni sulle categorie.

**Routes:**
| Metodo | Path | Nome | Descrizione |
|--------|------|------|-------------|
| POST | `/api/categories` | category_create | Crea una nuova categoria |
| GET | `/api/categories` | category_list | Elenca le categorie (paginato) |
| PUT/PATCH | `/api/categories/{id}` | category_update | Aggiorna una categoria |
| DELETE | `/api/categories/{id}` | category_delete | Elimina una categoria |

**Endpoint dettagliato: `GET /api/categories?page=1&limit=5`**

Response (200):
```json
{
  "data": [
    {
      "id": 1,
      "name": "Informatica"
    },
    {
      "id": 2,
      "name": "Periferiche"
    }
  ],
  "meta": {
    "current_page": 1,
    "items_per_page": 5,
    "total_items": 12,
    "total_pages": 3
  }
}
```

---

### 📚 Repository

#### **ProductRepository**
```php
App\Repository\ProductRepository
```
Gestisce le query sul database per i prodotti. Attualmente contiene solo il metodo base ereditato da `ServiceEntityRepository`. È pronto per estensioni con query personalizzate.

**Utilizzo:**
```php
$repository = $entityManager->getRepository(Product::class);
$products = $repository->findBy([], null, 10, 0); // Pagina 1, 10 elementi
```

---

#### **CategoryRepository**
```php
App\Repository\CategoryRepository
```
Gestisce le query sul database per le categorie. Classe base estendibile per query personalizzate.

**Utilizzo:**
```php
$category = $entityManager->getRepository(Category::class)
    ->findOneBy(['name' => 'Informatica']);
```

---

### 💻 Comandi Console {#comandi-importazione}

#### **ImportCategoriesCommand**
```bash
php bin/console app:import-categories
```

**Funzionalità:**
- Legge il file CSV da `data/categorie.csv`
- Crea categorie nel database
- Salta la prima riga (intestazione)

**Formato CSV atteso:**
```csv
name
Informatica
Periferiche
Elettrodomestici
Arredamento
```

**Codice chiave:**
```php
$csvPath = __DIR__.'/../../data/categorie.csv';
while (($row = fgetcsv($file, 1000, ',')) !== false) {
    if ($isFirstRow) {
        $isFirstRow = false;
        continue;
    }
    $category = new Category();
    $category->setName($row[0]);
    $this->entityManager->persist($category);
}
$this->entityManager->flush();
```

---

#### **ImportProductsCommand**
```bash
php bin/console app:import-products
```

**Funzionalità:**
- Legge il file CSV da `data/prodotti.csv`
- Crea prodotti e categorie in automatico
- Utilizza cache temporanea per evitare query duplicate
- Applica cascade persist per categorie nuove

**Formato CSV atteso:**
```csv
nome,prezzo,categoria
Mouse Wireless,29.99,Periferiche
Keyboard RGB,79.99,Periferiche
Monitor 4K,399.99,Informatica
```

**Logica di gestione categorie:**
1. Controlla se la categoria è in cache (memoria temporanea dello script)
2. Se no, la cerca nel database
3. Se non esiste nel database, la crea nuova
4. Salva la categoria in cache per evitare query duplicate
5. Associa il prodotto alla categoria (vecchia o nuova)

**Vantaggio:** Un solo `flush()` alla fine per salvare tutto in un'unica transazione!

---

## 🎨 Frontend TypeScript {#frontend-typescript}

### 📱 Interfacce TypeScript

#### **Product Interface**
```typescript
interface Product {
  id: number;
  name: string;
  price: number;
  category: string | null;
  quantity: number;
}
```

#### **CartItem Interface**
```typescript
interface CartItem extends Product {
  cartQuantity: number; // Quantità nel carrello (diversa da quantity che è il magazzino)
}
```

---

### 🎯 Stato Globale

```typescript
let cart: CartItem[] = [];          // Carrello dell'utente
let allProducts: Product[] = [];    // Elenco completo prodotti
let currentCategory: string = 'Tutte'; // Categoria selezionata
let editingProductId: number | null = null; // Prodotto in edit
let adminProducts: Product[] = [];  // Prodotti per l'admin
```

---

### 🏠 Sezioni Principali (Routing)

#### **1. Home (`#home`)**
Pagina iniziale con hero section.

**Contenuto:**
- Titolo: "Il Futuro del Market, A Casa Tua"
- Sottotitolo con descrizione
- Pulsante "Esplora il Catalogo" che porta a `#prodotti`

**Rendering:**
```typescript
const renderHome = () => {
  return `
    <div class="hero-section">
      <h1 class="hero-title">Il Futuro del Market, <br><span class="highlight">A Casa Tua.</span></h1>
      <p class="hero-subtitle">Esplora la nostra selezione...</p>
      <a href="#prodotti" class="btn-primary">Esplora il Catalogo</a>
    </div>
  `;
};
```

---

#### **2. Catalogo Prodotti (`#prodotti`)**

**Funzionalità:**
✅ Elenco prodotti con grid responsive
✅ Filtro per categoria
✅ Ricerca real-time per nome
✅ Mostra disponibilità in magazzino
✅ Pulsante "Aggiungi al Carrello" (disabilitato se esaurito)

**Logica di filtro:**
```typescript
const applyFilters = () => {
  const searchBox = document.getElementById('search-box').value.toLowerCase();
  const filteredProducts = allProducts.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchBox);
    const matchesCategory = currentCategory === 'Tutte' || p.category === currentCategory;
    return matchesSearch && matchesCategory;
  });
  renderProductGrid(filteredProducts);
};
```

**Visualizzazione prodotto:**
```
┌─────────────────────────────┐
│  PERIFERICHE (categoria)    │
├─────────────────────────────┤
│  Mouse Wireless             │
│  € 29.99                    │
│  Disponibili: 50            │
│  [🛒 Aggiungi]              │
└─────────────────────────────┘
```

Se esaurito:
```
│  [Esaurito] (disabilitato)  │
```

---

#### **3. Carrello (`#carrello`)**

**Funzionalità:**
✅ Tabella con dettagli articoli
✅ Calcolo automatico del totale
✅ Pulsante elimina per ogni articolo
✅ Checkout con aggiornamento inventario
✅ Validazione disponibilità

**Struttura tabella:**
| Prodotto | Quantità | Prezzo Unitario | Subtotale | Azioni |
|----------|----------|-----------------|-----------|--------|
| Mouse Wireless | 2 | € 29.99 | € 59.98 | 🗑️ |
| Keyboard RGB | 1 | € 79.99 | € 79.99 | 🗑️ |

**Logica aggiunta al carrello:**
```typescript
const addToCart = (product: Product) => {
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    if (existingItem.cartQuantity < product.quantity) {
      existingItem.cartQuantity++;
    } else {
      alert(`Impossibile aggiungere! Abbiamo solo ${product.quantity} pezzi`);
    }
  } else {
    cart.push({ ...product, cartQuantity: 1 });
  }
  updateCartBadge();
};
```

**Logica checkout:**
```typescript
const handleCheckout = async () => {
  for (const item of cart) {
    const newQuantity = item.quantity - item.cartQuantity;
    await fetch(`http://127.0.0.1:8000/api/products/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: newQuantity })
    });
  }
  cart = [];
  alert("🎉 Acquisto completato con successo!");
  window.location.hash = '#prodotti';
};
```

---

#### **4. Dashboard Admin (`#admin`)**

**Accesso:** Digitare manualmente `#admin` nella URL

**Funzionalità:**
✅ Form per aggiungere/modificare prodotti
✅ Tabella con tutti i prodotti del magazzino
✅ Ricerca nel magazzino
✅ Pulsanti edit (✏️) e delete (🗑️)
✅ Validazione completa lato frontend

**Form Admin:**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ✨ Aggiungi Nuovo Prodotto
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Nome Prodotto: [_______________]
Prezzo (€): [__________]
Quantità: [__________]
Categoria: [_______________]
         [Salva] [Annulla]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Quando si clicca "edit" su un prodotto:**
- Form cambia titolo a "✏️ Modifica Prodotto #ID"
- Campi si compilano con i dati attuali
- Button "Annulla" diventa visibile
- Le modifiche usano PUT invece di POST

**API calls nel form:**
```typescript
// CREATE
const url = 'http://127.0.0.1:8000/api/products';
const method = 'POST';

// UPDATE
const url = `http://127.0.0.1:8000/api/products/${editingProductId}`;
const method = 'PUT';
```

---

### 🎨 Componenti UI Shared

#### **Navbar**
```
XiaoMarket | Home | Catalogo | Carrello [3]
```
- Logo con effetto gradient
- Link alle principali sezioni
- Badge dinamico con numero articoli nel carrello
- Sticky (rimane in alto durante scroll)

```typescript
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
```

---

#### **Bottoni**

**Primary Button** (Blu gradient con hover effect)
```html
<button class="btn-primary">Completa Acquisto</button>
```
- Background: gradient blu-viola
- Hover: trasla verso l'alto (-3px), glow più intenso
- Disabled: opacità ridotta

**Secondary Button** (Trasparente)
```html
<button class="btn-secondary">Annulla</button>
```
- Background: trasparente con bordo
- Hover: background leggero

**Icon Button** (Per azioni rapide)
```html
<button class="btn-icon edit-btn">✏️</button>
<button class="btn-icon delete-btn">🗑️</button>
```

---

### 🎨 Design e Styling

#### **Tema Colore**
```css
:root {
  --bg-color: #0f172a;        /* Blu scuro background */
  --card-bg: #1e293b;         /* Card background */
  --text-main: #f8fafc;       /* Testo principale bianco */
  --text-muted: #94a3b8;      /* Testo secondario grigio */
  --primary: #3b82f6;         /* Blu */
  --accent-gradient: linear-gradient(135deg, #3b82f6 0%, #a855f7 100%);
}
```

#### **Font**
- Family: Poppins (da Google Fonts)
- Weights: 300, 400, 600, 700, 800

#### **Animazioni**
```css
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
```
Applicata a tutti i container principali

#### **Grid Responsive**
```css
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
}
```
- Da 1 colonna su mobile
- 2-3 colonne su tablet
- 3-4 colonne su desktop

---

### 📨 Router (Sistema di Navigazione)

```typescript
const router = () => {
  const hash = window.location.hash || '#home';
  
  if (hash === '#home') {
    // Renderizza home
  }
  else if (hash === '#prodotti') {
    // Renderizza catalogo
  }
  else if (hash === '#carrello') {
    // Renderizza carrello con setupCartLogic()
  }
  else if (hash === '#admin') {
    // Renderizza admin con setupAdminLogic()
  }
  else {
    // 404
  }
};

window.addEventListener('hashchange', router);
window.addEventListener('load', router);
```

**URL di navigazione:**
- `http://localhost:5173/#home` → Home
- `http://localhost:5173/#prodotti` → Catalogo
- `http://localhost:5173/#carrello` → Carrello
- `http://localhost:5173/#admin` → Admin Dashboard

---

## 🚀 Funzionalità Chiave {#funzionalità-chiave}

### 1️⃣ **Sistema di Carrello Dinamico**

**Caratteristiche:**
- Aggiunta/rimozione prodotti
- Conteggio automatico quantità
- Validazione contro il magazzino
- Badge navbar in tempo reale
- Persistenza durante la sessione (RAM)
- Calcolo totale automatico

**Differenza fondamentale:**
```typescript
// product.quantity = quantità disponibile in magazzino
// item.cartQuantity = quantità selezionata nel carrello

const subtotal = item.price * item.cartQuantity;
```

---

### 2️⃣ **Checkout e Aggiornamento Inventario**

**Flusso:**
1. Utente clicca "Completa Acquisto"
2. Per ogni articolo nel carrello, calcola la nuova quantità nel magazzino:
   ```
   newQuantity = item.quantity - item.cartQuantity
   ```
3. Invia PUT request al backend per aggiornare il database
4. Svuota il carrello
5. Reindirizza a `#prodotti`

**Sicurezza:**
- ✅ Validazione lato server (ProductController.php)
- ✅ Impossibile aggiungere al carrello più di quanto disponibile
- ✅ Se la quantità diventa 0, il pulsante diventa "Esaurito"

---

### 3️⃣ **Filtri e Ricerca**

**Ricerca full-text:**
```typescript
const matchesSearch = nomeProdotto.includes(textTyped);
```

**Filtro categorie:**
```typescript
const matchesCategory = currentCategory === 'Tutte' || 
                        categoriaProdotto === currentCategory;
```

**Applicazione combinata:**
```
if (matchesSearch AND matchesCategory) {
  mostra il prodotto
}
```

---

### 4️⃣ **Dashboard Admin Completo**

**CRUD Operations:**
- ✅ **C**reate: Form POST
- ✅ **R**ead: Tabella con ricerca
- ✅ **U**pdate: Click edit, modifica, PUT
- ✅ **D**elete: Conferma, DELETE

**Validazioni frontend:**
- Nome obbligatorio
- Prezzo > 0
- Quantità >= 0
- Categoria selezionata

**Feedback utente:**
- Toast "Salvataggio in corso..."
- ✅ "Fatto!" se successo
- ❌ "Errore: [messaggio]" se fallisce

---

## 📊 API Endpoints Completi {#api-endpoints}

### Prodotti

#### **1. Creare Prodotto**
```
POST /api/products
Content-Type: application/json

{
  "name": "Monitor 4K",
  "price": 399.99,
  "quantity": 15,
  "category": "Informatica"
}
```
✅ Risposta (201):
```json
{
  "message": "Prodotto creato e relazionato con successo!",
  "id": 42
}
```
❌ Errori:
- 400: Dati mancanti
- 400: Prezzo <= 0
- 400: Quantità < 0
- 404: Categoria non esiste

---

#### **2. Elencare Prodotti**
```
GET /api/products?page=1&limit=100
```
✅ Risposta (200):
```json
{
  "items": [
    {
      "id": 1,
      "name": "Mouse Wireless",
      "price": 29.99,
      "quantity": 50,
      "category": "Periferiche"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 3,
    "total_items": 250
  }
}
```

---

#### **3. Dettagli Prodotto**
```
GET /api/products/1
```
✅ Risposta (200):
```json
{
  "id": 1,
  "name": "Mouse Wireless",
  "price": 29.99,
  "quantity": 50,
  "category": "Periferiche"
}
```
❌ 404: Prodotto non trovato

---

#### **4. Aggiornare Prodotto**
```
PUT /api/products/1
Content-Type: application/json

{
  "name": "Mouse Wireless Pro",
  "price": 39.99,
  "quantity": 45,
  "category": "Periferiche"
}
```
✅ Risposta (200):
```json
{
  "message": "Prodotto aggiornato con successo!"
}
```

---

#### **5. Eliminare Prodotto**
```
DELETE /api/products/1
```
✅ Risposta (200):
```json
{
  "message": "Prodotto eliminato!"
}
```

---

### Categorie

#### **1. Creare Categoria**
```
POST /api/categories
Content-Type: application/json

{
  "name": "Informatica"
}
```
✅ Risposta (201):
```json
{
  "message": "Categoria creata con successo!",
  "id": 5
}
```

---

#### **2. Elencare Categorie**
```
GET /api/categories?page=1&limit=5
```
✅ Risposta (200):
```json
{
  "data": [
    {
      "id": 1,
      "name": "Informatica"
    },
    {
      "id": 2,
      "name": "Periferiche"
    }
  ],
  "meta": {
    "current_page": 1,
    "items_per_page": 5,
    "total_items": 12,
    "total_pages": 3
  }
}
```

---

#### **3. Aggiornare Categoria**
```
PUT /api/categories/1
Content-Type: application/json

{
  "name": "Informatica & Accessori"
}
```
✅ Risposta (200):
```json
{
  "message": "Categoria aggiornata con successo!"
}
```

---

#### **4. Eliminare Categoria**
```
DELETE /api/categories/1
```
✅ Risposta (200):
```json
{
  "message": "Categoria eliminata!"
}
```

---

## 🛠️ Guida per Sviluppatori {#guida-sviluppatori}

### Setup Iniziale Backend

**1. Clonare il repository**
```bash
git clone <repository-url>
cd mio-backend
```

**2. Installare dipendenze**
```bash
composer install
```

**3. Configurare il database**
Editare `.env` per la connessione database:
```
DATABASE_URL="mysql://user:password@127.0.0.1:3306/fsl_db?serverVersion=8.0"
```

**4. Creare il database**
```bash
php bin/console doctrine:database:create
```

**5. Eseguire migrazioni**
```bash
php bin/console doctrine:migrations:migrate
```

**6. Importare dati di esempio**
```bash
php bin/console app:import-categories
php bin/console app:import-products
```

**7. Avviare il server**
```bash
symfony serve
# o
php -S 127.0.0.1:8000 -t public
```

Server disponibile su: `http://127.0.0.1:8000`

---

### Setup Iniziale Frontend

**1. Entrare nella directory**
```bash
cd mio-frontend
```

**2. Installare dipendenze**
```bash
npm install
```

**3. Avviare il server di sviluppo**
```bash
npm run dev
```

Server disponibile su: `http://localhost:5173`

---

### Configurazione CORS

Per permettere al frontend di comunicare con il backend, assicurati che il file `.env` del backend contenga:

```
CORS_ALLOW_ORIGIN=http://localhost:5173
```

---

### Comandi Utili

#### Backend
```bash
# Creare una nuova entità
php bin/console make:entity

# Creare un nuovo controller
php bin/console make:controller

# Creare un nuovo comando
php bin/console make:command

# Vedere tutte le routes
php bin/console debug:router
```

#### Frontend
```bash
# Build per produzione
npm run build

# Preview build
npm run preview
```

---

### Struttura Database

Dopo l'esecuzione delle migrazioni, il database conterrà queste tabelle:

- **`category`** - Categorie di prodotti
  - `id` (PK, int)
  - `name` (varchar(255))

- **`product`** - Prodotti
  - `id` (PK, int)
  - `name` (varchar(255))
  - `price` (float)
  - `quantity` (int)
  - `category_id` (FK → category.id)

---

### Estensioni Future

#### Backend
- **Autenticazione JWT** per admin
- **Upload immagini** per prodotti
- **Ordini e storico acquisti**
- **API versioning**
- **Rate limiting**
- **Logging strutturato**

#### Frontend
- **State management** (Redux/Zustand)
- **Componenti riutilizzabili** (React/Vue)
- **PWA features** (offline, notifiche)
- **Test unitari** (Jest)
- **Type safety** migliorata

---

**Documentazione Completata - 22 Aprile 2026**  
*Progetto FSL - Xiao Shop - Sistema E-Commerce Completo*