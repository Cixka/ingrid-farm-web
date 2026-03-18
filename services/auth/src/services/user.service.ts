import { pool } from '../db/init';
import {
  NotFoundError,
  ValidationError,
  createLogger,
  validateEmail,
  validateAddress,
} from '@kenya-ecommerce/shared';

const logger = createLogger('user-service');

export class UserService {
  async getProfile(userId: string) {
    const result = await pool.query(
      `SELECT u.id, u.email, u.phone, u.first_name, u.last_name, u.role, 
              u.preferred_language, u.created_at, u.last_login, u.is_verified,
              json_agg(
                json_build_object(
                  'id', a.id,
                  'label', a.label,
                  'street', a.street,
                  'city', a.city,
                  'county', a.county,
                  'postal_code', a.postal_code,
                  'country', a.country,
                  'phone', a.phone,
                  'is_default', a.is_default
                )
              ) FILTER (WHERE a.id IS NOT NULL) as addresses
       FROM users u
       LEFT JOIN addresses a ON u.id = a.user_id
       WHERE u.id = $1
       GROUP BY u.id`,
      [userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('User');
    }

    return result.rows[0];
  }

  async updateProfile(userId: string, data: any) {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.email) {
      if (!validateEmail(data.email)) {
        throw new ValidationError('Invalid email format');
      }
      updates.push(`email = $${paramCount++}`);
      values.push(data.email.toLowerCase());
    }

    if (data.first_name) {
      updates.push(`first_name = $${paramCount++}`);
      values.push(data.first_name);
    }

    if (data.last_name) {
      updates.push(`last_name = $${paramCount++}`);
      values.push(data.last_name);
    }

    if (data.preferred_language) {
      updates.push(`preferred_language = $${paramCount++}`);
      values.push(data.preferred_language);
    }

    if (updates.length === 0) {
      throw new ValidationError('No valid fields to update');
    }

    values.push(userId);

    const result = await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    logger.info('User profile updated', { userId });

    return result.rows[0];
  }

  async addAddress(userId: string, addressData: any) {
    const validation = validateAddress(addressData);
    if (!validation.valid) {
      throw new ValidationError('Address validation failed', validation.errors);
    }

    // If this is set as default, unset other defaults
    if (addressData.is_default) {
      await pool.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [userId]);
    }

    const result = await pool.query(
      `INSERT INTO addresses (user_id, label, street, city, county, postal_code, country, phone, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        userId,
        addressData.label,
        addressData.street,
        addressData.city,
        addressData.county,
        addressData.postal_code || '',
        addressData.country,
        addressData.phone,
        addressData.is_default || false,
      ]
    );

    logger.info('Address added', { userId, addressId: result.rows[0].id });

    return result.rows[0];
  }

  async updateAddress(userId: string, addressId: string, addressData: any) {
    const validation = validateAddress(addressData);
    if (!validation.valid) {
      throw new ValidationError('Address validation failed', validation.errors);
    }

    // Verify address belongs to user
    const checkResult = await pool.query(
      'SELECT id FROM addresses WHERE id = $1 AND user_id = $2',
      [addressId, userId]
    );

    if (checkResult.rows.length === 0) {
      throw new NotFoundError('Address');
    }

    // If this is set as default, unset other defaults
    if (addressData.is_default) {
      await pool.query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1 AND id != $2',
        [userId, addressId]
      );
    }

    const result = await pool.query(
      `UPDATE addresses 
       SET label = $1, street = $2, city = $3, county = $4, postal_code = $5, 
           country = $6, phone = $7, is_default = $8
       WHERE id = $9 AND user_id = $10
       RETURNING *`,
      [
        addressData.label,
        addressData.street,
        addressData.city,
        addressData.county,
        addressData.postal_code || '',
        addressData.country,
        addressData.phone,
        addressData.is_default || false,
        addressId,
        userId,
      ]
    );

    logger.info('Address updated', { userId, addressId });

    return result.rows[0];
  }

  async deleteAddress(userId: string, addressId: string) {
    const result = await pool.query(
      'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id',
      [addressId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Address');
    }

    logger.info('Address deleted', { userId, addressId });
  }

  async setDefaultAddress(userId: string, addressId: string) {
    // Verify address belongs to user
    const checkResult = await pool.query(
      'SELECT id FROM addresses WHERE id = $1 AND user_id = $2',
      [addressId, userId]
    );

    if (checkResult.rows.length === 0) {
      throw new NotFoundError('Address');
    }

    // Unset all defaults
    await pool.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [userId]);

    // Set new default
    await pool.query('UPDATE addresses SET is_default = true WHERE id = $1', [addressId]);

    logger.info('Default address updated', { userId, addressId });
  }
}
