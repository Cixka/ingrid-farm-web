# Kenya Farm E-Commerce Frontend

Modern Next.js frontend for the Kenya Farm E-Commerce platform with multilingual support.

## Features

- 🌐 Multilingual support (English, Swahili, Mandarin)
- 🛒 Shopping cart with real-time updates
- 🔍 Product search and filtering
- 💳 M-Pesa payment integration
- 📱 Mobile-responsive design
- 🎨 Modern UI with Tailwind CSS
- ⚡ Fast performance with Next.js 14

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **HTTP Client:** Axios
- **UI Components:** Custom components with Lucide icons
- **Notifications:** React Hot Toast

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Backend services running (API Gateway on port 3000)

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Update .env.local with your API URL
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Development

```bash
# Start development server
npm run dev
```

The app will be available at http://localhost:3001

### Build for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## Project Structure

```
frontend/
├── src/
│   ├── app/                 # Next.js app router pages
│   │   ├── page.tsx        # Home page
│   │   ├── products/       # Products pages
│   │   ├── login/          # Login page
│   │   ├── register/       # Register page
│   │   └── layout.tsx      # Root layout
│   ├── components/         # React components
│   │   ├── layout/         # Layout components (Header, Footer)
│   │   ├── home/           # Home page components
│   │   └── products/       # Product components
│   └── lib/                # Utilities and configurations
│       ├── api.ts          # API client
│       ├── store.ts        # Zustand stores
│       └── utils.ts        # Helper functions
├── public/                 # Static assets
└── package.json
```

## Available Pages

- `/` - Home page with featured products
- `/products` - All products with filters
- `/products/[id]` - Product detail page
- `/cart` - Shopping cart
- `/checkout` - Checkout process
- `/login` - User login
- `/register` - User registration
- `/profile` - User profile
- `/orders` - Order history
- `/orders/[id]` - Order details

## Language Support

The app supports three languages:
- **English (en)** - Default
- **Swahili (sw)** - Kiswahili
- **Mandarin (zh)** - 中文

Users can switch languages using the globe icon in the header.

## API Integration

The frontend connects to the backend API Gateway at `http://localhost:3000` by default.

All API calls are handled through the `src/lib/api.ts` file which includes:
- Authentication (login, register, profile)
- Products (browse, search, filter)
- Cart (add, update, remove items)
- Orders (create, view, track)
- Payments (M-Pesa integration)

## State Management

The app uses Zustand for state management with three main stores:

1. **Auth Store** - User authentication state
2. **Cart Store** - Shopping cart state
3. **Language Store** - Current language preference

## Styling

The app uses Tailwind CSS with a custom configuration:
- Primary color: Green (farm theme)
- Responsive breakpoints
- Custom utility classes
- Dark mode support (optional)

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME=Kenya Farm E-Commerce
NEXT_PUBLIC_DEFAULT_LANGUAGE=en
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Docker

```bash
# Build Docker image
docker build -t kenya-farm-frontend .

# Run container
docker run -p 3001:3001 kenya-farm-frontend
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT License - see LICENSE file for details
