# Design Document: Kenya Farm & Chinese Food E-Commerce Platform

## Overview

This design outlines a modern, professional e-commerce platform tailored for the Kenyan market, specializing in farm products and Chinese food groceries. The platform supports 100+ products across multiple categories, providing a sophisticated shopping experience with features including real-time inventory management, mobile-first responsive design, multiple payment options (M-Pesa integration), multi-language support (English, Swahili, Mandarin), and delivery tracking. The architecture emphasizes scalability, performance, and user experience to compete with international e-commerce standards while addressing local market needs.

The system follows a microservices architecture with separate services for product catalog, user management, order processing, payment integration, and inventory management. This separation enables independent scaling of high-traffic components and facilitates future expansion into new product categories or geographic regions.

## Architecture

```mermaid
graph TD
    Client[Web/Mobile Client] --> CDN[CDN/Edge Cache]
    CDN --> LB[Load Balancer]
    LB --> API[API Gateway]
    
    API --> Auth[Auth Service]
    API --> Product[Product Service]
    API --> Cart[Cart Service]
    API --> Order[Order Service]
    API --> Payment[Payment Service]
    API --> Inventory[Inventory Service]
    API --> Search[Search Service]
    
    Auth --> UserDB[(User Database)]
    Product --> ProductDB[(Product Database)]
    Cart --> Cache[(Redis Cache)]
    Order --> OrderDB[(Order Database)]
    Payment --> PaymentGW[Payment Gateway<br/>M-Pesa/Card]
    Inventory --> InventoryDB[(Inventory Database)]
    Search --> SearchEngine[Elasticsearch]
    
    Product --> ImageStore[Image Storage<br/>CDN]
    Order --> NotificationQ[Notification Queue]
    NotificationQ --> Email[Email Service]
    NotificationQ --> SMS[SMS Service]
```


## Main Workflows

### Customer Purchase Flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant UI as Web/Mobile UI
    participant API as API Gateway
    participant PS as Product Service
    participant CS as Cart Service
    participant OS as Order Service
    participant PayS as Payment Service
    participant NS as Notification Service
    
    C->>UI: Browse products
    UI->>API: GET /products?category=farm
    API->>PS: Fetch products
    PS-->>API: Product list with prices
    API-->>UI: Display products
    
    C->>UI: Add to cart
    UI->>API: POST /cart/items
    API->>CS: Add item to cart
    CS-->>API: Cart updated
    API-->>UI: Show cart count
    
    C->>UI: Proceed to checkout
    UI->>API: POST /orders
    API->>OS: Create order
    OS->>PayS: Initialize payment
    PayS-->>OS: Payment link/USSD
    OS-->>API: Order created
    API-->>UI: Show payment options
    
    C->>UI: Complete M-Pesa payment
    UI->>API: Confirm payment
    API->>PayS: Verify payment
    PayS-->>API: Payment confirmed
    API->>OS: Update order status
    OS->>NS: Send confirmation
    NS-->>C: SMS + Email confirmation
```

### Inventory Management Flow

```mermaid
sequenceDiagram
    participant V as Vendor/Admin
    participant UI as Admin Dashboard
    participant API as API Gateway
    participant IS as Inventory Service
    participant PS as Product Service
    participant NS as Notification Service
    
    V->>UI: Update stock levels
    UI->>API: PUT /inventory/{productId}
    API->>IS: Update inventory
    IS->>PS: Check if low stock
    
    alt Stock below threshold
        PS->>NS: Trigger low stock alert
        NS-->>V: Send alert notification
    end
    
    IS-->>API: Inventory updated
    API-->>UI: Confirm update
```


## Components and Interfaces

### Component 1: Product Service

**Purpose**: Manages product catalog, categories, pricing, and product information for both farm products and Chinese food items.

**Interface**:
```pascal
INTERFACE ProductService
  PROCEDURE getProducts(filters, pagination)
  PROCEDURE getProductById(productId)
  PROCEDURE searchProducts(query, filters)
  PROCEDURE createProduct(productData)
  PROCEDURE updateProduct(productId, productData)
  PROCEDURE deleteProduct(productId)
  PROCEDURE getCategories()
  PROCEDURE getFeaturedProducts(limit)
END INTERFACE
```

**Responsibilities**:
- Maintain product catalog with multilingual support
- Handle product categorization (Farm Products, Chinese Food, subcategories)
- Manage product images and media
- Support advanced filtering (price range, category, availability, origin)
- Provide product recommendations based on browsing history
- Handle product variants (size, weight, packaging)

### Component 2: Cart Service

**Purpose**: Manages shopping cart operations with session persistence and real-time price calculations.

**Interface**:
```pascal
INTERFACE CartService
  PROCEDURE addToCart(userId, productId, quantity)
  PROCEDURE removeFromCart(userId, cartItemId)
  PROCEDURE updateQuantity(userId, cartItemId, quantity)
  PROCEDURE getCart(userId)
  PROCEDURE clearCart(userId)
  PROCEDURE validateCart(userId)
  PROCEDURE applyDiscount(userId, couponCode)
END INTERFACE
```

**Responsibilities**:
- Maintain cart state in Redis for fast access
- Calculate totals including taxes and delivery fees
- Validate product availability before checkout
- Handle cart expiration for guest users
- Apply promotional codes and discounts
- Sync cart across devices for logged-in users

### Component 3: Order Service

**Purpose**: Handles order creation, processing, tracking, and fulfillment workflow.

**Interface**:
```pascal
INTERFACE OrderService
  PROCEDURE createOrder(userId, cartId, deliveryInfo, paymentMethod)
  PROCEDURE getOrder(orderId)
  PROCEDURE getUserOrders(userId, pagination)
  PROCEDURE updateOrderStatus(orderId, status)
  PROCEDURE cancelOrder(orderId, reason)
  PROCEDURE trackOrder(orderId)
  PROCEDURE generateInvoice(orderId)
END INTERFACE
```

**Responsibilities**:
- Create orders from validated carts
- Manage order lifecycle (pending, confirmed, processing, shipped, delivered, cancelled)
- Coordinate with payment and inventory services
- Generate order confirmations and invoices
- Handle order modifications and cancellations
- Provide delivery tracking integration


### Component 4: Payment Service

**Purpose**: Integrates with multiple payment providers including M-Pesa, card payments, and cash on delivery.

**Interface**:
```pascal
INTERFACE PaymentService
  PROCEDURE initializePayment(orderId, amount, method)
  PROCEDURE verifyPayment(transactionId)
  PROCEDURE processRefund(orderId, amount, reason)
  PROCEDURE getPaymentStatus(transactionId)
  PROCEDURE handleWebhook(provider, payload)
  PROCEDURE getSupportedMethods(userId, location)
