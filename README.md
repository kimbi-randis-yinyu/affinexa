# AffiliPro — Plateforme d'Affiliation & Abonnements

## Stack
- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Node.js + Express.js
- **Base de données**: MongoDB (Mongoose)
- **Auth**: JWT
- **Paiements**: Stripe

## Installation
```bash
npm install
cp .env.example .env
# Remplis les variables dans .env
npm run dev
```

## Structure
```
affilipr/
├── backend/
│   ├── config/        # DB, JWT config
│   ├── controllers/   # Logique métier
│   ├── middlewares/   # Auth, Admin, Errors
│   ├── models/        # Schémas MongoDB
│   ├── routes/        # Endpoints API
│   └── utils/         # Helpers
└── frontend/
    ├── css/           # Styles
    ├── js/            # Scripts
    └── pages/         # Pages HTML
```

## API Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Inscription |
| POST | /api/auth/login | Connexion |
| GET | /api/products | Liste produits |
| GET | /api/subscriptions | Liste abonnements |
| GET | /api/affiliate/track/:code | Tracking clic affilié |
| POST | /api/orders | Créer commande |
| GET | /api/commissions | Mes commissions |
| POST | /api/payment/checkout | Session Stripe |
