# 📚 DOCUMENTAZIONE PROGETTO FSL - E-COMMERCE

## 📋 SOMMARIO ESECUTIVO

**Progetto:** FSL - Piattaforma E-Commerce  
**Data Analisi:** 17 Aprile 2026  
**Autore Sviluppatore:** Xiao  
**Stack Tecnologico:**
- **Backend:** Symfony 7.4.x con Doctrine ORM
- **Frontend:** TypeScript + Vite
- **Database:** Configurato per PostgreSQL (via `.env`)
- **API:** RESTful JSON

---

## 🏗️ ARCHITETTURA GENERALE

### Struttura delle Cartelle

```
Progetto FSL/
├── mio-backend/          (Backend Symfony)
│   ├── src/              (Logica applicativa)
│   ├── config/           (Configurazione)
│   ├── data/             (File CSV per import)
│   ├── migrations/       (Migrazioni database)
│   ├── public/           (Entry point)
│   └── vendor/           (Dipendenze)
│
└── mio-frontend/         (Frontend TypeScript)
    ├── src/              (Codice sorgente)
    ├── index.html        (HTML principale)
    └── package.json      (Config npm)
```

---

## 🗄️ ENTITÀ DEL DATABASE

### 1. Entità `Category` (Categoria)

**File:** [mio-backend/src/Entity/Category.php](mio-backend/src/Entity/Category.php)

**Descrizione:** Rappresenta le categorie di prodotti nel negozio.

**Proprietà:**
| Proprietà | Tipo | Descrizione |
|-----------|------|-------------|
| `id` | int (Primary Key) | Identificatore unico autogenerato |
| `name` | string(255) | Nome della categoria (obbligatorio) |
| `products` | Collection\<Product\> | Relazione uno-a-molti con i prodotti |

**Relazioni:**
- **OneToMany** → Prodotti: Una categoria contiene molti prodotti

**Metodi Principali:**
- `getId()`: Restituisce l'ID
- `getName()` / `setName(string)`: Gestisce il nome
- `getProducts()`: Restituisce la collezione di prodotti
- `addProduct(Product)` / `removeProduct(Product)`: Gestisce prodotti associati

---

### 2. Entità `Product` (Prodotto)

**File:** [mio-backend/src/Entity/Product.php](mio-backend/src/Entity/Product.php)

**Descrizione:** Rappresenta i prodotti venduti nel negozio con relativi dettagli.

**Proprietà:**
| Proprietà | Tipo | Descrizione |
|-----------|------|-------------|
| `id` | int (Primary Key) | Identificatore unico autogenerato |
| `name` | string(255) | Nome del prodotto (obbligatorio) |
| `price` | float | Prezzo in euro (obbligatorio, > 0) |
| `quantity` | int | Quantità disponibile in magazzino (obbligatorio, ≥ 0) |
| `category` | Category (FK) | Categoria associata (ManyToOne) |

**Relazioni:**
- **ManyToOne** → Categoria: Molti prodotti appartengono a una categoria

**Metodi Principali:**
- `getId()`: Restituisce l'ID
- `getName()` / `setName(string)`: Gestisce il nome
- `getPrice()` / `setPrice(float)`: Gestisce il prezzo
- `getQuantity()` / `setQuantity(int)`: Gestisce la quantità
- `getCategory()` / `setCategory(Category)`: Gestisce la categoria

---

## 🔌 API REST

Tutte le API sono prefissate con `/api` e restituiscono JSON.

### 🛒 ENDPOINT PRODOTTI

**Base URL:** `http://127.0.0.1:8000/api`

#### ➕ POST /products - Crea Prodotto

