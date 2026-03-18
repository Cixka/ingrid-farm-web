import { pool } from '../db/init';
import { MpesaService } from './mpesa.service';
import axios from 'axios';
import {
  NotFoundError,
  ValidationError,
  createLogger,
  PaymentMethod,
} from '@kenya-ecommerce/shared';

const logger = createLogger('payment-service');
const ORDERS_SERVICE_URL = process.env.ORDERS_SERVICE_URL || 'http://localhost:3005';

export class PaymentService {
  private mpesaService: MpesaService;

  constructor() {
    this.mpesaService = new MpesaService();
  }

  async initializePayment(orderId: string, amount: number, paymentMethod: PaymentMethod, phoneNumber?: string) {
    const transactionRef = this.generateTransactionRef(orderId);

    // Create transaction record
    const result = await pool.query(
      `INSERT INTO payment_transactions (order_id, transaction_ref, amount, phone_number, payment_method, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [orderId, transactionRef, amount, phoneNumber, paymentMethod]
    );

    const transaction = result.rows[0];

    if (paymentMethod === PaymentMethod.MPesa && phoneNumber) {
      // Initiate M-Pesa STK Push
      const mpesaResult = await this.mpesaService.initiateSTKPush(
        phoneNumber,
        amount,
        transactionRef,
        `Order ${orderId}`
      );

      if (mpesaResult.success) {
        // Update transaction with checkout request ID
        await pool.query(
          `UPDATE payment_transactions 
           SET checkout_request_id = $1, status = 'processing'
           WHERE id = $2`,
          [mpesaResult.checkoutRequestId, transaction.id]
        );

        logger.info('M-Pesa payment initialized', {
          transactionId: transaction.id,
          orderId,
          checkoutRequestId: mpesaResult.checkoutRequestId,
        });

        return {
          success: true,
          transaction_id: transaction.id,
          checkout_request_id: mpesaResult.checkoutRequestId,
          message: 'Please enter M-Pesa PIN on your phone',
        };
      } else {
        // Update transaction as failed
        await pool.query(
          `UPDATE payment_transactions 
           SET status = 'failed', result_desc = $1
           WHERE id = $2`,
          [mpesaResult.error, transaction.id]
        );

        return {
          success: false,
          error: mpesaResult.error,
        };
      }
    }

    return {
      success: true,
      transaction_id: transaction.id,
      message: 'Payment initialized',
    };
  }

  async handleMpesaCallback(payload: any) {
    // Validate callback
    if (!this.mpesaService.validateCallback(payload)) {
      throw new ValidationError('Invalid M-Pesa callback');
    }

    // Parse callback data
    const callbackData = this.mpesaService.parseCallback(payload);

    // Store webhook
    await pool.query(
      `INSERT INTO payment_webhooks (provider, payload, processed)
       VALUES ('mpesa', $1, false)`,
      [JSON.stringify(payload)]
    );

    // Find transaction
    const transactionResult = await pool.query(
      'SELECT * FROM payment_transactions WHERE checkout_request_id = $1',
      [callbackData.checkoutRequestId]
    );

    if (transactionResult.rows.length === 0) {
      logger.warn('Transaction not found for M-Pesa callback', {
        checkoutRequestId: callbackData.checkoutRequestId,
      });
      return;
    }

    const transaction = transactionResult.rows[0];

    // Check if already processed (idempotency)
    if (transaction.status === 'completed' || transaction.status === 'failed') {
      logger.info('M-Pesa callback already processed', {
        transactionId: transaction.id,
        status: transaction.status,
      });
      return;
    }

    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Update transaction
      const newStatus = callbackData.resultCode === 0 ? 'completed' : 'failed';
      
      await client.query(
        `UPDATE payment_transactions 
         SET status = $1, result_code = $2, result_desc = $3, 
             mpesa_receipt_number = $4, completed_at = CURRENT_TIMESTAMP
         WHERE id = $5`,
        [
          newStatus,
          callbackData.resultCode,
          callbackData.resultDesc,
          callbackData.mpesaReceiptNumber,
          transaction.id,
        ]
      );

      // Update webhook as processed
      await client.query(
        `UPDATE payment_webhooks 
         SET processed = true, transaction_id = $1, processed_at = CURRENT_TIMESTAMP
         WHERE payload->>'Body'->>'stkCallback'->>'CheckoutRequestID' = $2`,
        [transaction.id, callbackData.checkoutRequestId]
      );

      // Update order payment status
      if (newStatus === 'completed') {
        await this.updateOrderPaymentStatus(transaction.order_id, 'completed');
      } else {
        await this.updateOrderPaymentStatus(transaction.order_id, 'failed');
      }

      await client.query('COMMIT');

      logger.info('M-Pesa callback processed', {
        transactionId: transaction.id,
        orderId: transaction.order_id,
        status: newStatus,
        mpesaReceipt: callbackData.mpesaReceiptNumber,
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getPaymentStatus(transactionId: string) {
    const result = await pool.query(
      'SELECT * FROM payment_transactions WHERE id = $1',
      [transactionId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Transaction');
    }

    return result.rows[0];
  }

  async processRefund(orderId: string, amount: number, reason: string) {
    const transactionResult = await pool.query(
      `SELECT * FROM payment_transactions 
       WHERE order_id = $1 AND status = 'completed'
       ORDER BY created_at DESC LIMIT 1`,
      [orderId]
    );

    if (transactionResult.rows.length === 0) {
      throw new NotFoundError('Completed payment transaction');
    }

    const transaction = transactionResult.rows[0];

    // Create refund transaction
    const refundRef = this.generateTransactionRef(orderId, 'REFUND');
    
    await pool.query(
      `INSERT INTO payment_transactions 
       (order_id, transaction_ref, amount, payment_method, status, result_desc)
       VALUES ($1, $2, $3, $4, 'refunded', $5)`,
      [orderId, refundRef, -amount, transaction.payment_method, reason]
    );

    // Update original transaction
    await pool.query(
      `UPDATE payment_transactions 
       SET status = 'refunded'
       WHERE id = $1`,
      [transaction.id]
    );

    // Update order payment status
    await this.updateOrderPaymentStatus(orderId, 'refunded');

    logger.info('Refund processed', { orderId, amount, reason });

    return {
      success: true,
      message: 'Refund processed successfully',
    };
  }

  private generateTransactionRef(orderId: string, prefix: string = 'TXN'): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${orderId.substring(0, 8)}-${timestamp}-${random}`;
  }

  private async updateOrderPaymentStatus(orderId: string, status: string) {
    try {
      await axios.patch(
        `${ORDERS_SERVICE_URL}/api/orders/${orderId}/payment-status`,
        { payment_status: status }
      );
    } catch (error) {
      logger.error('Failed to update order payment status', error as Error, { orderId, status });
    }
  }
}