END INTERFACE
```

**Responsibilities**:
- Integrate with M-Pesa STK Push for mobile payments
- Support credit/debit card payments via payment gateway
- Handle cash on delivery option
- Process payment webhooks and callbacks
- Manage refunds and payment disputes
- Ensure PCI compliance for card transactions
- Handle currency conversion if needed

### Component 5: Inventory Service

**Purpose**: Tracks stock levels, manages inventory across multiple warehouses, and triggers restock alerts.

**Interface**:
```pascal
INTERFACE InventoryService
  PROCEDURE checkAvailability(productId, quantity)
  PROCEDURE reserveStock(productId, quantity, orderId)
  PROCEDURE releaseStock(productId, quantity, orderId)
  PROCEDURE updateStock(productId, quantity, operation)
  PROCEDURE getStockLevel(productId)
  PROCEDURE getLowStockProducts(threshold)
  PROCEDURE transferStock(productId, fromWarehouse, toWarehouse, quantity)
END INTERFACE
```

**Responsibilities**:
- Real-time inventory tracking
- Stock reservation during checkout process
- Automatic stock release on order cancellation
- Multi-warehouse inventory management
- Low stock alerts and notifications
- Inventory audit trail
- Prevent overselling through atomic operations

### Component 6: Authentication Service

**Purpose**: Manages user authentication, authorization, and session management.

**Interface**:
```pascal
INTERFACE AuthService
  PROCEDURE register(email, password, phone, userData)
  PROCEDURE login(email, password)
  PROCEDURE loginWithPhone(phone, otp)
  PROCEDURE logout(userId, sessionId)
  PROCEDURE refreshToken(refreshToken)
  PROCEDURE resetPassword(email)
  PROCEDURE verifyOTP(phone, otp)
  PROCEDURE getUserProfile(userId)
  PROCEDURE updateProfile(userId, profileData)
END INTERFACE
```

**Responsibilities**:
- User registration with email/phone verification
- Secure authentication with JWT tokens
- OTP-based login for mobile users
- Role-based access control (customer, vendor, admin)
- Session management and token refresh
- Password reset functionality
- Social login integration (optional)


### Component 7: Search Service

**Purpose**: Provides fast, relevant product search with filtering, sorting, and autocomplete.

**Interface**:
```pascal
INTERFACE SearchService
  PROCEDURE search(query, filters, sort, pagination)
  PROCEDURE autocomplete(partialQuery, limit)
  PROCEDURE indexProduct(productId, productData)
  PROCEDURE updateIndex(productId, productData)
  PROCEDURE deleteFromIndex(productId)
  PROCEDURE getFacets(query)
  PROCEDURE getSuggestions(query)
END INTERFACE
```

**Responsibilities**:
- Full-text search across product names, descriptions, categories
- Multilingual search support (English, Swahili, Mandarin)
- Autocomplete suggestions
- Faceted search with filters (category, price, rating, availability)
- Search result ranking and relevance scoring
- Search analytics and popular queries tracking

## Data Models

### Model 1: Product

```pascal
STRUCTURE Product
  id: UUID
  sku: String
  name: MultilingualString
  description: MultilingualString
  category: Category
  subcategory: String
  price: Decimal
  currency: String
  images: Array<ImageURL>
  stock_quantity: Integer
  unit: String
  weight: Decimal
  origin: String
  is_featured: Boolean
  is_available: Boolean
  tags: Array<String>
  nutritional_info: NutritionalInfo
  created_at: Timestamp
  updated_at: Timestamp
END STRUCTURE

STRUCTURE MultilingualString
  en: String
  sw: String
  zh: String
END STRUCTURE

STRUCTURE Category
  VARIANT FarmProducts
  VARIANT ChineseFood
  VARIANT Vegetables
  VARIANT Fruits
  VARIANT Grains
  VARIANT Spices
  VARIANT Sauces
  VARIANT Noodles
END STRUCTURE
```

**Validation Rules**:
- SKU must be unique across all products
- Price must be positive decimal with 2 decimal places
- Stock quantity must be non-negative integer
- At least one image is required
- Name and description required in at least English
- Category must be valid enum value


### Model 2: User

```pascal
STRUCTURE User
  id: UUID
  email: String
  phone: String
  password_hash: Hash
  first_name: String
  last_name: String
  role: UserRole
  addresses: Array<Address>
  preferred_language: Language
  created_at: Timestamp
  last_login: Timestamp
  is_verified: Boolean
  is_active: Boolean
END STRUCTURE

STRUCTURE UserRole
  VARIANT Customer
  VARIANT Vendor
  VARIANT Admin
END STRUCTURE

STRUCTURE Address
  id: UUID
  label: String
  street: String
  city: String
  county: String
  postal_code: String
  country: String
  phone: String
  is_default: Boolean
END STRUCTURE

STRUCTURE Language
  VARIANT English
  VARIANT Swahili
  VARIANT Mandarin
END STRUCTURE
```

**Validation Rules**:
- Email must be valid format and unique
- Phone must be valid Kenyan format (+254...)
- Password must meet security requirements (min 8 chars, mixed case, numbers)
- At least one address required for checkout
- Role must be valid enum value

### Model 3: Order

```pascal
STRUCTURE Order
  id: UUID
  order_number: String
  user_id: UUID
  items: Array<OrderItem>
  subtotal: Decimal
  tax: Decimal
  delivery_fee: Decimal
  discount: Decimal
  total: Decimal
  currency: String
  status: OrderStatus
  payment_method: PaymentMethod
  payment_status: PaymentStatus
  delivery_address: Address
  delivery_instructions: String
  tracking_number: String
  created_at: Timestamp
  updated_at: Timestamp
  estimated_delivery: Timestamp
END STRUCTURE

STRUCTURE OrderItem
  product_id: UUID
  product_name: String
  quantity: Integer
  unit_price: Decimal
  total_price: Decimal
  sku: String
END STRUCTURE

STRUCTURE OrderStatus
  VARIANT Pending
  VARIANT Confirmed
  VARIANT Processing
  VARIANT Shipped
  VARIANT Delivered
  VARIANT Cancelled
  VARIANT Refunded
END STRUCTURE

STRUCTURE PaymentMethod
  VARIANT MPesa
  VARIANT Card
  VARIANT CashOnDelivery
END STRUCTURE

STRUCTURE PaymentStatus
  VARIANT Pending
  VARIANT Completed
  VARIANT Failed
  VARIANT Refunded
