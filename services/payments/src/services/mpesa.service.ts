import axios from 'axios';
import crypto from 'crypto';
import { createLogger, formatKenyanPhone } from '@kenya-ecommerce/shared';

const logger = createLogger('mpesa-service');

export class MpesaService {
  private consumerKey: string;
  private consumerSecret: string;
  private shortcode: string;
  private passkey: string;
  private callbackUrl: string;
  private apiUrl: string;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    this.consumerKey = process.env.MPESA_CONSUMER_KEY!;
    this.consumerSecret = process.env.MPESA_CONSUMER_SECRET!;
    this.shortcode = process.env.MPESA_SHORTCODE!;
    this.passkey = process.env.MPESA_PASSKEY!;
    this.callbackUrl = process.env.MPESA_CALLBACK_URL!;
    this.apiUrl = process.env.MPESA_API_URL || 'https://sandbox.safaricom.co.ke';
  }

  private async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const auth = Buffer.from(`${this.consumerKey}:${this.consumerSecret}`).toString('base64');
      
      const response = await axios.get(
        `${this.apiUrl}/oauth/v1/generate?grant_type=client_credentials`,
        {
          headers: {
            Authorization: `Basic ${auth}`,
          },
        }
      );

      this.accessToken = response.data.access_token;
      // Token expires in 3599 seconds, cache for 3500 seconds to be safe
      this.tokenExpiry = Date.now() + 3500 * 1000;

      logger.info('M-Pesa access token obtained');

      return this.accessToken;
    } catch (error: any) {
      logger.error('Failed to get M-Pesa access token', error);
      throw new Error('Failed to authenticate with M-Pesa');
    }
  }

  private generatePassword(): string {
    const timestamp = this.getTimestamp();
    const data = `${this.shortcode}${this.passkey}${timestamp}`;
    return Buffer.from(data).toString('base64');
  }

  private getTimestamp(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}${month}${day}${hours}${minutes}${seconds}`;
  }

  async initiateSTKPush(phoneNumber: string, amount: number, accountReference: string, transactionDesc: string) {
    try {
      const accessToken = await this.getAccessToken();
      const formattedPhone = formatKenyanPhone(phoneNumber);
      const timestamp = this.getTimestamp();
      const password = this.generatePassword();

      const payload = {
        BusinessShortCode: this.shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(amount),
        PartyA: formattedPhone,
        PartyB: this.shortcode,
        PhoneNumber: formattedPhone,
        CallBackURL: this.callbackUrl,
        AccountReference: accountReference,
        TransactionDesc: transactionDesc,
      };

      const response = await axios.post(
        `${this.apiUrl}/mpesa/stkpush/v1/processrequest`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      logger.info('M-Pesa STK Push initiated', {
        phoneNumber: formattedPhone,
        amount,
        checkoutRequestId: response.data.CheckoutRequestID,
      });

      return {
        success: response.data.ResponseCode === '0',
        checkoutRequestId: response.data.CheckoutRequestID,
        merchantRequestId: response.data.MerchantRequestID,
        responseCode: response.data.ResponseCode,
        responseDescription: response.data.ResponseDescription,
        customerMessage: response.data.CustomerMessage,
      };
    } catch (error: any) {
      logger.error('M-Pesa STK Push failed', error);
      
      return {
        success: false,
        error: error.response?.data?.errorMessage || 'Failed to initiate payment',
        responseCode: error.response?.data?.errorCode || 'ERROR',
      };
    }
  }

  async querySTKPushStatus(checkoutRequestId: string) {
    try {
      const accessToken = await this.getAccessToken();
      const timestamp = this.getTimestamp();
      const password = this.generatePassword();

      const payload = {
        BusinessShortCode: this.shortcode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      };

      const response = await axios.post(
        `${this.apiUrl}/mpesa/stkpushquery/v1/query`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        resultCode: response.data.ResultCode,
        resultDesc: response.data.ResultDesc,
        merchantRequestId: response.data.MerchantRequestID,
        checkoutRequestId: response.data.CheckoutRequestID,
      };
    } catch (error: any) {
      logger.error('M-Pesa query failed', error);
      throw new Error('Failed to query payment status');
    }
  }

  validateCallback(payload: any): boolean {
    // In production, validate the callback signature
    // For now, just check if it has required fields
    return !!(
      payload.Body &&
      payload.Body.stkCallback &&
      payload.Body.stkCallback.CheckoutRequestID
    );
  }

  parseCallback(payload: any) {
    const callback = payload.Body.stkCallback;
    
    const result: any = {
      merchantRequestId: callback.MerchantRequestID,
      checkoutRequestId: callback.CheckoutRequestID,
      resultCode: callback.ResultCode,
      resultDesc: callback.ResultDesc,
    };

    // If successful, extract metadata
    if (callback.ResultCode === 0 && callback.CallbackMetadata) {
      const items = callback.CallbackMetadata.Item || [];
      
      items.forEach((item: any) => {
        switch (item.Name) {
          case 'Amount':
            result.amount = item.Value;
            break;
          case 'MpesaReceiptNumber':
            result.mpesaReceiptNumber = item.Value;
            break;
          case 'TransactionDate':
            result.transactionDate = item.Value;
            break;
          case 'PhoneNumber':
            result.phoneNumber = item.Value;
            break;
        }
      });
    }

    return result;
  }
}
