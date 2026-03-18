import nodemailer from 'nodemailer';
import { logger } from '@ecommerce/shared/utils/logger';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Using SendGrid SMTP
    this.transporter = nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: {
        user: 'apikey',
        pass: process.env.SENDGRID_API_KEY,
      },
    });
  }

  async sendOrderConfirmation(params: {
    to: string;
    orderNumber: string;
    totalAmount: number;
    items: any[];
  }) {
    const { to, orderNumber, totalAmount, items } = params;

    const itemsList = items
      .map((item) => `- ${item.name} x${item.quantity} - KES ${item.price}`)
      .join('\n');

    const html = `
      <h2>Order Confirmation</h2>
      <p>Thank you for your order!</p>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      <p><strong>Total Amount:</strong> KES ${totalAmount.toFixed(2)}</p>
      <h3>Items:</h3>
      <pre>${itemsList}</pre>
      <p>We'll notify you when your order is shipped.</p>
    `;

    try {
      await this.transporter.sendMail({
        from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
        to,
        subject: `Order Confirmation - ${orderNumber}`,
        html,
      });

      logger.info(`Order confirmation email sent to ${to}`);
    } catch (error) {
      logger.error('Error sending order confirmation email:', error);
      throw error;
    }
  }

  async sendPaymentConfirmation(params: {
    to: string;
    orderNumber: string;
    amount: number;
    paymentMethod: string;
  }) {
    const { to, orderNumber, amount, paymentMethod } = params;

    const html = `
      <h2>Payment Confirmed</h2>
      <p>Your payment has been received successfully!</p>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      <p><strong>Amount Paid:</strong> KES ${amount.toFixed(2)}</p>
      <p><strong>Payment Method:</strong> ${paymentMethod}</p>
      <p>Your order is now being processed.</p>
    `;

    try {
      await this.transporter.sendMail({
        from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
        to,
        subject: `Payment Confirmed - ${orderNumber}`,
        html,
      });

      logger.info(`Payment confirmation email sent to ${to}`);
    } catch (error) {
      logger.error('Error sending payment confirmation email:', error);
      throw error;
    }
  }

  async sendShippingNotification(params: {
    to: string;
    orderNumber: string;
    trackingNumber?: string;
    estimatedDelivery?: Date;
  }) {
    const { to, orderNumber, trackingNumber, estimatedDelivery } = params;

    const html = `
      <h2>Your Order Has Shipped!</h2>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      ${trackingNumber ? `<p><strong>Tracking Number:</strong> ${trackingNumber}</p>` : ''}
      ${estimatedDelivery ? `<p><strong>Estimated Delivery:</strong> ${estimatedDelivery.toLocaleDateString()}</p>` : ''}
      <p>Your order is on its way!</p>
    `;

    try {
      await this.transporter.sendMail({
        from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
        to,
        subject: `Order Shipped - ${orderNumber}`,
        html,
      });

      logger.info(`Shipping notification email sent to ${to}`);
    } catch (error) {
      logger.error('Error sending shipping notification email:', error);
      throw error;
    }
  }

  async sendOrderDelivered(params: { to: string; orderNumber: string }) {
    const { to, orderNumber } = params;

    const html = `
      <h2>Order Delivered</h2>
      <p>Your order ${orderNumber} has been delivered!</p>
      <p>We hope you enjoy your purchase. Please rate your experience.</p>
    `;

    try {
      await this.transporter.sendMail({
        from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
        to,
        subject: `Order Delivered - ${orderNumber}`,
        html,
      });

      logger.info(`Delivery notification email sent to ${to}`);
    } catch (error) {
      logger.error('Error sending delivery notification email:', error);
      throw error;
    }
  }

  async sendWelcomeEmail(params: { to: string; name: string }) {
    const { to, name } = params;

    const html = `
      <h2>Welcome to Kenya Farm E-Commerce!</h2>
      <p>Hi ${name},</p>
      <p>Thank you for joining us. We're excited to have you!</p>
      <p>Browse our fresh farm products and authentic Chinese food.</p>
      <p>Happy shopping!</p>
    `;

    try {
      await this.transporter.sendMail({
        from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
        to,
        subject: 'Welcome to Kenya Farm E-Commerce',
        html,
      });

      logger.info(`Welcome email sent to ${to}`);
    } catch (error) {
      logger.error('Error sending welcome email:', error);
      throw error;
    }
  }
}

export const emailService = new EmailService();