END STRUCTURE
```

**Validation Rules**:
- Order number must be unique and sequential
- Items array must not be empty
- All prices must be non-negative
- Total must equal subtotal + tax + delivery_fee - discount
- Status transitions must follow valid workflow
- Payment method must be supported in user's location


### Model 4: Cart

```pascal
STRUCTURE Cart
  id: UUID
  user_id: UUID
  items: Array<CartItem>
  subtotal: Decimal
  applied_coupon: Coupon
  discount: Decimal
  expires_at: Timestamp
  created_at: Timestamp
  updated_at: Timestamp
END STRUCTURE

STRUCTURE CartItem
  id: UUID
  product_id: UUID
  product_name: String
  quantity: Integer
  unit_price: Decimal
  total_price: Decimal
  is_available: Boolean
  added_at: Timestamp
END STRUCTURE

STRUCTURE Coupon
  code: String
  discount_type: DiscountType
  discount_value: Decimal
  min_purchase: Decimal
  expires_at: Timestamp
END STRUCTURE

STRUCTURE DiscountType
  VARIANT Percentage
  VARIANT FixedAmount
END STRUCTURE
```

**Validation Rules**:
- Cart must belong to a valid user or session
- Quantity must be positive integer
- Product availability must be checked before checkout
- Coupon must be valid and not expired
- Cart expires after 24 hours of inactivity

### Model 5: Inventory

```pascal
STRUCTURE InventoryRecord
  id: UUID
  product_id: UUID
  warehouse_id: UUID
  quantity: Integer
  reserved_quantity: Integer
  available_quantity: Integer
  reorder_level: Integer
  reorder_quantity: Integer
  last_restocked: Timestamp
  updated_at: Timestamp
END STRUCTURE

STRUCTURE StockReservation
  id: UUID
  product_id: UUID
  order_id: UUID
  quantity: Integer
  reserved_at: Timestamp
  expires_at: Timestamp
  status: ReservationStatus
END STRUCTURE

STRUCTURE ReservationStatus
  VARIANT Active
  VARIANT Released
  VARIANT Fulfilled
END STRUCTURE
```

**Validation Rules**:
- Available quantity = quantity - reserved_quantity
- Quantity must be non-negative
- Reserved quantity cannot exceed total quantity
- Reservations expire after 30 minutes if order not completed
- Reorder level triggers automatic notification


## Algorithmic Pseudocode

### Main Processing Algorithm: Order Creation

```pascal
ALGORITHM createOrder(userId, cartId, deliveryInfo, paymentMethod)
INPUT: userId of type UUID, cartId of type UUID, deliveryInfo of type Address, paymentMethod of type PaymentMethod
OUTPUT: order of type Order

BEGIN
  ASSERT validateUser(userId) = true
  ASSERT validateCart(cartId) = true
  ASSERT validateAddress(deliveryInfo) = true
  
  // Step 1: Retrieve and validate cart
  cart ← getCart(cartId)
  ASSERT cart.items IS NOT EMPTY
  
  // Step 2: Validate inventory availability with loop invariant
  FOR each item IN cart.items DO
    ASSERT allPreviousItemsValidated(cart.items, currentIndex)
    
    available ← checkInventoryAvailability(item.product_id, item.quantity)
    IF available = false THEN
      RETURN Error("Product " + item.product_name + " is out of stock")
    END IF
  END FOR
  
  // Step 3: Reserve inventory atomically
  reservations ← Array<StockReservation>()
  FOR each item IN cart.items DO
    reservation ← reserveStock(item.product_id, item.quantity, generateOrderId())
    IF reservation = null THEN
      // Rollback all previous reservations
      FOR each r IN reservations DO
        releaseStock(r.product_id, r.quantity, r.order_id)
      END FOR
      RETURN Error("Failed to reserve stock for " + item.product_name)
    END IF
    reservations.add(reservation)
  END FOR
  
  // Step 4: Calculate order totals
  subtotal ← calculateSubtotal(cart.items)
  tax ← calculateTax(subtotal, deliveryInfo.county)
  deliveryFee ← calculateDeliveryFee(deliveryInfo, cart.items)
  discount ← calculateDiscount(cart.applied_coupon, subtotal)
  total ← subtotal + tax + deliveryFee - discount
  
  // Step 5: Create order record
  order ← Order{
    id: generateUUID(),
    order_number: generateOrderNumber(),
    user_id: userId,
    items: convertCartItemsToOrderItems(cart.items),
    subtotal: subtotal,
    tax: tax,
    delivery_fee: deliveryFee,
    discount: discount,
    total: total,
    currency: "KES",
    status: OrderStatus.Pending,
    payment_method: paymentMethod,
    payment_status: PaymentStatus.Pending,
    delivery_address: deliveryInfo,
    created_at: now(),
    estimated_delivery: calculateEstimatedDelivery(deliveryInfo)
  }
  
  // Step 6: Persist order
  savedOrder ← saveOrder(order)
  
  // Step 7: Initialize payment
  IF paymentMethod ≠ PaymentMethod.CashOnDelivery THEN
    paymentResult ← initializePayment(savedOrder.id, total, paymentMethod)
    IF paymentResult.success = false THEN
      // Rollback: release reservations and delete order
      FOR each r IN reservations DO
        releaseStock(r.product_id, r.quantity, r.order_id)
      END FOR
      deleteOrder(savedOrder.id)
      RETURN Error("Payment initialization failed")
    END IF
    savedOrder.payment_url ← paymentResult.payment_url
  END IF
  
  // Step 8: Clear cart and send notifications
  clearCart(cartId)
  sendOrderConfirmation(userId, savedOrder)
  
  ASSERT savedOrder.id IS NOT NULL
  ASSERT savedOrder.status = OrderStatus.Pending
  ASSERT savedOrder.total = subtotal + tax + deliveryFee - discount
  
  RETURN savedOrder
END
```

**Preconditions:**
- userId must be valid and active user
- cartId must exist and belong to userId
- cart must contain at least one item
- deliveryInfo must be complete and valid
- paymentMethod must be supported

**Postconditions:**
- Order is created with unique order_number
- Inventory is reserved for all order items
- Payment is initialized (if not cash on delivery)
- Cart is cleared
- Order confirmation sent to user
- Order status is Pending

**Loop Invariants:**
- All previously validated items remain available
- All previous stock reservations remain active
- Processing state remains consistent throughout iteration


### Product Search Algorithm

```pascal
ALGORITHM searchProducts(query, filters, sort, pagination)
INPUT: query of type String, filters of type SearchFilters, sort of type SortOption, pagination of type Pagination
OUTPUT: results of type SearchResults

