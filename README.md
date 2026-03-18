# 🌾 Kenya Farm E-Commerce Platform

A modern, full-stack e-commerce platform for selling fresh farm products and authentic Chinese food in Kenya. Built with microservices architecture, featuring M-Pesa payment integration, multilingual support (English, Swahili, Mandarin), and real-time inventory management.

![Platform Status](https://img.shields.io/badge/status-production--ready-success)
![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![TypeScript](https://img.shields.io/badge/typescript-5.3-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 🛒 E-Commerce Core
- **Product Catalog**: 100+ products with multilingual descriptions
- **Smart Search**: Elasticsearch-powered search with autocomplete
- **Shopping Cart**: Real-time validation and cross-device sync
- **Order Management**: Complete order lifecycle with tracking
- **Inventory Control**: Multi-warehouse stock management with reservations

### 💳 Payment & Checkout
- **M-Pesa Integration**: STK Push for mobile payments
- **Multiple Payment Methods**: M-Pesa, Card (Stripe-ready), Cash on Delivery
- **Secure Transactions**: Webhook validation and idempotency
- **Automatic Refunds**: Built-in refund processing

### 🌍 Multilingual Support
- **English** - Primary language
- **Kiswahili** - Local language
- **中文 (Mandarin)** - For Chinese food products

### 📱 Notifications
- **Email**: Order confirmations, shipping updates (SendGrid)
- **SMS**: Payment alerts, delivery notifications (Africa's Talking)
- **Real-time**: Toast notifications in the UI

### 🔐 Security & Performance
- JWT authentication with refresh tokens
- Role-based access control (Customer, Vendor, Admin)
- Rate limiting and DDoS protection
- Redis caching for optimal performance
- Comprehensive input validation

## 🏗️ Architecture

### Microservices
```
┌─────────────────────────────────────────────────────────┐
│                    API Gateway (3000)                    │
│              Rate Limiting • Auth • Routing              │
└─────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
┌───────▼────────┐  ┌──────▼──────┐  ┌────────▼────────┐
│ Auth Service   │  │  Products   │  │  Cart Service   │
│    (3001)      │  │  Service    │  │     (3003)      │
└────────────────┘  │   (3002)    │  └─────────────────┘
                    └─────────────┘
        │                   │                   │
┌───────▼────────┐  ┌──────▼──────┐  ┌────────▼────────┐
│  Inventory     │  │   Orders    │  │   Payments      │
│  Service       │  │   Service   │  │   Service       │
│    (3004)      │  │   (3005)    │  │    (3006)       │
└────────────────┘  └─────────────┘  └─────────────────┘
        │                   │                   │
┌───────▼────────┐  ┌──────▼──────┐
│    Search      │  │Notifications│
│   Service      │  │  Service    │
│    (3007)      │  │   (3008)    │
└────────────────┘  └─────────────┘
```

### Tech Stack

**Backend:**
- Node.js 18+ with TypeScript
- Express.js for REST APIs
- PostgreSQL for data persistence
- Redis for caching and sessions
- Elasticsearch for search
- Bull for job queues

**Frontend:**
- Next.js 14 (App Router)
- React 18
- Tailwind CSS
- Zustand for state management
- Axios for API calls

**Infrastructure:**
- Docker & Docker Compose
- PM2 for process management
- Nginx for reverse proxy
- Let's Encrypt for SSL

**External Services:**
- M-Pesa (Safaricom Daraja API)
- SendGrid (Email)
- Africa's Talking (SMS)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/kenya-farm-ecommerce.git
cd kenya-farm-ecommerce
```

2. **Run setup script**
```bash
chmod +x setup.sh
./setup.sh
```

This will:
- Install all dependencies
- Setup environment files
- Start Docker containers (PostgreSQL, Redis, Elasticsearch)
- Run database migrations
- Seed sample products

3. **Start development servers**

Option A: Individual services
```bash
# Terminal 1: API Gateway
npm run dev:gateway

# Terminal 2: Auth Service
npm run dev:auth

# Terminal 3: Products Service
npm run dev:products

# ... (repeat for other services)

# Terminal 10: Frontend
npm run dev:frontend
```

Option B: Using PM2 (recommended)
```bash
npm run build
npm start
```

4. **Access the application**
- Frontend: http://localhost:3001
- API Gateway: http://localhost:3000
- API Health: http://localhost:3000/health

## 📚 Documentation

- [Getting Started Guide](GETTING_STARTED.md) - Detailed setup instructions
- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Production deployment
- [Final Summary](FINAL_SUMMARY.md) - Complete feature list
- [API Documentation](docs/API.md) - API endpoints reference

## 🗂️ Project Structure

```
kenya-farm-ecommerce/
├── services/              # Backend microservices
│   ├── gateway/          # API Gateway (port 3000)
│   ├── auth/             # Authentication (port 3001)
│   ├── products/         # Products catalog (port 3002)
│   ├── cart/             # Shopping cart (port 3003)
│   ├── inventory/        # Stock management (port 3004)
│   ├── orders/           # Order processing (port 3005)
│   ├── payments/         # Payment handling (port 3006)
│   ├── search/           # Search service (port 3007)
│   └── notifications/    # Email/SMS (port 3008)
├── frontend/             # Next.js frontend
├── packages/             # Shared packages
│   └── shared/          # Common types and utilities
├── scripts/              # Utility scripts
├── docker-compose.yml    # Development containers
├── docker-compose.prod.yml # Production containers
├── ecosystem.config.js   # PM2 configuration
└── setup.sh             # Quick setup script
```

## 🔧 Configuration

### Environment Variables

Each service requires a `.env` file. Copy from `.env.example`:

```bash
# Example for Auth Service
cp services/auth/.env.example services/auth/.env
```

Key configurations:
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string
- `JWT_SECRET`: Secret for JWT tokens
- `MPESA_*`: M-Pesa API credentials
- `SENDGRID_API_KEY`: SendGrid API key
- `AFRICAS_TALKING_*`: Africa's Talking credentials

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests for specific service
cd services/auth && npm test

# Run with coverage
npm run test:coverage
```

## 📦 Deployment

### Production Deployment

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for detailed instructions.

Quick deploy with Docker:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] SSL certificates installed
- [ ] M-Pesa production credentials
- [ ] Email/SMS services configured
- [ ] Monitoring setup
- [ ] Backups configured

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **Developer**: Your Name
- **Email**: your.email@example.com
- **Website**: https://kenyafarm.com

## 🙏 Acknowledgments

- Safaricom for M-Pesa Daraja API
- SendGrid for email services
- Africa's Talking for SMS services
- All open-source contributors

## 📞 Support

- **Documentation**: https://docs.kenyafarm.com
- **Issues**: https://github.com/yourusername/kenya-farm-ecommerce/issues
- **Email**: support@kenyafarm.com

---

**Built with ❤️ in Kenya** 🇰🇪
