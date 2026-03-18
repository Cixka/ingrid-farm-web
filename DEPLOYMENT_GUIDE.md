# 🚀 Deployment Guide - Kenya Farm E-Commerce

Complete guide to deploy your e-commerce platform to production.

## 📋 Pre-Deployment Checklist

### 1. Environment Setup
- [ ] Production database (PostgreSQL)
- [ ] Production Redis instance
- [ ] Elasticsearch cluster
- [ ] Domain name registered
- [ ] SSL certificates obtained
- [ ] M-Pesa production credentials
- [ ] SendGrid account setup
- [ ] Africa's Talking account setup

### 2. Security Review
- [ ] All secrets moved to environment variables
- [ ] JWT secrets are strong and unique
- [ ] Database passwords are strong
- [ ] API rate limits configured
- [ ] CORS origins restricted
- [ ] Input validation in place
- [ ] SQL injection prevention verified

### 3. Performance Optimization
- [ ] Database indexes created
- [ ] Redis caching enabled
- [ ] Image optimization configured
- [ ] CDN setup for static assets
- [ ] Gzip compression enabled

## 🌐 Deployment Options

### Option 1: Cloud Platform (Recommended)

#### AWS Deployment

**Infrastructure:**
```yaml
Services:
  - RDS (PostgreSQL)
  - ElastiCache (Redis)
  - OpenSearch (Elasticsearch)
  - EC2 or ECS (Backend services)
  - S3 (Static assets)
  - CloudFront (CDN)
  - Route 53 (DNS)
  - Certificate Manager (SSL)
```

**Steps:**

1. **Setup RDS PostgreSQL**
```bash
# Create RDS instance
aws rds create-db-instance \
  --db-instance-identifier kenya-farm-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --master-username admin \
  --master-user-password <strong-password> \
  --allocated-storage 20
```

2. **Setup ElastiCache Redis**
```bash
# Create Redis cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id kenya-farm-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1
```

3. **Deploy Backend Services**
```bash
# Build Docker images
docker build -t kenya-farm/gateway ./services/gateway
docker build -t kenya-farm/auth ./services/auth
docker build -t kenya-farm/products ./services/products
# ... repeat for all services

# Push to ECR
aws ecr get-login-password | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com
docker tag kenya-farm/gateway <account>.dkr.ecr.<region>.amazonaws.com/kenya-farm/gateway
docker push <account>.dkr.ecr.<region>.amazonaws.com/kenya-farm/gateway
# ... repeat for all services

# Deploy to ECS
aws ecs create-service --cluster kenya-farm --service-name gateway --task-definition gateway:1
```

4. **Deploy Frontend to Vercel**
```bash
cd frontend
vercel --prod
```

#### DigitalOcean Deployment

**Infrastructure:**
- Managed PostgreSQL Database
- Managed Redis
- Droplets for backend services
- Spaces for static assets
- Load Balancer

**Steps:**

1. **Create Database**
```bash
doctl databases create kenya-farm-db --engine pg --region nyc1 --size db-s-1vcpu-1gb
```

2. **Create Droplets**
```bash
# Create droplet for each service
doctl compute droplet create gateway \
  --image ubuntu-22-04-x64 \
  --size s-1vcpu-1gb \
  --region nyc1
```

3. **Setup Docker Compose on Droplet**
```bash
# SSH into droplet
ssh root@<droplet-ip>

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Clone repository
git clone <your-repo-url>
cd kenya-farm-ecommerce

# Setup environment variables
cp .env.example .env
nano .env  # Edit with production values

# Start services
docker-compose -f docker-compose.prod.yml up -d
```

### Option 2: VPS Deployment (Budget-Friendly)

**Providers:** Hetzner, Linode, Vultr

**Single Server Setup:**

1. **Server Specifications (Minimum)**
- 4 CPU cores
- 8GB RAM
- 80GB SSD
- Ubuntu 22.04 LTS

2. **Initial Setup**
```bash
# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install docker-compose -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Setup firewall
ufw allow 22
ufw allow 80
ufw allow 443
ufw enable
```

3. **Deploy Application**
```bash
# Clone repository
git clone <your-repo-url>
cd kenya-farm-ecommerce

# Setup environment
cp .env.example .env
nano .env  # Configure production values

# Start infrastructure
docker-compose up -d

# Install dependencies
npm install

# Build services
npm run build

# Start services with PM2
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

4. **Setup Nginx Reverse Proxy**
```bash
# Install Nginx
apt install nginx -y