BEGIN
  ASSERT query IS NOT NULL
  ASSERT pagination.page > 0
  ASSERT pagination.limit > 0 AND pagination.limit ≤ 100
  
  // Step 1: Normalize and tokenize query
  normalizedQuery ← normalizeQuery(query)
  tokens ← tokenize(normalizedQuery)
  
  // Step 2: Build search query with filters
  searchQuery ← buildElasticsearchQuery(tokens, filters)
  
  // Step 3: Apply category filters
  IF filters.category IS NOT NULL THEN
    searchQuery.addFilter("category", filters.category)
  END IF
  
  // Step 4: Apply price range filter
  IF filters.min_price IS NOT NULL OR filters.max_price IS NOT NULL THEN
    searchQuery.addRangeFilter("price", filters.min_price, filters.max_price)
  END IF
  
  // Step 5: Apply availability filter
  IF filters.available_only = true THEN
    searchQuery.addFilter("is_available", true)
    searchQuery.addRangeFilter("stock_quantity", 1, null)
  END IF
  
  // Step 6: Apply sorting
  MATCH sort WITH
    | SortOption.Relevance → searchQuery.sortByScore()
    | SortOption.PriceLowToHigh → searchQuery.sortBy("price", "asc")
    | SortOption.PriceHighToLow → searchQuery.sortBy("price", "desc")
    | SortOption.Newest → searchQuery.sortBy("created_at", "desc")
    | SortOption.Popular → searchQuery.sortBy("sales_count", "desc")
  END MATCH
  
  // Step 7: Execute search with pagination
  offset ← (pagination.page - 1) * pagination.limit
  searchQuery.setOffset(offset)
  searchQuery.setLimit(pagination.limit)
  
  rawResults ← executeSearch(searchQuery)
  
  // Step 8: Enrich results with real-time data
  products ← Array<Product>()
  FOR each hit IN rawResults.hits DO
    ASSERT allPreviousProductsEnriched(products)
    
    product ← hit.source
    // Enrich with real-time inventory
    product.stock_quantity ← getRealtimeStock(product.id)
    product.is_available ← product.stock_quantity > 0
    products.add(product)
  END FOR
  
  // Step 9: Get facets for filtering UI
  facets ← extractFacets(rawResults.aggregations)
  
  // Step 10: Build result object
  results ← SearchResults{
    products: products,
    total: rawResults.total,
    page: pagination.page,
    limit: pagination.limit,
    facets: facets,
    query_time_ms: rawResults.took
  }
  
  ASSERT results.products.length ≤ pagination.limit
  ASSERT results.total ≥ 0
  
  RETURN results
END
```

**Preconditions:**
- query string is provided (can be empty for browse-all)
- pagination.page is positive integer
- pagination.limit is between 1 and 100
- filters contain valid values

**Postconditions:**
- Returns SearchResults with products matching query and filters
- Products are sorted according to sort option
- Results respect pagination limits
- Real-time inventory data is included
- Facets are provided for filter UI

**Loop Invariants:**
- All previously enriched products have valid real-time data
- Product availability matches current inventory state


### Payment Processing Algorithm (M-Pesa Integration)

```pascal
ALGORITHM processMpesaPayment(orderId, phoneNumber, amount)
INPUT: orderId of type UUID, phoneNumber of type String, amount of type Decimal
OUTPUT: paymentResult of type PaymentResult

BEGIN
  ASSERT validateOrder(orderId) = true
  ASSERT validatePhoneNumber(phoneNumber) = true
  ASSERT amount > 0
  
  // Step 1: Get order details
  order ← getOrder(orderId)
  ASSERT order.status = OrderStatus.Pending
  ASSERT order.payment_status = PaymentStatus.Pending
  
  // Step 2: Format phone number for M-Pesa
  formattedPhone ← formatKenyanPhone(phoneNumber)
  
  // Step 3: Generate unique transaction reference
  transactionRef ← generateTransactionRef(orderId)
  
  // Step 4: Prepare M-Pesa STK Push request
  mpesaRequest ← {
    BusinessShortCode: MPESA_SHORTCODE,
    Password: generateMpesaPassword(),
    Timestamp: getCurrentTimestamp(),
    TransactionType: "CustomerPayBillOnline",
    Amount: amount,
    PartyA: formattedPhone,
    PartyB: MPESA_SHORTCODE,
    PhoneNumber: formattedPhone,
    CallBackURL: MPESA_CALLBACK_URL,
    AccountReference: transactionRef,
    TransactionDesc: "Order " + order.order_number
  }
  
  // Step 5: Send STK Push request
  response ← sendMpesaSTKPush(mpesaRequest)
  
  IF response.ResponseCode ≠ "0" THEN
    // Payment initiation failed
    logPaymentError(orderId, response)
    RETURN PaymentResult{
      success: false,
      error: response.ResponseDescription,
      transaction_id: null
    }
  END IF
  
  // Step 6: Store transaction record
  transaction ← PaymentTransaction{
    id: generateUUID(),
    order_id: orderId,
    transaction_ref: transactionRef,
    checkout_request_id: response.CheckoutRequestID,
    amount: amount,
    phone_number: formattedPhone,
    status: "PENDING",
    created_at: now()
  }
  saveTransaction(transaction)
  
  // Step 7: Wait for callback (async process)
  // Actual payment confirmation happens via webhook
  
  ASSERT transaction.checkout_request_id IS NOT NULL
  
  RETURN PaymentResult{
    success: true,
    transaction_id: transaction.id,
    checkout_request_id: response.CheckoutRequestID,
    message: "Payment request sent. Please enter M-Pesa PIN on your phone."
  }
END
```

**Preconditions:**
- orderId exists and order is in Pending status
- phoneNumber is valid Kenyan mobile number
- amount matches order total
- M-Pesa credentials are configured

**Postconditions:**
- STK Push sent to customer's phone
- Transaction record created with PENDING status
- Returns checkout_request_id for tracking
- Webhook will update status asynchronously

**Loop Invariants:** N/A (no loops in this algorithm)


### Inventory Management Algorithm

```pascal
ALGORITHM updateInventoryOnOrder(orderId, orderStatus)
INPUT: orderId of type UUID, orderStatus of type OrderStatus
OUTPUT: success of type Boolean

