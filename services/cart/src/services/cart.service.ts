import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { getCart, setCart, deleteCart } from '../db/redis';
import {
  NotFoundError,
  ValidationError,
  createLogger,
  Cart,
  CartItem,
} from '@kenya-ecommerce/shared';

const logger = createLogger('cart-service');
const PRODUCTS_SERVICE_URL = process.env.PRODUCTS_SERVICE_URL || 'http://localhost:3002';

export class CartService {
  async getOrCreateCart(userId: string): Promise<Cart> {
    let cart = await getCart(userId);
    
    if (!cart) {
      cart = {
        id: uuidv4(),
        user_id: userId,
        items: [],
        subtotal: 0,
        discount: 0,
        expires_at: new Date(Date.now() + 86400000), // 24 hours
        created_at: new Date(),
        updated_at: new Date(),
      };
      await setCart(userId, cart);
    }
    
    return cart;
  }

  async addToCart(userId: string, productId: string, quantity: number) {
    if (quantity <= 0) {
      throw new ValidationError('Quantity must be positive');
    }

    // Fetch product details
    const product = await this.fetchProduct(productId);
    
    if (!product.is_available || product.stock_quantity < quantity) {
      throw new ValidationError('Product not available in requested quantity');
    }

    const cart = await this.getOrCreateCart(userId);

    // Check if item already in cart
    const existingItem = cart.items.find((item) => item.product_id === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.total_price = existingItem.unit_price * existingItem.quantity;
    } else {
      const newItem: CartItem = {
        id: uuidv4(),
        product_id: productId,
        product_name: product.name,
        quantity,
        unit_price: product.price,
        total_price: product.price * quantity,
        is_available: true,
        added_at: new Date(),
      };
      cart.items.push(newItem);
    }

    cart.updated_at = new Date();
    await this.recalculateCart(cart);
    await setCart(userId, cart);

    logger.info('Item added to cart', { userId, productId, quantity });

    return cart;
  }

  async updateQuantity(userId: string, cartItemId: string, quantity: number) {
    if (quantity <= 0) {
      throw new ValidationError('Quantity must be positive');
    }

    const cart = await this.getOrCreateCart(userId);
    const item = cart.items.find((i) => i.id === cartItemId);

    if (!item) {
      throw new NotFoundError('Cart item');
    }

    // Verify stock availability
    const product = await this.fetchProduct(item.product_id);
    if (product.stock_quantity < quantity) {
      throw new ValidationError('Insufficient stock');
    }

    item.quantity = quantity;
    item.total_price = item.unit_price * quantity;
    cart.updated_at = new Date();

    await this.recalculateCart(cart);
    await setCart(userId, cart);

    logger.info('Cart item quantity updated', { userId, cartItemId, quantity });

    return cart;
  }

  async removeFromCart(userId: string, cartItemId: string) {
    const cart = await this.getOrCreateCart(userId);
    const index = cart.items.findIndex((i) => i.id === cartItemId);

    if (index === -1) {
      throw new NotFoundError('Cart item');
    }

    cart.items.splice(index, 1);
    cart.updated_at = new Date();

    await this.recalculateCart(cart);
    await setCart(userId, cart);

    logger.info('Item removed from cart', { userId, cartItemId });

    return cart;
  }

  async clearCart(userId: string) {
    await deleteCart(userId);
    logger.info('Cart cleared', { userId });
  }

  async validateCart(userId: string) {
    const cart = await this.getOrCreateCart(userId);
    const errors: any[] = [];

    for (const item of cart.items) {
      try {
        const product = await this.fetchProduct(item.product_id);

        // Check availability
        if (!product.is_available) {
          errors.push({
            item_id: item.id,
            product_id: item.product_id,
            error: 'Product no longer available',
          });
          item.is_available = false;
        }

        // Check stock
        if (product.stock_quantity < item.quantity) {
          errors.push({
            item_id: item.id,
            product_id: item.product_id,
            error: `Only ${product.stock_quantity} items available`,
          });
        }

        // Check price changes
        if (product.price !== item.unit_price) {
          errors.push({
            item_id: item.id,
            product_id: item.product_id,
            error: 'Price has changed',
            old_price: item.unit_price,
            new_price: product.price,
          });
        }
      } catch (error) {
        errors.push({
          item_id: item.id,
          product_id: item.product_id,
          error: 'Product not found',
        });
        item.is_available = false;
      }
    }

    await setCart(userId, cart);

    return {
      valid: errors.length === 0,
      errors,
      cart,
    };
  }

  async applyCoupon(userId: string, couponCode: string) {
    const cart = await this.getOrCreateCart(userId);

    // In a real implementation, fetch coupon from database
    // For now, mock validation
    if (!couponCode) {
      throw new ValidationError('Coupon code required');
    }

    // Mock coupon validation
    const coupon = {
      code: couponCode,
      discount_type: 'percentage' as const,
      discount_value: 10,
      min_purchase: 1000,
      expires_at: new Date(Date.now() + 86400000),
    };

    if (cart.subtotal < coupon.min_purchase) {
      throw new ValidationError(
        `Minimum purchase of ${coupon.min_purchase} KES required`
      );
    }

    cart.applied_coupon = coupon;
    await this.recalculateCart(cart);
    await setCart(userId, cart);

    logger.info('Coupon applied', { userId, couponCode });

    return cart;
  }

  private async recalculateCart(cart: Cart) {
    cart.subtotal = cart.items.reduce((sum, item) => sum + item.total_price, 0);

    // Calculate discount
    if (cart.applied_coupon) {
      if (cart.applied_coupon.discount_type === 'percentage') {
        cart.discount = (cart.subtotal * cart.applied_coupon.discount_value) / 100;
      } else {
        cart.discount = cart.applied_coupon.discount_value;
      }
    } else {
      cart.discount = 0;
    }
  }

  private async fetchProduct(productId: string) {
    try {
      const response = await axios.get(`${PRODUCTS_SERVICE_URL}/api/products/${productId}`);
      return response.data;
    } catch (error) {
      throw new NotFoundError('Product');
    }
  }
}
