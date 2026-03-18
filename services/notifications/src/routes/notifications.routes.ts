import { Router } from 'express';
import { emailService } from '../services/email.service';
import { smsService } from '../services/sms.service';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

// Send email notification
router.post(
  '/email',
  asyncHandler(async (req, res) => {
    const { type, to, data } = req.body;

    switch (type) {
      case 'order_confirmation':
        await emailService.sendOrderConfirmation({
          to,
          orderNumber: data.orderNumber,
          totalAmount: data.totalAmount,
          items: data.items,
        });
        break;

      case 'payment_confirmation':
        await emailService.sendPaymentConfirmation({
          to,
          orderNumber: data.orderNumber,
          amount: data.amount,
          paymentMethod: data.paymentMethod,
        });
        break;

      case 'shipping_notification':
        await emailService.sendShippingNotification({
          to,
          orderNumber: data.orderNumber,
          trackingNumber: data.trackingNumber,
          estimatedDelivery: data.estimatedDelivery,
        });
        break;

      case 'order_delivered':
        await emailService.sendOrderDelivered({
          to,
          orderNumber: data.orderNumber,
        });
        break;

      case 'welcome':
        await emailService.sendWelcomeEmail({
          to,
          name: data.name,
        });
        break;

      default:
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid notification type' },
        });
    }

    res.json({
      success: true,
      message: 'Email sent successfully',
    });
  })
);

// Send SMS notification
router.post(
  '/sms',
  asyncHandler(async (req, res) => {
    const { type, phone, data } = req.body;

    switch (type) {
      case 'order_confirmation':
        await smsService.sendOrderConfirmation(
          phone,
          data.orderNumber,
          data.amount
        );
        break;

      case 'payment_confirmation':
        await smsService.sendPaymentConfirmation(
          phone,
          data.orderNumber,
          data.amount
        );
        break;

      case 'shipping_notification':
        await smsService.sendShippingNotification(phone, data.orderNumber);
        break;

      case 'delivery_notification':
        await smsService.sendDeliveryNotification(phone, data.orderNumber);
        break;

      case 'otp':
        await smsService.sendOtp(phone, data.otp);
        break;

      case 'low_stock_alert':
        await smsService.sendLowStockAlert(
          phone,
          data.productName,
          data.quantity
        );
        break;

      default:
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid notification type' },
        });
    }

    res.json({
      success: true,
      message: 'SMS sent successfully',
    });
  })
);

export default router;