BEGIN
  ASSERT validateOrder(orderId) = true
  
  // Step 1: Get order and reservations
  order ← getOrder(orderId)
  reservations ← getStockReservations(orderId)
  
  // Step 2: Handle different order status transitions
  MATCH orderStatus WITH
    | OrderStatus.Confirmed →
      // Keep reservations active
      FOR each reservation IN reservations DO
        updateReservationExpiry(reservation.id, now() + 24_HOURS)
      END FOR
      RETURN true
      
    | OrderStatus.Shipped →
      // Fulfill reservations (deduct from inventory)
      FOR each reservation IN reservations DO
        ASSERT reservation.status = ReservationStatus.Active
        
        // Atomic operation: deduct stock and mark reservation fulfilled
        BEGIN_TRANSACTION
          inventory ← getInventoryRecord(reservation.product_id)
          
          IF inventory.reserved_quantity < reservation.quantity THEN
            ROLLBACK_TRANSACTION
            RETURN false
          END IF
          
          inventory.quantity ← inventory.quantity - reservation.quantity
          inventory.reserved_quantity ← inventory.reserved_quantity - reservation.quantity
          inventory.available_quantity ← inventory.quantity - inventory.reserved_quantity
          inventory.updated_at ← now()
          
          updateInventory(inventory)
          
          reservation.status ← ReservationStatus.Fulfilled
          updateReservation(reservation)
          
          // Check if reorder needed
          IF inventory.available_quantity ≤ inventory.reorder_level THEN
            triggerReorderAlert(inventory.product_id, inventory.reorder_quantity)
          END IF
        COMMIT_TRANSACTION
      END FOR
      RETURN true
      
    | OrderStatus.Cancelled →
      // Release all reservations
      FOR each reservation IN reservations DO
        IF reservation.status = ReservationStatus.Active THEN
          BEGIN_TRANSACTION
            inventory ← getInventoryRecord(reservation.product_id)
            inventory.reserved_quantity ← inventory.reserved_quantity - reservation.quantity
            inventory.available_quantity ← inventory.quantity - inventory.reserved_quantity
            inventory.updated_at ← now()
            
            updateInventory(inventory)
            
            reservation.status ← ReservationStatus.Released
            updateReservation(reservation)
          COMMIT_TRANSACTION
        END IF
      END FOR
      RETURN true
      
    | OrderStatus.Refunded →
      // Return stock to inventory
      FOR each item IN order.items DO
        BEGIN_TRANSACTION
          inventory ← getInventoryRecord(item.product_id)
          inventory.quantity ← inventory.quantity + item.quantity
          inventory.available_quantity ← inventory.quantity - inventory.reserved_quantity
          inventory.updated_at ← now()
          
          updateInventory(inventory)
        COMMIT_TRANSACTION
      END FOR
      RETURN true
      
    | _ →
      // No inventory action needed for other statuses
      RETURN true
  END MATCH
END
```

**Preconditions:**
- orderId is valid and exists
- orderStatus is valid enum value
- Stock reservations exist for the order
- Inventory records exist for all products

**Postconditions:**
- Inventory quantities are updated according to order status
- Reservations are properly managed (active, fulfilled, or released)
- Reorder alerts triggered when stock falls below threshold
- All operations are atomic (transaction-safe)

**Loop Invariants:**
- All previously processed reservations have correct status
- Inventory consistency maintained throughout iteration
- Reserved quantity never exceeds total quantity


## Key Functions with Formal Specifications

### Function 1: validateCart()

```pascal
FUNCTION validateCart(cartId: UUID): ValidationResult
```

**Preconditions:**
- cartId is non-null UUID
- Cart exists in database or cache

**Postconditions:**
- Returns ValidationResult with success boolean and error messages
- If successful: all cart items are available and prices are current
- If failed: result.errors contains list of validation issues
- No mutations to cart data during validation

**Loop Invariants:**
- All previously validated items remain valid
- Validation state is consistent throughout iteration

### Function 2: calculateDeliveryFee()

```pascal
FUNCTION calculateDeliveryFee(address: Address, items: Array<CartItem>): Decimal
```

**Preconditions:**
- address is non-null and contains valid county/city
- items array is non-empty
- All items have valid weight information

**Postconditions:**
- Returns non-negative decimal value
- Fee is based on delivery location and total weight
- Free delivery applied if order meets minimum threshold
- No side effects on input parameters

**Loop Invariants:**
- Total weight calculation remains accurate as items are processed

### Function 3: reserveStock()

```pascal
FUNCTION reserveStock(productId: UUID, quantity: Integer, orderId: UUID): StockReservation
```

**Preconditions:**
- productId exists in inventory
- quantity is positive integer
- orderId is unique and valid
- Available stock >= quantity

**Postconditions:**
- Returns StockReservation with Active status
- Inventory.reserved_quantity increased by quantity
- Inventory.available_quantity decreased by quantity
- Reservation expires after 30 minutes if not fulfilled
- Operation is atomic (all-or-nothing)

**Loop Invariants:** N/A (no loops)

### Function 4: processPaymentWebhook()

```pascal
FUNCTION processPaymentWebhook(provider: String, payload: JSON): WebhookResult
```

**Preconditions:**
- provider is supported payment provider (mpesa, card)
- payload contains valid webhook signature
- payload contains transaction reference

**Postconditions:**
- Transaction status updated based on webhook data
- Order status updated if payment successful
- Inventory reservations fulfilled if payment successful
- Customer notification sent
- Returns acknowledgment to payment provider
- Idempotent (duplicate webhooks handled safely)

**Loop Invariants:** N/A (no loops)

### Function 5: generateOrderNumber()

```pascal
FUNCTION generateOrderNumber(): String
```

**Preconditions:**
- Database sequence or counter is available
- Current date/time is accessible

**Postconditions:**
- Returns unique order number in format: ORD-YYYYMMDD-NNNN
- Order number is sequential within each day
- No collisions with existing order numbers
- Thread-safe generation

**Loop Invariants:** N/A (no loops)


## Example Usage

### Example 1: Complete Purchase Flow

```pascal
// Customer browses products
searchResults ← searchProducts("chinese noodles", {category: ChineseFood}, SortOption.Relevance, {page: 1, limit: 20})
DISPLAY searchResults.products

// Customer adds items to cart
cartResult ← addToCart(userId, productId, quantity: 2)
IF cartResult.success THEN
  DISPLAY "Added to cart"
END IF

// Customer proceeds to checkout
cart ← getCart(userId)
validation ← validateCart(cart.id)

IF validation.success = false THEN
  DISPLAY validation.errors
  EXIT
END IF

// Customer creates order
deliveryAddress ← {
  street: "123 Kimathi Street",
  city: "Nairobi",
  county: "Nairobi",
  postal_code: "00100",
  country: "Kenya",
  phone: "+254712345678"
}

