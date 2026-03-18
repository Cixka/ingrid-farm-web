import axios from 'axios';
import { pool } from '../db/init';
import {
  NotFoundError,
  ValidationError,
  createLogger,
  validateAddress,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@kenya-ecommerce/shared';

const logger = createLogger('order-service');
const CART_SERVICE_URL = process.env.CART_SERVICE_URL || 'http://localhost:3003';
const INVENTORY_SERVICE_URL = process.env.INVENTORY_SERVICE_URL || 'http://localhost:3004';
const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL || 'http://localhost:3006';
const TAX_RATE = parseFloat(process.env.TAX_RATE || '0.16');
const FREE_DELIVERY_THRESHOLD = parseFloat(process.env.FREE_DELIVERY_THRESHOLD || '5000');
const BASE_DELIVERY_FEE = parseFloat(process.env.BASE_DELIVERY_FEE || '200');

export class OrderService {
  async createOrder(
    userId: string,
    deliveryAddress: any,
    paymentMethod: PaymentMethod,
    deliveryInstructions?: string
  ) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Validate address
      const addressValidation = validateAddress(deliveryAddress);
      if (!addressValidation.valid) {
        throw new ValidationError('Invalid delivery address', addressValidation.errors);
      }

      // Get cart
      const cart = await this.fetchCart(userId);
      if (!cart.items || cart.items.length === 0) {
        throw new ValidationError('Cart is empty');
      }

      // Validate cart
      const validation = await this.validateCart(userId);
      if (!validation.valid) {
        throw new ValidationError('Cart validation failed', { errors: validation.errors });
      }

      // Calculate totals
      const subtotal = cart.subtotal;
      const tax = this.calculateTax(subtotal);
      const deliveryFee = this.calculateDeliveryFee(subtotal, deliveryAddress);
      const discount = cart.discount || 0;
      const total = subtotal + tax + deliveryFee - discount;

      // Generate order number
      const orderNumber = await this.generateOrderNumber(client);

      // Create order
      const orderResult = await client.query(
        `INSERT INTO orders (
          order_number, user_id, subtotal, tax, delivery_fee, discount, total,
          currency, status, payment_method, payment_status, delivery_address,
          delivery_instructions, estimated_delivery
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *`,
        [
          orderNumber,
          userId,
          subtotal,
          tax,
          deliveryFee,
          discount,
          total,
          'KES',
          OrderStatus.Pending,
          paymentMethod,
          PaymentStatus.Pending,
          JSON.stringify(deliveryAddress),
          deliveryInstructions,
          this.calculateEstimatedDelivery(deliveryAddress),
        ]
      );

      const order = orderResult.rows[0];

      // Create order items and reserve stock
      for (const item of cart.items) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price, sku)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [order.id, item.product_id, item.product_name, item.quantity, item.unit_price, item.total_price, item.product_id]
        );

        // Reserve stock
        try {
          await this.reserveStock(item.product_id, item.quantity, order.id);
        } catch (error) {
          throw new ValidationError(`Failed to reserve stock for ${item.product_name}`);
        }
      }

      // Initialize payment if not cash on delivery
      if (paymentMethod !== PaymentMethod.CashOnDelivery) {
        try {
          await this.initializePayment(order.id, total, paymentMethod);
        } catch (error) {
          throw new ValidationError('Payment initialization failed');
        }
      }

      // Clear cart
      await this.clearCart(userId);

      await client.query('COMMIT');

      logger.info('Order created', { orderId: order.id, orderNumber, userId, total });

      return this.formatOrder(order, cart.items);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async generateOrderNumber(client: any): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const seqResult = await client.query("SELECT nextval('order_number_seq')");
    const seq = String(seqResult.rows[0].nextval).padStart(4, '0');
    return `ORD-${dateStr}-${seq}`;
  }

  private calculateTax(subtotal: number): number {
    return Math.round(subtotal * TAX_RATE * 100) / 100;
  }

  private calculateDeliveryFee(subtotal: number, address: any): number {
    if (subtotal >= FREE_DELIVERY_THRESHOLD) {
      return 0;
    }
    // In production, calculate based on county/city
    return BASE_DELIVERY_FEE;
  }

  private calculateEstimatedDelivery(address: any): Date {
    const days = address.county === 'Nairobi' ? 2 : 5;
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  }

  private async fetchCart(userId: string) {
    const response = await axios.get(`${CART_SERVICE_URL}/api/cart`, {
      headers: { Authorization: `Bearer ${process.env.INTERNAL_API_KEY}` },
    });
    return response.data;
  }

  private async validateCart(userId: string) {
    const response = await axios.post(`${CART_SERVICE_URL}/api/cart/validate`);
    return response.data;
  }

  private async clearCart(userId: string) {
    await axios.delete(`${CART_SERVICE_URL}/api/cart`);
  }

  private async reserveStock(productId: string, quantity: number, orderId: string) {
    await axios.post(`${INVENTORY_SERVICE_URL}/api/inventory/reserve`, {
      product_id: productId,
      quantity,
      order_id: orderId,
    });
  }

  private async initializePayment(orderId: string, amount: number, method: PaymentMethod) {
    await axios.post(`${PAYMENT_SERVICE_URL}/api/payments/initialize`, {
      order_id: orderId,
      amount,
      payment_method: method,
    });
  }

  private formatOrder(order: any, items: any[]) {
    return {
      ...order,
      delivery_address: JSON.parse(order.delivery_address),
      items,
    };
  }
}

  async getOrder(orderId: string, userId: string) {
    const result = await pool.query(
      `SELECT o.*, json_agg(
        json_build_object(
          'id', oi.id,
          'product_id', oi.product_id,
          'product_name', oi.product_name,
          'quantity', oi.quantity,
          'unit_price', oi.unit_price,
          'total_price', oi.total_price,
          'sku', oi.sku
        )
      ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.id = $1 AND o.user_id = $2
      GROUP BY o.id`,
      [orderId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Order');
    }

    return this.formatOrder(result.rows[0], result.rows[0].items);
  }

  async getUserOrders(userId: string, page: number = 1, limit: number = 20) {
    const offset = (page - 1) * limit;

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM orders WHERE user_id = $1',
      [userId]
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT o.*, json_agg(
        json_build_object(
          'id', oi.id,
          'product_id', oi.product_id,
          'product_name', oi.product_name,
          'quantity', oi.quantity,
          'unit_price', oi.unit_price,
          'total_price', oi.total_price,
          'sku', oi.sku
        )
      ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.user_id = $1
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    return {
      orders: result.rows.map((row) => this.formatOrder(row, row.items)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateOrderStatus(orderId: string, newStatus: OrderStatus, changedBy: string) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const orderResult = await client.query(
        'SELECT * FROM orders WHERE id = $1 FOR UPDATE',
        [orderId]
      );

      if (orderResult.rows.length === 0) {
        throw new NotFoundError('Order');
      }

      const order = orderResult.rows[0];
      const oldStatus = order.status;

      // Validate status transition
      this.validateStatusTransition(oldStatus, newStatus);

      // Update order status
      await client.query(
        'UPDATE orders SET status = $1 WHERE id = $2',
        [newStatus, orderId]
      );

      // Record status change
      await client.query(
        `INSERT INTO order_status_history (order_id, old_status, new_status, changed_by)
         VALUES ($1, $2, $3, $4)`,
        [orderId, oldStatus, newStatus, changedBy]
      );

      // Handle inventory based on status
      if (newStatus === OrderStatus.Shipped) {
        const items = await client.query('SELECT * FROM order_items WHERE order_id = $1', [orderId]);
        for (const item of items.rows) {
          await axios.post(`${INVENTORY_SERVICE_URL}/api/inventory/fulfill`, {
            product_id: item.product_id,
            order_id: orderId,
          });
        }
      }

      await client.query('COMMIT');

      logger.info('Order status updated', { orderId, oldStatus, newStatus });

      return await this.getOrder(orderId, order.user_id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async cancelOrder(orderId: string, userId: string, reason?: string) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const orderResult = await client.query(
        'SELECT * FROM orders WHERE id = $1 AND user_id = $2 FOR UPDATE',
        [orderId, userId]
      );

      if (orderResult.rows.length === 0) {
        throw new NotFoundError('Order');
      }

      const order = orderResult.rows[0];

      if (order.status === OrderStatus.Delivered) {
        throw new ValidationError('Cannot cancel delivered order');
      }

      // Release stock reservations
      const items = await client.query('SELECT * FROM order_items WHERE order_id = $1', [orderId]);
      for (const item of items.rows) {
        await axios.post(`${INVENTORY_SERVICE_URL}/api/inventory/release`, {
          product_id: item.product_id,
          quantity: item.quantity,
          order_id: orderId,
        });
      }

      // Update order status
      await client.query(
        'UPDATE orders SET status = $1 WHERE id = $2',
        [OrderStatus.Cancelled, orderId]
      );

      // Record status change
      await client.query(
        `INSERT INTO order_status_history (order_id, old_status, new_status, changed_by, notes)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, order.status, OrderStatus.Cancelled, userId, reason || 'Cancelled by customer']
      );

      await client.query('COMMIT');

      logger.info('Order cancelled', { orderId, userId, reason });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async trackOrder(orderId: string, userId: string) {
    const order = await this.getOrder(orderId, userId);

    const historyResult = await pool.query(
      `SELECT * FROM order_status_history 
       WHERE order_id = $1 
       ORDER BY created_at ASC`,
      [orderId]
    );

    return {
      order_number: order.order_number,
      status: order.status,
      tracking_number: order.tracking_number,
      estimated_delivery: order.estimated_delivery,
      history: historyResult.rows,
    };
  }

  async generateInvoice(orderId: string, userId: string) {
    const PDFDocument = require('pdfkit');
    const order = await this.getOrder(orderId, userId);

    const doc = new PDFDocument();

    doc.fontSize(20).text('INVOICE', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Order Number: ${order.order_number}`);
    doc.text(`Date: ${new Date(order.created_at).toLocaleDateString()}`);
    doc.text(`Payment Method: ${order.payment_method}`);
    doc.text(`Payment Status: ${order.payment_status}`);
    doc.moveDown();

    doc.text('Delivery Address:');
    const addr = order.delivery_address;
    doc.fontSize(10).text(`${addr.street}, ${addr.city}, ${addr.county}`);
    doc.moveDown();

    doc.fontSize(12).text('Items:');
    doc.moveDown();

    order.items.forEach((item: any) => {
      doc.fontSize(10).text(
        `${item.product_name} x ${item.quantity} @ ${item.unit_price} KES = ${item.total_price} KES`
      );
    });

    doc.moveDown();
    doc.fontSize(12).text(`Subtotal: ${order.subtotal} KES`);
    doc.text(`Tax: ${order.tax} KES`);
    doc.text(`Delivery Fee: ${order.delivery_fee} KES`);
    doc.text(`Discount: ${order.discount} KES`);
    doc.fontSize(14).text(`Total: ${order.total} KES`, { underline: true });

    return doc;
  }

  private validateStatusTransition(oldStatus: string, newStatus: string) {
    const validTransitions: Record<string, string[]> = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['processing', 'cancelled'],
      processing: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: [],
      refunded: [],
    };

    if (!validTransitions[oldStatus]?.includes(newStatus)) {
      throw new ValidationError(`Invalid status transition from ${oldStatus} to ${newStatus}`);
    }
  }
}
