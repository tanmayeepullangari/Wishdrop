# WishDrop 💧

> **Save it. Watch it. Buy it when the price drops.**

WishDrop is a smart wishlist and price-tracking platform that helps users decide WHICH products deserve attention based on need, priority, urgency, price movement, target price, and how long the product has been sitting in the wishlist.

## Tech Stack

**Frontend:** React + Vite + Tailwind CSS + React Router + Axios + Recharts  
**Backend:** Node.js + Express.js + JWT + bcryptjs + node-cron  
**Database:** PostgreSQL + Prisma ORM  
**APIs:** eBay Browse API (production), Mock adapter (development)

## Project Structure

```
wishdrop/
├── frontend/          # React + Vite app
└── backend/           # Node.js + Express API
    ├── src/
    │   ├── controllers/
    │   ├── routes/
    │   ├── services/
    │   ├── middleware/
    │   ├── adapters/
    │   ├── jobs/
    │   └── utils/
    └── prisma/
```

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- eBay Developer API credentials (optional, mock mode available)

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
PORT=5000
EBAY_CLIENT_ID=your-ebay-client-id
EBAY_CLIENT_SECRET=your-ebay-client-secret
EBAY_ENVIRONMENT=sandbox  # or production
USE_MOCK_ADAPTER=true     # set to false to use real APIs
PRICE_CHECK_INTERVAL_HOURS=6
DROP_THRESHOLD_PERCENT=10
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## Features

- 🔐 JWT Authentication
- 📋 Smart Wishlist with WishDrop Score
- 💰 Price Tracking via official APIs
- 📊 Price History Charts
- 🎯 Target Price Alerts
- 📱 Responsive Design
- 🔔 In-app Notifications
- 📦 Archive & Purchase Tracking
- ⏰ Deadline/Urgency Management
- 💤 Stale Item Detection