order ← createOrder(userId, cart.id, deliveryAddress, PaymentMethod.MPesa)

IF order.success THEN
  // Initiate M-Pesa payment
  paymentResult ← processMpesaPayment(order.id, "+254712345678", order.total)
  
  IF paymentResult.success THEN
    DISPLAY "Please enter M-Pesa PIN on your phone"
    // Wait for payment confirmation via webhook
  ELSE
    DISPLAY paymentResult.error
  END IF
ELSE
  DISPLAY order.error
END IF
```

### Example 2: Admin Inventory Management

```pascal
// Admin checks low stock products
lowStockProducts ← getLowStockProducts(threshold: 10)

FOR each product IN lowStockProducts DO
  DISPLAY product.name + " - Stock: " + product.stock_quantity
  
  // Admin updates stock
  updateResult ← updateStock(product.id, quantity: 100, operation: "ADD")
  
  IF updateResult.success THEN
    DISPLAY "Stock updated successfully"
  END IF
END FOR

// Admin transfers stock between warehouses
transferResult ← transferStock(
  productId: "uuid-123",
  fromWarehouse: "warehouse-nairobi",
  toWarehouse: "warehouse-mombasa",
  quantity: 50
)

IF transferResult.success THEN
  DISPLAY "Stock transferred successfully"
END IF
```

### Example 3: Search with Filters

```pascal
// Customer searches with multiple filters
filters ← {
  category: FarmProducts,
  subcategory: "Vegetables",
  min_price: 50.00,
  max_price: 500.00,
  available_only: true,
  origin: "Kenya"
}

results ← searchProducts("organic", filters, SortOption.PriceLowToHigh, {page: 1, limit: 20})

DISPLAY "Found " + results.total + " products"

FOR each product IN results.products DO
  DISPLAY product.name + " - KES " + product.price
  DISPLAY "Stock: " + product.stock_quantity
END FOR

// Display facets for filtering UI
FOR each facet IN results.facets DO
  DISPLAY facet.name + ":"
  FOR each option IN facet.options DO
    DISPLAY "  " + option.label + " (" + option.count + ")"
  END FOR
END FOR
```

### Example 4: Order Status Update and Notification

```pascal
// Admin updates order status
orderId ← "uuid-order-123"
newStatus ← OrderStatus.Shipped

updateResult ← updateOrderStatus(orderId, newStatus)

IF updateResult.success THEN
  // Inventory automatically updated via updateInventoryOnOrder
  
  // Get order details for notification
  order ← getOrder(orderId)
  
  // Send tracking notification
  notification ← {
    user_id: order.user_id,
    type: "ORDER_SHIPPED",
    title: "Your order has been shipped!",
    message: "Order " + order.order_number + " is on its way. Track your delivery.",
    data: {
      order_id: order.id,
      tracking_number: order.tracking_number,
      estimated_delivery: order.estimated_delivery
    }
  }
  
  sendNotification(notification)
  sendSMS(order.user.phone, "Your order " + order.order_number + " has been shipped. Track: " + TRACKING_URL + order.tracking_number)
  sendEmail(order.user.email, "Order Shipped", generateShippingEmailTemplate(order))
END IF
```


## Correctness Properties

### Property 1: Inventory Consistency

```pascal
PROPERTY InventoryConsistency
  FORALL product IN products:
    product.available_quantity = product.quantity - product.reserved_quantity
    AND product.reserved_quantity >= 0
    AND product.quantity >= 0
    AND product.available_quantity >= 0
END PROPERTY
```

**Rationale**: Ensures inventory calculations are always correct and no negative stock exists.

### Property 2: Order Total Accuracy

```pascal
PROPERTY OrderTotalAccuracy
  FORALL order IN orders:
    order.total = order.subtotal + order.tax + order.delivery_fee - order.discount
    AND order.subtotal = SUM(item.total_price FOR item IN order.items)
    AND FORALL item IN order.items:
      item.total_price = item.unit_price * item.quantity
END PROPERTY
```

**Rationale**: Guarantees all order calculations are mathematically correct.

### Property 3: Stock Reservation Integrity

```pascal
PROPERTY StockReservationIntegrity
  FORALL reservation IN active_reservations:
    EXISTS inventory WHERE inventory.product_id = reservation.product_id
    AND inventory.reserved_quantity >= reservation.quantity
    AND (reservation.expires_at > now() OR reservation.status = ReservationStatus.Fulfilled)
END PROPERTY
```

**Rationale**: Ensures all active reservations are backed by actual reserved inventory.

### Property 4: Payment Status Consistency

```pascal
PROPERTY PaymentStatusConsistency
  FORALL order IN orders:
    (order.payment_status = PaymentStatus.Completed) IMPLIES (order.status != OrderStatus.Pending)
    AND (order.status = OrderStatus.Shipped OR order.status = OrderStatus.Delivered) IMPLIES (order.payment_status = PaymentStatus.Completed OR order.payment_method = PaymentMethod.CashOnDelivery)
END PROPERTY
```

**Rationale**: Ensures payment status aligns with order status throughout the workflow.

### Property 5: Cart Item Availability

```pascal
PROPERTY CartItemAvailability
  FORALL cart IN active_carts:
    FORALL item IN cart.items:
      EXISTS product WHERE product.id = item.product_id
      AND product.is_available = true
      AND product.stock_quantity >= item.quantity
      IMPLIES item.is_available = true
END PROPERTY
```

**Rationale**: Ensures cart items reflect real-time product availability.

### Property 6: User Authentication Security

```pascal
PROPERTY UserAuthenticationSecurity
  FORALL user IN users:
    user.password_hash != user.password
    AND LENGTH(user.password_hash) > 0
    AND (user.is_verified = true) IMPLIES (user.email IS VERIFIED OR user.phone IS VERIFIED)
END PROPERTY
```

**Rationale**: Ensures passwords are hashed and users are properly verified.

### Property 7: Order Status Workflow

```pascal
PROPERTY OrderStatusWorkflow
  FORALL order IN orders:
    (order.status = OrderStatus.Confirmed) IMPLIES (previous_status = OrderStatus.Pending)
    AND (order.status = OrderStatus.Shipped) IMPLIES (previous_status = OrderStatus.Processing OR previous_status = OrderStatus.Confirmed)
    AND (order.status = OrderStatus.Delivered) IMPLIES (previous_status = OrderStatus.Shipped)
    AND (order.status = OrderStatus.Cancelled) IMPLIES (previous_status != OrderStatus.Delivered)
