import { logger } from '@ecommerce/shared/utils/logger';

// Using Africa's Talking (popular in Kenya)
class SmsService {
  private apiKey: string;
  private username: string;
  private from: string;

  constructor() {
    this.apiKey = process.env.AFRICAS_TALKING_API_KEY || '';
    this.username = process.env.AFRICAS_TALKING_USERNAME || '';
    this.from = process.env.SMS_FROM || 'KENYAFARM';
  }

  async sendSms(to: string, message: string) {
    try {
      // Ensure phone number is in correct format (+254...)
      const formattedPhone = to.startsWith('+') ? to : `+${to}`;

      // Africa's Talking API call
      const response = await fetch('https://api.africastalking.com/version1/messaging', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'apiKey': this.apiKey,
        },
        body: new URLSearchParams({
          username: this.username,
          to: formattedPhone,
          message,
          from: this.from,
        }),
      });

      const result = await response.json();
      
      if (result.SMSMessageData.Recipients[0].status === 'Success') {
        logger.info(`SMS sent to ${to}`);
      } else {
        logger.error(`Failed to send SMS to ${to}:`, result);
      }

      return result;
    } catch (error) {
      logger.error('Error sending SMS:', error);
      throw error;
    }
  }

  async sendOrderConfirmation(phone: string, orderNumber: string, amount: number) {
    const message = `Your order ${orderNumber} has been confirmed. Total: KES ${amount.toFixed(2)}. Thank you for shopping with Kenya Farm!`;
    return this.sendSms(phone, message);
  }

  async sendPaymentConfirmation(phone: string, orderNumber: string, amount: number) {
    const message = `Payment of KES ${amount.toFixed(2)} received for order ${orderNumber}. Your order is being processed.`;
    return this.sendSms(phone, message);
  }

  async sendShippingNotification(phone: string, orderNumber: string) {
    const message = `Your order ${orderNumber} has been shipped and is on its way to you!`;
    return this.sendSms(phone, message);
  }

  async sendDeliveryNotification(phone: string, orderNumber: string) {
    const message = `Your order ${orderNumber} has been delivered. Enjoy your purchase!`;
    return this.sendSms(phone, message);
  }

  async sendOtp(phone: string, otp: string) {
    const message = `Your Kenya Farm verification code is: ${otp}. Valid for 5 minutes.`;
    return this.sendSms(phone, message);
  }

  async sendLowStockAlert(phone: string, productName: string, quantity: number) {
    const message = `Low stock alert: ${productName} has only ${quantity} units remaining.`;
    return this.sendSms(phone, message);
  }
}

export const smsService = new SmsService();
