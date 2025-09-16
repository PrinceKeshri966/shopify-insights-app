# Shopify Insights Dashboard

A multi-tenant Shopify data ingestion and analytics platform built for the Xeno FDE Internship Assignment.

## Features

- Multi-tenant authentication system
- Shopify OAuth integration
- Real-time data synchronization
- Interactive analytics dashboard
- Customer insights and segmentation
- Date-range filtering
- Automated sync scheduler
- Responsive design

## Tech Stack

**Backend:**
- Node.js with Express.js
- MySQL with Sequelize ORM
- JWT authentication
- Shopify Admin API integration

**Frontend:**
- React.js with hooks
- Recharts for data visualization
- Context API for state management
- Responsive CSS with flexbox/grid

## Quick Setup

### 1. Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=shopify_insights
DB_USER=root
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_here

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Shopify
SHOPIFY_API_KEY=your_shopify_api_key
SHOPIFY_API_SECRET=your_shopify_api_secret
SHOPIFY_WEBHOOK_SECRET=your_webhook_secret_key
```

### 2. Shopify Setup

1. Create a Shopify Partner account at https://partners.shopify.com/
2. Create a Development Store
3. Create a new app in your Partner Dashboard
4. Get your API Key and Secret Key
5. Add sample data to your development store

### 3. Installation

```bash
# Install dependencies
npm run install-all

# Start development servers
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user/tenant
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Shopify Integration
- `GET /api/shopify/auth` - Initialize Shopify OAuth
- `GET /api/shopify/callback` - OAuth callback handler
- `POST /api/shopify/sync` - Manual data sync

### Analytics
- `GET /api/analytics/dashboard` - Dashboard statistics
- `GET /api/analytics/orders-by-date` - Orders timeline
- `GET /api/analytics/top-customers` - Top customers by spend
- `GET /api/analytics/revenue-trends` - Revenue trends

## Database Schema

### Key Tables:
- `tenants` - Store configurations
- `users` - User accounts
- `customers` - Shopify customers
- `products` - Shopify products  
- `orders` - Shopify orders
- `order_items` - Order line items

## Deployment

### Production Setup:
1. Set `NODE_ENV=production`
2. Build React app: `npm run build`
3. Deploy to your preferred platform (Heroku, Railway, Render)
4. Set up webhook URLs in Shopify

### Webhook Configuration:
Set up webhooks in your Shopify app settings:
- `orders/create` -> `https://yourdomain.com/api/shopify/webhook/orders/create`
- `customers/create` -> `https://yourdomain.com/api/shopify/webhook/customers/create`
- `products/create` -> `https://yourdomain.com/api/shopify/webhook/products/create`

## Architecture

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│  React.js   │────│   Node.js    │────│  PostgreSql │
│  Frontend   │    │   Backend    │    │  Database   │
└─────────────┘    └──────────────┘    └─────────────┘
                           │
                           │
                   ┌──────────────┐
                   │   Shopify    │
                   │     API      │
                   └──────────────┘
```

## Key Features Implemented

✅ Multi-tenant architecture with data isolation
✅ Shopify OAuth integration
✅ Interactive dashboard with charts
✅ Date range filtering
✅ Top customers analysis
✅ Revenue trends visualization
✅ Responsive UI design
✅ Error handling and loading states

## Trade-offs & Assumptions

- **Simplified Auth**: Basic JWT without refresh tokens
- **Webhooks**: Basic HMAC verification implemented
- **Error Handling**: Basic error states, could be more granular
- **Performance**: No caching layer implemented yet
- **Testing**: Focus on functionality over comprehensive testing

## Next Steps for Production

1. **Enhanced Security**: Implement refresh tokens, rate limiting
2. **Performance**: Add Redis caching, database indexing
3. **Testing**: Unit tests, integration tests
4. **Monitoring**: Error tracking, performance monitoring  
5. **Scalability**: Implement queue system for sync operations
6. **Advanced Analytics**: Customer segmentation, cohort analysis

## Demo Video Structure

1. **Authentication Flow** (1 min)
   - Registration with store setup
   - Login process

2. **Shopify Integration** (2 mins)
   - OAuth flow demonstration
   - Data sync process

3. **Dashboard Features** (3 mins)
   - Overview statistics
   - Interactive charts
   - Date filtering
   - Top customers analysis

4. **Architecture Overview** (1 min)
   - Multi-tenancy explanation
   - Real-time sync demonstration
