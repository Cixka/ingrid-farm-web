# Getting Started - Kenya Farm E-Commerce Platform

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+ installed
- Docker and Docker Compose installed
- Git installed

### Step 1: Start Infrastructure

```bash
# Start PostgreSQL, Redis, and Elasticsearch
docker-compose up -d

# Verify containers are running
docker ps
```

### Step 2: Install Dependencies

```bash
# Install all dependencies
npm install

# Install script dependencies
cd scripts && npm install && cd ..
```

### Step 3: Configure Environment Variables

Each service needs a `.env` file. Copy the examples:

```bash
# Auth Service
cp services/auth/.env.example services/auth/.env

# Products Service
cp services/products/.env.example services/products/.env

# Cart Service
cp services/cart/.env.example services/cart/.env

# Inventory Service
cp services/inventory/.env.example services/inventory/.env

# Orders Service
cp services/orders/.env.example services/orders/.env

# Payments Service
cp services/payments/.env.example services/payments/.env
```

**Important:** Update the JWT_SECRET in all `.env` files to the same secure value.

### Step 4: Initialize Databases

The databases will be automatically initialized when you start each service for the first time.

### Step 5: Seed Test Products

```bash
# Run the seed script
cd scripts
npm run seed
```

This will add 14 sample products:
- 3 Vegetables (Tomatoes, Sukuma Wiki, Carrots)
- 2 Fruits (Bananas, Avocados)
- 2 Grains (Maize Flour, Rice)
- 3 Chinese Sauces (Soy Sauce, Oyster Sauce, Chili Oil)
- 2 Chinese Noodles (Instant Noodles, Rice Noodles)
- 2 Spices (Ginger, Garlic)

### Step 6: Start Services

```bash
# Start all services in development mode
npm run dev

# Or start individual services
cd services/auth && npm run dev
cd services/products && npm run dev
cd services/cart && npm run dev
cd services/inventory && npm run dev
cd services/orders && npm run dev
cd services/payments && npm run dev
```

Services will be available at:
- Auth Service: http://localhost:3001
- Products Service: http://localhost:3002
- Cart Service: http://localhost:3003
- Inventory Service: http://localhost:3004
- Orders Service: http://localhost:3005
- Payments Service: http://localhost:3006

## 🧪 Testing the API

### 1. Register a User

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#",
    "phone": "+254712345678",
    "first_name": "John",
    "last_name": "Doe",
    "preferred_language": "en"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#"
  }'
```

Save the `accessToken` from the response.

### 3. Get Products

```bash
curl http://localhost:3002/api/products?lang=en
```

### 4. Get Featured Products

```bash
curl http://localhost:3002/api/products/featured?limit=5
```

### 5. Add to Cart

```bash
curl -X POST http://localhost:3003/api/cart/items \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "product_id": "PRODUCT_ID_FROM_STEP_3",
    "quantity": 2
  }'
```

### 6. View Cart

```bash
curl http://localhost:3003/api/cart \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 7. Create Order

```bash
curl -X POST http://localhost:3005/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "delivery_address": {
      "street": "123 Kimathi Street",
      "city": "Nairobi",
      "county": "Nairobi",
      "postal_code": "00100",
      "country": "Kenya",
      "phone": "+254712345678"
    },
    "payment_method": "mpesa",
    "delivery_instructions": "Call on arrival"
  }'
```

## 📊 Database Access

### PostgreSQL

```bash
# Connect to database
docker exec -it kenya-ecommerce-postgres psql -U ecommerce -d ecommerce_db

# View products
SELECT sku, name_en, price, stock_quantity FROM products;

# View orders
SELECT order_number, status, total FROM orders;
```

### Redis

```bash
# Connect to Redis
docker exec -it kenya-ecommerce-redis redis-cli

# View all keys
KEYS *

# View cart data
GET cart:USER_ID
```

## 🔧 Troubleshooting

### Services won't start
- Check if ports 3001-3006 are available
- Verify Docker containers are running: `docker ps`
- Check service logs: `docker logs kenya-ecommerce-postgres`

### Database connection errors
- Ensure PostgreSQL container is running
- Check DATABASE_URL in .env files
- Wait a few seconds for PostgreSQL to fully start

### Products not showing
- Run the seed script: `cd scripts && npm run seed`
- Check if products table exists: Connect to PostgreSQL and run `\dt`

### M-Pesa not working
- You need real M-Pesa credentials from Safaricom Daraja
- For testing, use sandbox credentials
- Ensure callback URL is publicly accessible (use ngrok for local testing)

## 📚 Next Steps

1. **Test the complete flow**: Register → Browse → Add to Cart → Checkout → Pay
2. **Add more products**: Use the Products API or modify the seed script
3. **Configure M-Pesa**: Get credentials from Safaricom Daraja
4. **Set up monitoring**: Add logging and error tracking
5. **Deploy to production**: Use AWS, GCP, or Azure

## 🎯 Available Features

✅ User registration and authentication
✅ Product browsing with filters
✅ Shopping cart management
✅ Order creation and tracking
✅ Inventory management
✅ M-Pesa payment integration
✅ Multi-language support (EN, SW, ZH)
✅ PDF invoice generation

## 📞 Support

For issues or questions:
1. Check the logs: `docker logs CONTAINER_NAME`
2. Review the API documentation in each service
3. Check the database for data consistency

---

**Happy coding! 🚀**