**File Controller:** [mio-backend/src/Controller/ProductController.php](mio-backend/src/Controller/ProductController.php#L16)

**Descrizione:** Crea un nuovo prodotto nel database.

**Body (JSON):**
```json
{
  "name": "Laptop Pro 16",
  "price": 1250.00,
  "quantity": 5,
  "category": "Informatica"
}
```

**Validazioni:**
- `name`: obbligatorio, non vuoto
- `price`: obbligatorio, numero > 0
- `quantity`: obbligatorio, numero ≥ 0 (nota: usa `!isset()` per permettere 0)
- `category`: obbligatorio, deve esistere nel database

**Risposte:**
- **201 Created:** Prodotto creato con successo
  ```json
  {
    "message": "Prodotto creato e relazionato con successo!",
    "id": 42
  }
  ```
- **400 Bad Request:** Dati mancanti o invalidi
  ```json
  {
    "message": "Il prezzo deve essere un numero maggiore di zero!"
  }
  ```
- **404 Not Found:** Categoria non esiste

---

#### 📖 GET /products - Lista Prodotti

**Descrizione:** Recupera l'elenco paginato di tutti i prodotti.

**Query Parameters:**
| Parametro | Tipo | Default | Descrizione |
|-----------|------|---------|-------------|
| `page` | int | 1 | Numero pagina (1-indexed) |
| `limit` | int | 100 | Prodotti per pagina |

**Risposta (200 OK):**
```json
{
  "items": [
    {
      "id": 1,
      "name": "Laptop Pro 16",
      "price": 1250.00,
      "quantity": 5,
      "category": "Informatica"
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

#### 🔍 GET /products/{id} - Dettagli Prodotto

**Descrizione:** Recupera i dettagli di un singolo prodotto.

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "Laptop Pro 16",
  "price": 1250.00,
  "quantity": 5,
  "category": "Informatica"
}
```

**Response (404 Not Found):**
```json
{
  "message": "Prodotto non trovato"
}
```

---

#### ✏️ PUT/PATCH /products/{id} - Aggiorna Prodotto

**Descrizione:** Modifica un prodotto esistente.

**Body (JSON) - Campi Opzionali:**
```json
{
  "name": "Laptop Pro 16 Ultra",
  "price": 1499.00,
  "quantity": 3,
  "category": "Informatica"
}
```

**Response (200 OK):**
```json
{
  "message": "Prodotto aggiornato con successo!"
}
```

---

#### 🗑️ DELETE /products/{id} - Elimina Prodotto

**Descrizione:** Elimina un prodotto dal database.

**Response (200 OK):**
```json
{
  "message": "Prodotto eliminato!"
}
```

---

### 🏷️ ENDPOINT CATEGORIE

#### ➕ POST /categories - Crea Categoria

**File Controller:** [mio-backend/src/Controller/CategoryController.php](mio-backend/src/Controller/CategoryController.php#L16)

**Body (JSON):**
```json
{
  "name": "Informatica"
}
```

**Response (201 Created):**
```json
{
  "message": "Categoria creata con successo!",
  "id": 7
}
```

---

#### 📖 GET /categories - Lista Categorie

**Query Parameters:**
| Parametro | Tipo | Default |
|-----------|------|---------|
| `page` | int | 1 |
| `limit` | int | 5 |

**Response (200 OK):**
```json
{
  "data": [
    {"id": 1, "name": "Alimentari"},
    {"id": 2, "name": "Giocattoli"}
  ],
  "meta": {
    "current_page": 1,
    "items_per_page": 5,
    "total_items": 4,
    "total_pages": 1
  }
}
```

---

#### 🔍 GET /categories/{id} - Dettagli Categoria

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "Informatica"
}
```

---

#### ✏️ PUT/PATCH /categories/{id} - Aggiorna Categoria

**Body (JSON):**
```json
{
  "name": "Informatica & Accessori"
}
```

**Response (200 OK):**
```json
{
  "message": "Categoria aggiornata con successo!"
}
```

---

#### 🗑️ DELETE /categories/{id} - Elimina Categoria

**Response (200 OK):**
```json
{
  "message": "Categoria eliminata!"
}
```

---

## 🖥️ COMANDI CLI (CONSOLE)

### 1. Importa Categorie da CSV

**Comando:** `php bin/console app:import-categories`

**File:** [mio-backend/src/Command/ImportCategoriesCommand.php](mio-backend/src/Command/ImportCategoriesCommand.php)

**Descrizione:** Legge il file [data/categorie.csv](mio-backend/data/categorie.csv) e importa le categorie nel database.

**File CSV Atteso:**
```
name
Alimentari
Giocattoli
Sport
Arredamento
```

**Processo:**
1. Apre il file `data/categorie.csv`
2. Salta la prima riga (intestazione)
3. Crea una categoria per ogni riga
4. Salva tutte le categorie in un'unica operazione con `flush()`

**Output al Successo:**
```
✓ Fatto! Le categorie sono state importate dal file CSV.
```

---

### 2. Importa Prodotti da CSV

**Comando:** `php bin/console app:import-products`

**File:** [mio-backend/src/Command/ImportProductsCommand.php](mio-backend/src/Command/ImportProductsCommand.php)

**Descrizione:** Legge il file [data/prodotti.csv](mio-backend/data/prodotti.csv), crea prodotti e gestisce le categorie in automatico.

**File CSV Atteso:**
```csv
name,price,category
Laptop Pro 16,1250.00,Informatica
Smartphone Galaxy,799.00,Telefonia
Monitor 4K 32 pollici,350.50,Informatica
```

**Processo Intelligente:**
1. Legge ogni riga del CSV
2. **Cache Intelligente:** Se ha già visto la categoria nel ciclo attuale, la riusa
3. **Database Check:** Se non è in cache, la cerca nel database
4. **Auto-Create:** Se non esiste, crea automaticamente una nuova categoria
5. Crea il prodotto e lo associa alla categoria (vecchia o nuova)
6. Salva tutto in un'unica operazione

**Vantaggi del Sistema:**
- Evita duplicati di categorie
- Riduce query al database
- Consente di aggiungere nuove categorie automaticamente

**Output al Successo:**
```
✓ Importazione completata! I prodotti (e le nuove categorie) sono nel database.
```

---

## 🎨 FRONTEND

### Architettura

**File Principale:** [mio-frontend/src/main.ts](mio-frontend/src/main.ts)  
**HTML:** [mio-frontend/index.html](mio-frontend/index.html)  
**Stili:** [mio-frontend/src/style.css](mio-frontend/src/style.css)  
**Build Tool:** Vite

### Sezioni dell'Applicazione

#### 1️⃣ **HOME** (`#home`)

**Route:** `/#home`

**Contenuto:**
- Hero section con benvenuto "Il Futuro del Market, A Casa Tua."
- Descrizione della piattaforma
- Pulsanti per:
  - "Esplora il Catalogo" → vai a `#prodotti`
  - "Gestione Magazzino" → vai a `#admin`

**Stile:** Design moderno dark premium con gradiente accent

---

#### 2️⃣ **VETRINA PRODOTTI** (`#prodotti`)

**Route:** `/#prodotti`

**Funzionalità:**
- **Caricamento Dinamico:** Fetch da `/api/products?limit=100`
- **Filtro Categorie:** Pulsanti per filtrare per categoria
  - "Tutte" selezionato di default
  - Categorie uniche estratte dai dati
- **Ricerca Testuale:** Campo `search-box` per cercare per nome
- **Visualizzazione:**
  - Griglia di card prodotto
  - Mostra: Nome, Prezzo, Categoria, Quantità disponibile
  - Se quantità = 0: mostra "Esaurito" in rosso
  - Se quantità > 0: mostra "Disponibili: X" in verde
- **Filtri Combinati:** Ricerca AND categoria (entrambi devono matchare)

**Card Prodotto:**
```
┌─────────────────────────┐
│ [Categoria]             │
│ Nome Prodotto           │
│ € 1.250,00              │
│ Disponibili: 5          │
└─────────────────────────┘
```

---

#### 3️⃣ **DASHBOARD MAGAZZINO (ADMIN)** (`#admin`)

**Route:** `/#admin`

**Componenti:**

**A. Form Aggiungi/Modifica Prodotto**
- Campo Nome Prodotto (text input)
- Campo Prezzo (number, step 0.01)
- Campo Quantità (number, min 0)
- Campo Categoria (text input)
- Pulsante "Salva nel Database"
- Pulsante "Annulla Modifica" (nascosto, mostra solo se in edit)

**Cambio Modalità:**
- **Nuovo Prodotto:** Titolo "✨ Aggiungi Nuovo Prodotto", bottone "Salva"
- **Modifica:** Titolo "✏️ Modifica Prodotto #X", bottone "Aggiorna Prodotto"

**B. Tabella Prodotti Attuali**
- Ricerca in tempo reale su nome e categoria
- Colonne: N°, Nome, Prezzo, Quantità, Categoria, Azioni
- **Indicatori Visivi Quantità:**
  - Quantità = 0: rosso grassetto
  - Quantità < 5: arancione
  - Altrimenti: bianco normale
- **Azioni:**
  - ✏️ Modifica: Popola il form con i dati
  - 🗑️ Elimina: Chiede conferma, poi DELETE

**API Utilizzate:**
- POST `/api/products` - Nuovo prodotto
- PUT `/api/products/{id}` - Aggiorna
- GET `/api/products?limit=100` - Carica tabella
- DELETE `/api/products/{id}` - Elimina

---

### Interfaccia di Programmazione (TypeScript)

**Tipo Product:**
```typescript
interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;  // NUOVO CAMPO
  category: string | null;
}
```

**Funzioni Principali:**
- `renderHome()` - Genera HTML della home
- `renderAdmin()` - Genera UI dashboard
- `setupAdminLogic()` - Attach event listeners form
- `loadAdminTable()` - Carica elenco prodotti
- `applyAdminFilter()` - Filtra tabella per ricerca
- `renderAdminTable()` - Disegna tabella HTML
- `renderProducts()` - Carica sezione vetrina
- `applyFilters()` - Applica filtri categoria + ricerca
- `renderProductGrid()` - Disegna griglia prodotti
- `router()` - Sistema di routing client-side

**Router Implementato:**
```
#home      → Home page
#prodotti  → Vetrina prodotti
#admin     → Dashboard admin
```

---

### Design & Styling

**Tema:** Dark Premium
- Background: `#0f172a` (blu scuro quasi nero)
- Card BG: `#1e293b` (grigio-blu scuro)
- Testo: `#f8fafc` (bianco freddo)
- Mutato: `#94a3b8` (grigio-blu)
- Accent: Gradiente viola-blu (da `#3b82f6` a `#a855f7`)

**Effetti:**
- Navbar con effetto vetro (backdrop blur)
- Glow primario on hover (ombra viola)
- Transizioni smooth 0.3s
- Font: Poppins (Google Fonts)

**Responsive:** Mobile-first con max-width 1200px

---

## 🗄️ DATI INIZIALI

### Categorie Disponibili

[data/categorie.csv](mio-backend/data/categorie.csv):
1. **Alimentari**
2. **Giocattoli**
3. **Sport**
4. **Arredamento**

### Prodotti di Esempio

[data/prodotti.csv](mio-backend/data/prodotti.csv) contiene 19 prodotti distribuiti in categorie:
- **Informatica:** Laptop, Monitor, SSD (3 prod.)
- **Periferiche PC:** Mouse, Tastiera, Webcam (3 prod.)
- **Audio:** Cuffie, Speaker, Microfono (3 prod.)
- **Telefonia:** Smartphone, Smartwatch (2 prod.)
- **Arredamento:** Sedia, Scrivania (2 prod.)
- **Casa:** Lampada (1 prod.)
- **Accessori:** Zaino, Power Bank (2 prod.)
- **Sport:** Yoga, Manubri, Borraccia (3 prod.)

**Prezzo Range:** €15,00 - €1.250,00

---

## ⚙️ CONFIGURAZIONE

### PHP & Framework

**Versione PHP:** ≥ 8.2

**[composer.json](mio-backend/composer.json) - Dipendenze Principali:**
- `symfony/framework-bundle` 7.4.*
- `symfony/console` 7.4.*
- `doctrine/doctrine-bundle` ^2.18
- `doctrine/doctrine-migrations-bundle` ^3.7
- `doctrine/orm` ^3.6
- `nelmio/cors-bundle` ^2.6 (CORS)

### Bundle Symfony

[config/bundles.php](mio-backend/config/bundles.php):
- FrameworkBundle
- DoctrineBundle
- DoctrineMigrationsBundle
- MakerBundle (dev)
- NelmioCorsBundle

### CORS

[config/packages/nelmio_cors.yaml](mio-backend/config/packages/nelmio_cors.yaml):
```yaml
allow_origin: ['%env(CORS_ALLOW_ORIGIN)%']
allow_methods: [GET, OPTIONS, POST, PUT, PATCH, DELETE]
allow_headers: [Content-Type, Authorization]
max_age: 3600
```

**Nota:** La variabile d'ambiente `CORS_ALLOW_ORIGIN` deve essere impostata nel `.env` per permettere richieste dal frontend (es. `http://localhost:5173`)

### Database (Doctrine)

[config/packages/doctrine.yaml](mio-backend/config/packages/doctrine.yaml):
- URL: da variabile d'ambiente `DATABASE_URL`
- Platform: PostgreSQL
- Auto-mapping entità da `src/Entity`
- Naming strategy: underscore_number_aware

**Es. .env:**
```
DATABASE_URL="postgresql://user:password@localhost:5432/fsl_db"
```

### Framework

[config/packages/framework.yaml](mio-backend/config/packages/framework.yaml):
- Secret da `APP_SECRET`
- Session attivata
- Configurazione test e prod separata

---

## 🗂️ REPOSITORY PATTERN

### ProductRepository

[src/Repository/ProductRepository.php](mio-backend/src/Repository/ProductRepository.php)

Estende `ServiceEntityRepository<Product>`. Fornisce metodi query personalizzati (template commentato incluso per estensioni future).

### CategoryRepository

[src/Repository/CategoryRepository.php](mio-backend/src/Repository/CategoryRepository.php)

Estende `ServiceEntityRepository<Category>`. Fornisce metodi query personalizzati (template commentato).

**Utilizzo nei controller:**
```php
$entityManager->getRepository(Product::class)->findBy([], null, $limit, $offset);
$entityManager->getRepository(Category::class)->findOneBy(['name' => $categoryName]);
```

---

## 📊 FLUSSO DI DATI

### Creazione Prodotto

```
Frontend (Form Admin)
    ↓
POST /api/products (JSON)
    ↓
ProductController::create()
    ├─ Valida dati
    ├─ Verifica categoria esiste
    └─ Crea Product entity
    ↓
Doctrine ORM
    ├─ persist()
    └─ flush()
    ↓
Database (PostgreSQL)
    └─ INSERT INTO product
```

### Importazione da CSV

```
Terminale: php bin/console app:import-products
    ↓
ImportProductsCommand::execute()
    ├─ Apre data/prodotti.csv
    ├─ Legge riga per riga
    ├─ Cache categoria (in memoria)
    ├─ Cerca/crea categoria se necessaria
    └─ Crea Product entity
    ↓
Doctrine ORM
    ├─ persist() tutti i prodotti
    └─ flush() (un'unica query batch)
    ↓
Database (PostgreSQL)
    └─ INSERT multiple rows
```

### Visualizzazione Prodotti nel Frontend

```
Browser → /#prodotti
    ↓
router() route handler
    ↓
renderProducts()
    ├─ fetch GET /api/products?limit=100
    ├─ Recupera JSON items
    ├─ Estrae categorie uniche
    └─ Crea bottoni filtro
    ↓
renderProductGrid(products)
    ├─ Filtra per categoria
    ├─ Filtra per testo ricerca
    └─ Crea card HTML
    ↓
DOM rendering
```

---

## 🔐 VALIDAZIONI

### Backend (ProductController)

| Campo | Validazione | Errore |
|-------|------------|--------|
| `name` | Non vuoto | 400 - "Dati mancanti" |
| `price` | Numerico e > 0 | 400 - "Deve essere > 0" |
| `quantity` | Numerico e ≥ 0 | 400 - "Deve essere ≥ 0" |
| `category` | Deve esistere in DB | 404 - "Categoria non esiste" |

**Nota Speciale:** La quantità usa `!isset()` per permettere il valore `0` (prodotto esaurito).

### Frontend

- Campi form con `required` HTML5
- Type="number" per prezzo e quantità
- Validazione risposta API (status codes)
- Feedback visivo (messaggi di successo/errore)

---

## 🚀 COME AVVIARE

### Backend (Symfony)

```bash
cd mio-backend

# 1. Installa dipendenze
composer install

# 2. Configura .env (database URL, CORS_ALLOW_ORIGIN)
cp .env .env.local
# Modifica DATABASE_URL e CORS_ALLOW_ORIGIN

# 3. Crea database e migra
php bin/console doctrine:database:create
php bin/console doctrine:migrations:migrate

# 4. Importa categorie
php bin/console app:import-categories

# 5. Importa prodotti
php bin/console app:import-products

# 6. Avvia server
symfony serve
# oppure
php -S 127.0.0.1:8000 -t public
```

### Frontend (Vite)

```bash
cd mio-frontend

# 1. Installa dipendenze
npm install

# 2. Avvia dev server
npm run dev

# Il server sarà disponibile su http://localhost:5173
```

**Configurazione CORS:** Assicurati che il `.env.local` del backend abbia:
```
CORS_ALLOW_ORIGIN=http://localhost:5173
```

---

## 📝 CONSIDERAZIONI ARCHITETTURALI

### Punti di Forza ✅

1. **Separazione Concerns:** Backend e frontend completamente disaccoppiati
2. **API RESTful:** Endpoint chiari e standard
3. **Validazione Robusta:** Sia lato server che client
4. **Gestione Categorie Intelligente:** Import automatico dal CSV
5. **Cache Locale in Script:** Riduce hit al database
6. **UI Responsiva:** Design moderno e usabile
7. **Paginazione:** API pronte per scalare
8. **Entity Relationships:** Vincoli referenziali con cascade

### Aree di Miglioramento 🔧

1. **Autenticazione:** Nessun sistema di login attualmente
2. **Autorizzazione:** Chiunque può fare operazioni admin
3. **Input Sanitization:** Solo validazione base, manca escape HTML frontend
4. **Error Handling:** Errori 500 non personalizzati
5. **Logging:** Nessun sistema di log strutturato
6. **Test:** Nessun test unitario/integrazione
7. **Caching:** Nessuno stato cache HTTP headers
8. **Ottimizzazione Frontend:** Nessun lazy-loading immagini
9. **Tipizzazione:** Frontend potrebbe beneficiare di more strict typing

---

## 📞 SUPPORTO E DOCUMENTAZIONE

**Commenti nel Codice:** 
Il codice è abbondantemente commentato con "Xiao:" marker per identificare modifiche e logica personalizzata.

**Stack di Riferimento:**
- [Symfony Docs](https://symfony.com/doc)
- [Doctrine ORM](https://www.doctrine-project.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)

---

## 📦 FILE CHIAVE RIEPILOGO

| File | Descrizione |
|------|-------------|
| [mio-backend/src/Entity/Product.php](mio-backend/src/Entity/Product.php) | Entità prodotto con ORM |
| [mio-backend/src/Entity/Category.php](mio-backend/src/Entity/Category.php) | Entità categoria con relazioni |
| [mio-backend/src/Controller/ProductController.php](mio-backend/src/Controller/ProductController.php) | API CRUD prodotti |
| [mio-backend/src/Controller/CategoryController.php](mio-backend/src/Controller/CategoryController.php) | API CRUD categorie |
| [mio-backend/src/Command/ImportProductsCommand.php](mio-backend/src/Command/ImportProductsCommand.php) | Import prodotti da CSV |
| [mio-backend/src/Command/ImportCategoriesCommand.php](mio-backend/src/Command/ImportCategoriesCommand.php) | Import categorie da CSV |
| [mio-frontend/src/main.ts](mio-frontend/src/main.ts) | Logica app frontend |
| [mio-frontend/index.html](mio-frontend/index.html) | HTML principale |
| [mio-frontend/src/style.css](mio-frontend/src/style.css) | Stile tema dark |
| [mio-backend/config/packages/nelmio_cors.yaml](mio-backend/config/packages/nelmio_cors.yaml) | Config CORS |

---

**Documentazione Completata - 17 Aprile 2026**