END PROPERTY
```

**Rationale**: Ensures orders follow valid status transitions.

### Property 8: Price Non-Negativity

```pascal
PROPERTY PriceNonNegativity
  FORALL product IN products:
    product.price >= 0
  AND FORALL order IN orders:
    order.total >= 0
    AND order.subtotal >= 0
    AND order.tax >= 0
    AND order.delivery_fee >= 0
END PROPERTY
```

**Rationale**: Ensures all monetary values are non-negative.


## Error Handling

### Error Scenario 1: Out of Stock During Checkout

**Condition**: Product becomes unavailable between adding to cart and checkout
**Response**: 
- Validate cart before order creation
- Return specific error identifying unavailable products
- Update cart UI to show unavailable items
**Recovery**: 
- Allow user to remove unavailable items
- Suggest similar available products
- Save cart for later if user wants to wait for restock

### Error Scenario 2: Payment Failure

**Condition**: M-Pesa payment fails or times out
**Response**:
- Log payment failure with error details
- Keep order in Pending status
- Release stock reservations after timeout (30 minutes)
- Notify user of payment failure
**Recovery**:
- Allow user to retry payment
- Offer alternative payment methods
- Provide customer support contact

### Error Scenario 3: Inventory Reservation Conflict

**Condition**: Multiple users attempt to purchase last available item simultaneously
**Response**:
- Use atomic database operations for stock reservation
- First successful reservation wins
- Return "out of stock" error to subsequent requests
**Recovery**:
- Notify user immediately
- Suggest similar products
- Offer "notify when available" option

### Error Scenario 4: Invalid Delivery Address

**Condition**: User provides incomplete or invalid delivery address
**Response**:
- Validate address fields before order creation
- Return specific validation errors
- Highlight invalid fields in UI
**Recovery**:
- Allow user to correct address
- Suggest address autocomplete
- Provide address format examples

### Error Scenario 5: Payment Webhook Failure

**Condition**: Payment provider webhook fails to reach server or contains invalid data
**Response**:
- Implement webhook retry mechanism
- Log all webhook attempts
- Query payment provider API for status if webhook missing
- Set up monitoring alerts for webhook failures
**Recovery**:
- Manual verification by admin if needed
- Automatic status sync job runs every 5 minutes
- Customer support can manually verify payment

### Error Scenario 6: Database Connection Failure

**Condition**: Database becomes unavailable during transaction
**Response**:
- Return 503 Service Unavailable to client
- Implement connection pooling with retry logic
- Use circuit breaker pattern to prevent cascade failures
- Log all database errors
**Recovery**:
- Automatic retry with exponential backoff
- Failover to read replica for read operations
- Queue write operations for retry
- Display maintenance message to users

### Error Scenario 7: Search Service Unavailable

**Condition**: Elasticsearch cluster is down or unresponsive
**Response**:
- Fallback to database-based search (slower but functional)
- Return cached popular products
- Log search service errors
**Recovery**:
- Automatic health checks and service restart
- Display simplified search results
- Notify operations team


## Testing Strategy

### Unit Testing Approach

**Scope**: Test individual functions and components in isolation

**Key Test Cases**:
- Product validation (price, SKU uniqueness, required fields)
- Cart calculations (subtotal, tax, delivery fee, discounts)
- Order total calculations with various scenarios
- Inventory calculations (available = total - reserved)
- Payment amount formatting and validation
- Address validation for Kenyan format
- Phone number formatting (+254 format)
- Order status transition validation
- Coupon code validation and discount application

**Coverage Goals**: Minimum 80% code coverage for business logic

**Tools**: Jest (JavaScript/TypeScript), pytest (Python), JUnit (Java)

### Property-Based Testing Approach

**Property Test Library**: fast-check (JavaScript/TypeScript), Hypothesis (Python), or QuickCheck (Haskell)

**Properties to Test**:

1. **Inventory Consistency Property**
   - Generate random inventory operations (add, reserve, release)
   - Verify available_quantity = quantity - reserved_quantity always holds
   - Verify no negative quantities ever occur

2. **Order Total Calculation Property**
   - Generate random cart items with various prices and quantities
   - Verify total = subtotal + tax + delivery_fee - discount
   - Verify subtotal = sum of all item totals

3. **Stock Reservation Idempotency**
   - Generate random reservation requests
   - Verify duplicate reservations don't double-reserve stock
   - Verify reservation + release returns to original state

4. **Price Calculation Commutativity**
   - Generate random cart items in different orders
   - Verify cart total is same regardless of item order

5. **Search Result Consistency**
   - Generate random search queries and filters
   - Verify all returned products match filter criteria
   - Verify pagination math is correct (offset, limit, total)

6. **Payment Webhook Idempotency**
   - Generate duplicate webhook payloads
   - Verify processing same webhook multiple times doesn't cause duplicate charges
   - Verify order status updated correctly only once

### Integration Testing Approach

**Scope**: Test interactions between services and external systems

**Key Integration Tests**:
- End-to-end purchase flow (browse → cart → checkout → payment → confirmation)
- M-Pesa payment integration (STK Push, callback handling)
- Inventory reservation and release across order lifecycle
- Search service integration with product database sync
- Email and SMS notification delivery
- Image upload and CDN integration
- Database transaction rollback scenarios
- Cache invalidation and synchronization

**Test Environment**: Staging environment with test payment credentials and isolated database

**Tools**: Postman/Newman for API testing, Selenium/Cypress for UI testing

### Performance Testing

**Load Testing Scenarios**:
- 1000 concurrent users browsing products
- 100 simultaneous checkout operations
- Peak traffic during promotional campaigns
- Database query performance under load

**Performance Targets**:
- API response time < 200ms for 95th percentile
- Search results < 100ms
- Page load time < 2 seconds
- Support 10,000 daily active users

**Tools**: Apache JMeter, k6, or Gatling


## Performance Considerations

### Caching Strategy

**Redis Cache Usage**:
- Shopping cart data (TTL: 24 hours)
- User session data (TTL: 7 days)
- Product catalog cache (TTL: 1 hour, invalidate on update)
- Search result cache for popular queries (TTL: 15 minutes)
- Category and filter facets (TTL: 1 hour)

**CDN Caching**:
- Product images (cache for 30 days)
- Static assets (CSS, JS, fonts) (cache for 7 days)
- API responses for public product listings (cache for 5 minutes)

### Database Optimization

**Indexing Strategy**:
- Products: Index on (category, is_available, price)
- Orders: Index on (user_id, created_at, status)
- Inventory: Index on (product_id, warehouse_id)
- Users: Index on (email, phone)
- Composite index on (category, subcategory, is_available) for filtered searches

**Query Optimization**:
- Use database connection pooling (min: 10, max: 50 connections)
- Implement read replicas for product browsing queries
- Use prepared statements to prevent SQL injection and improve performance
- Batch insert operations for bulk inventory updates
- Implement pagination for all list endpoints

### Scalability Considerations

**Horizontal Scaling**:
- Stateless API services behind load balancer
- Multiple instances of each microservice
- Auto-scaling based on CPU and memory metrics
- Database read replicas for read-heavy operations

**Vertical Scaling**:
- Optimize database server resources (CPU, RAM, SSD storage)
- Increase Redis memory for larger cache
- Upgrade Elasticsearch cluster for better search performance

**Asynchronous Processing**:
- Use message queues (RabbitMQ, AWS SQS) for:
  - Email and SMS notifications
  - Inventory sync operations
  - Search index updates
  - Analytics event processing
  - Image processing and optimization

### API Rate Limiting

**Rate Limits**:
- Anonymous users: 100 requests per minute
- Authenticated users: 500 requests per minute
- Admin users: 1000 requests per minute
- Payment webhooks: No limit (verified by signature)

**Implementation**:
- Use Redis for distributed rate limiting
- Return 429 Too Many Requests with Retry-After header
- Implement exponential backoff for client retries


## Security Considerations

### Authentication & Authorization

**Authentication Mechanisms**:
- JWT tokens with 1-hour expiration
- Refresh tokens with 7-day expiration
- OTP-based login for mobile users (6-digit code, 5-minute expiration)
- Password requirements: minimum 8 characters, mixed case, numbers, special characters
- Account lockout after 5 failed login attempts (15-minute lockout)

**Authorization**:
- Role-based access control (RBAC)
- Customer: Can view products, manage own cart/orders, update own profile
- Vendor: Can manage own products, view own sales, update inventory
- Admin: Full access to all resources
- API endpoints protected with role checks

### Data Protection

**Encryption**:
- TLS 1.3 for all API communications
- Passwords hashed with bcrypt (cost factor: 12)
- Sensitive data encrypted at rest (payment details, personal information)
- Database encryption for production environment

**PII Handling**:
- Minimize collection of personal data
- Anonymize analytics data
- Implement data retention policies (delete inactive accounts after 2 years)
- GDPR-compliant data export and deletion on request

### Payment Security

**PCI Compliance**:
- Never store full card numbers (use tokenization)
- Use payment gateway for card processing (no direct card handling)
- Implement 3D Secure for card payments
- Log all payment transactions for audit trail

**M-Pesa Security**:
- Validate webhook signatures
- Use HTTPS for all M-Pesa callbacks
- Store M-Pesa credentials in secure vault (AWS Secrets Manager, HashiCorp Vault)
- Implement idempotency for payment webhooks

### API Security

**Input Validation**:
- Validate all user inputs against expected formats
- Sanitize inputs to prevent XSS attacks
- Use parameterized queries to prevent SQL injection
- Implement request size limits (max 10MB)

**CORS Configuration**:
- Whitelist allowed origins (web app domain, mobile app)
- Restrict allowed methods (GET, POST, PUT, DELETE)
- Set appropriate headers (Access-Control-Allow-Origin)

**Security Headers**:
- Content-Security-Policy
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Strict-Transport-Security

### Monitoring & Incident Response

**Security Monitoring**:
- Log all authentication attempts (success and failure)
- Monitor for suspicious patterns (multiple failed logins, unusual order volumes)
- Set up alerts for security events
- Regular security audits and penetration testing

**Incident Response**:
- Documented incident response plan
- Automated alerts for critical security events
- Regular backup and disaster recovery testing
- Security patch management process


## Dependencies

### Backend Services

**Core Framework**:
- Node.js (v18+) with Express.js or NestJS, OR
- Python (v3.10+) with FastAPI or Django, OR
- Java (v17+) with Spring Boot

**Database**:
- PostgreSQL (v14+) - Primary relational database
- Redis (v7+) - Caching and session storage
- Elasticsearch (v8+) - Search engine

**Message Queue**:
- RabbitMQ or AWS SQS - Asynchronous task processing

**Storage**:
- AWS S3 or Cloudinary - Image and media storage
- CDN (CloudFront, Cloudflare) - Content delivery

### Payment Integration

**M-Pesa**:
- Safaricom Daraja API (v2)
- M-Pesa STK Push integration
- Webhook handling for payment callbacks

**Card Payments**:
- Stripe or Flutterwave - International card processing
- PCI-compliant payment gateway

### Frontend Technologies

**Web Application**:
- React (v18+) with Next.js for SSR, OR
- Vue.js (v3+) with Nuxt.js, OR
- Angular (v15+)
- TypeScript for type safety
- Tailwind CSS or Material-UI for styling

**Mobile Application** (Optional):
- React Native or Flutter for cross-platform
- Native iOS (Swift) and Android (Kotlin) for best performance

### Third-Party Services

**Communication**:
- Twilio or Africa's Talking - SMS notifications
- SendGrid or AWS SES - Email delivery
- Firebase Cloud Messaging - Push notifications

**Analytics**:
- Google Analytics or Mixpanel - User behavior tracking
- Sentry - Error tracking and monitoring
- DataDog or New Relic - Application performance monitoring

**Maps & Location**:
- Google Maps API - Address autocomplete and delivery tracking
- Mapbox - Alternative mapping solution

### Development & DevOps

**Version Control**:
- Git with GitHub, GitLab, or Bitbucket

**CI/CD**:
- GitHub Actions, GitLab CI, or Jenkins
- Docker for containerization
- Kubernetes or AWS ECS for orchestration

**Infrastructure**:
- AWS, Google Cloud, or Azure for cloud hosting
- Terraform or CloudFormation for infrastructure as code
- Nginx or AWS ALB for load balancing

**Monitoring**:
- Prometheus + Grafana for metrics
- ELK Stack (Elasticsearch, Logstash, Kibana) for log management
- PagerDuty or Opsgenie for incident management

### Testing Tools

- Jest or Vitest - Unit testing
- Cypress or Playwright - E2E testing
- Postman or Insomnia - API testing
- fast-check or Hypothesis - Property-based testing
- k6 or JMeter - Load testing

### Security Tools

- OWASP ZAP - Security scanning
- Snyk or Dependabot - Dependency vulnerability scanning
- AWS Secrets Manager or HashiCorp Vault - Secrets management
- Let's Encrypt - SSL/TLS certificates