# Configure Nginx
nano /etc/nginx/sites-available/kenya-farm
```

```nginx
# API Gateway
server {
    listen 80;
    server_name api.kenyafarm.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend
server {
    listen 80;
    server_name kenyafarm.com www.kenyafarm.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
ln -s /etc/nginx/sites-available/kenya-farm /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

5. **Setup SSL with Let's Encrypt**
```bash
# Install Certbot
apt install certbot python3-certbot-nginx -y

# Obtain certificates
certbot --nginx -d kenyafarm.com -d www.kenyafarm.com -d api.kenyafarm.com

# Auto-renewal
certbot renew --dry-run
```

## 🔧 Production Configuration

### Environment Variables

Create `.env` files for each service with production values:

**services/gateway/.env**
```env
PORT=3000
NODE_ENV=production
JWT_SECRET=<strong-random-secret-64-chars>
REDIS_URL=redis://production-redis:6379
AUTH_SERVICE_URL=http://auth:3001
PRODUCTS_SERVICE_URL=http://products:3002
# ... other services
CORS_ORIGIN=https://kenyafarm.com,https://www.kenyafarm.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**services/auth/.env**
```env
PORT=3001
NODE_ENV=production
DATABASE_URL=postgresql://user:password@production-db:5432/ecommerce_db
REDIS_URL=redis://production-redis:6379
JWT_SECRET=<same-as-gateway>
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d
```

**services/payments/.env**
```env
PORT=3006
NODE_ENV=production
DATABASE_URL=postgresql://user:password@production-db:5432/ecommerce_db
MPESA_CONSUMER_KEY=<production-key>
MPESA_CONSUMER_SECRET=<production-secret>
MPESA_SHORTCODE=<production-shortcode>
MPESA_PASSKEY=<production-passkey>
MPESA_CALLBACK_URL=https://api.kenyafarm.com/api/webhooks/mpesa
MPESA_API_URL=https://api.safaricom.co.ke
```

**frontend/.env.production**
```env
NEXT_PUBLIC_API_URL=https://api.kenyafarm.com
NEXT_PUBLIC_SITE_NAME=Kenya Farm E-Commerce
NEXT_PUBLIC_DEFAULT_LANGUAGE=en
```

### Database Migration

```bash
# Backup existing data (if any)
pg_dump -h localhost -U ecommerce ecommerce_db > backup.sql

# Run migrations on production
cd services/auth
npm run migrate

cd ../products
npm run migrate

# ... repeat for all services
```

### Seed Production Data

```bash
# Seed products
cd scripts
npm run seed

# Create admin user
cd ../services/auth
npm run create-admin
```

## 📊 Monitoring & Logging

### Setup Monitoring

**Option 1: PM2 Monitoring**
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

**Option 2: DataDog**
```bash
# Install DataDog agent
DD_API_KEY=<your-key> DD_SITE="datadoghq.com" bash -c "$(curl -L https://s3.amazonaws.com/dd-agent/scripts/install_script.sh)"
```

**Option 3: New Relic**
```bash
npm install newrelic --save
# Add to each service's index.ts
require('newrelic');
```

### Logging

**Centralized Logging with ELK Stack:**

```yaml
# docker-compose.logging.yml
version: '3.8'
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    environment:
      - discovery.type=single-node
    ports:
      - "9200:9200"

  logstash:
    image: docker.elastic.co/logstash/logstash:8.11.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
    ports:
      - "5000:5000"

  kibana:
    image: docker.elastic.co/kibana/kibana:8.11.0
    ports:
      - "5601:5601"
```

## 🔒 Security Hardening

### 1. Server Security
```bash
# Disable root login
nano /etc/ssh/sshd_config
# Set: PermitRootLogin no

# Setup fail2ban
apt install fail2ban -y
systemctl enable fail2ban
systemctl start fail2ban

# Regular updates
apt install unattended-upgrades -y
dpkg-reconfigure -plow unattended-upgrades
```

### 2. Application Security
- Enable HTTPS only
- Set secure cookie flags
- Implement rate limiting
- Use helmet.js for security headers
- Sanitize all inputs
- Use prepared statements for SQL

### 3. Database Security
- Use strong passwords
- Restrict network access
- Enable SSL connections
- Regular backups
- Audit logging

## 📈 Performance Optimization

### 1. Database Optimization
```sql
-- Create indexes
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);

-- Analyze tables
ANALYZE products;
ANALYZE orders;
ANALYZE users;
```

### 2. Redis Caching
```typescript
// Cache frequently accessed data
- Product listings (1 hour TTL)
- Category tree (24 hours TTL)
- User sessions (7 days TTL)
```

### 3. CDN Setup
- Use CloudFlare or AWS CloudFront
- Cache static assets
- Enable image optimization
- Use WebP format for images

## 🔄 CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install
      
      - name: Run tests
        run: npm test
      
      - name: Build services
        run: npm run build
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /var/www/kenya-farm
            git pull origin main
            npm install
            npm run build
            pm2 restart all
```

## 🆘 Troubleshooting

### Common Issues

**1. Service won't start**
```bash
# Check logs
pm2 logs <service-name>

# Check port availability
netstat -tulpn | grep <port>

# Check environment variables
pm2 env <service-id>
```

**2. Database connection failed**
```bash
# Test connection
psql -h <host> -U <user> -d <database>

# Check firewall
ufw status
```

**3. M-Pesa webhook not working**
```bash
# Verify callback URL is accessible
curl https://api.kenyafarm.com/api/webhooks/mpesa

# Check webhook logs
tail -f /var/log/nginx/access.log | grep mpesa
```

## 📞 Support

For deployment assistance:
- Email: support@kenyafarm.com
- Documentation: https://docs.kenyafarm.com
- Community: https://community.kenyafarm.com

## ✅ Post-Deployment Checklist

- [ ] All services running
- [ ] Database accessible
- [ ] Redis connected
- [ ] Elasticsearch indexed
- [ ] SSL certificates valid
- [ ] M-Pesa webhooks working
- [ ] Email notifications sending
- [ ] SMS notifications sending
- [ ] Frontend accessible
- [ ] API Gateway responding
- [ ] Monitoring active
- [ ] Backups configured
- [ ] Domain DNS configured
- [ ] Load testing completed
- [ ] Security scan passed

---

**Congratulations! Your Kenya Farm E-Commerce platform is now live! 🎉**
