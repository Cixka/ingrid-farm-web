import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../db/init';
import { setSession, setOTP, getOTP, deleteOTP } from '../db/redis';
import {
  ValidationError,
  AuthenticationError,
  ConflictError,
  createLogger,
  validateEmail,
  validateKenyanPhone,
  validatePassword,
  formatKenyanPhone,
  UserRole,
  Language,
} from '@kenya-ecommerce/shared';

const logger = createLogger('auth-service');
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12');
const MAX_LOGIN_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5');
const LOCKOUT_DURATION = parseInt(process.env.LOCKOUT_DURATION_MINUTES || '15');

interface RegisterData {
  email: string;
  password: string;
  phone: string;
  first_name: string;
  last_name: string;
  preferred_language?: Language;
}

interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  async register(data: RegisterData) {
    // Validate email
    if (!validateEmail(data.email)) {
      throw new ValidationError('Invalid email format');
    }

    // Validate phone
    const formattedPhone = formatKenyanPhone(data.phone);
    if (!validateKenyanPhone(formattedPhone)) {
      throw new ValidationError('Invalid Kenyan phone number format');
    }

    // Validate password
    const passwordValidation = validatePassword(data.password);
    if (!passwordValidation.valid) {
      throw new ValidationError('Password validation failed', {
        password: passwordValidation.errors.join(', '),
      });
    }

    // Check if email or phone already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR phone = $2',
      [data.email.toLowerCase(), formattedPhone]
    );

    if (existingUser.rows.length > 0) {
      throw new ConflictError('Email or phone number already registered');
    }

    // Hash password
    const password_hash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

    // Create user
    const result = await pool.query(
      `INSERT INTO users (email, phone, password_hash, first_name, last_name, preferred_language, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, email, phone, first_name, last_name, role, preferred_language, created_at, is_verified`,
      [
        data.email.toLowerCase(),
        formattedPhone,
        password_hash,
        data.first_name,
        data.last_name,
        data.preferred_language || Language.English,
        UserRole.Customer,
      ]
    );

    const user = result.rows[0];
    logger.info('User registered successfully', { userId: user.id, email: user.email });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.role);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        preferred_language: user.preferred_language,
        is_verified: user.is_verified,
      },
      ...tokens,
    };
  }

  async login(data: LoginData) {
    // Get user
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1 AND is_active = true',
      [data.email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      throw new AuthenticationError('Invalid credentials');
    }

    const user = result.rows[0];

    // Check if account is locked
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      const minutesLeft = Math.ceil(
        (new Date(user.locked_until).getTime() - Date.now()) / 60000
      );
      throw new AuthenticationError(
        `Account locked. Try again in ${minutesLeft} minutes`
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(data.password, user.password_hash);

    if (!isValidPassword) {
      // Increment failed attempts
      const failedAttempts = user.failed_login_attempts + 1;
      
      if (failedAttempts >= MAX_LOGIN_ATTEMPTS) {
        // Lock account
        const lockedUntil = new Date(Date.now() + LOCKOUT_DURATION * 60000);
        await pool.query(
          'UPDATE users SET failed_login_attempts = $1, locked_until = $2 WHERE id = $3',
          [failedAttempts, lockedUntil, user.id]
        );
        
        logger.warn('Account locked due to failed login attempts', {
          userId: user.id,
          email: user.email,
        });
        
        throw new AuthenticationError(
          `Account locked for ${LOCKOUT_DURATION} minutes due to too many failed attempts`
        );
      }

      await pool.query(
        'UPDATE users SET failed_login_attempts = $1 WHERE id = $2',
        [failedAttempts, user.id]
      );

      throw new AuthenticationError('Invalid credentials');
    }

    // Reset failed attempts and update last login
    await pool.query(
      'UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    logger.info('User logged in successfully', { userId: user.id, email: user.email });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.role);

    // Create session
    await setSession(user.id, {
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        preferred_language: user.preferred_language,
        is_verified: user.is_verified,
      },
      ...tokens,
    };
  }

  async generateOTP(phone: string) {
    const formattedPhone = formatKenyanPhone(phone);
    if (!validateKenyanPhone(formattedPhone)) {
      throw new ValidationError('Invalid Kenyan phone number format');
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP in Redis with 5-minute expiry
    await setOTP(formattedPhone, otp, 300);

    logger.info('OTP generated', { phone: formattedPhone });

    // In production, send OTP via SMS service (Twilio, Africa's Talking)
    // For development, return OTP (remove in production)
    return { message: 'OTP sent successfully', otp: process.env.NODE_ENV === 'development' ? otp : undefined };
  }

  async loginWithOTP(phone: string, otp: string) {
    const formattedPhone = formatKenyanPhone(phone);
    
    // Verify OTP
    const storedOTP = await getOTP(formattedPhone);
    if (!storedOTP || storedOTP !== otp) {
      throw new AuthenticationError('Invalid or expired OTP');
    }

    // Delete OTP
    await deleteOTP(formattedPhone);

    // Get user
    const result = await pool.query(
      'SELECT * FROM users WHERE phone = $1 AND is_active = true',
      [formattedPhone]
    );

    if (result.rows.length === 0) {
      throw new AuthenticationError('User not found');
    }

    const user = result.rows[0];

    // Update last login
    await pool.query('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1', [user.id]);

    logger.info('User logged in with OTP', { userId: user.id, phone: user.phone });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.role);

    // Create session
    await setSession(user.id, {
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        preferred_language: user.preferred_language,
        is_verified: user.is_verified,
      },
      ...tokens,
    };
  }

  private async generateTokens(userId: string, role: string) {
    const accessToken = jwt.sign(
      { userId, role },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    const refreshToken = jwt.sign(
      { userId },
      process.env.REFRESH_TOKEN_SECRET!,
      { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
    );

    // Store refresh token
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [userId, refreshToken, expiresAt]
    );

    return { accessToken, refreshToken };
  }

  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET!) as any;

      // Check if refresh token exists and is valid
      const result = await pool.query(
        'SELECT * FROM refresh_tokens WHERE token = $1 AND user_id = $2 AND expires_at > CURRENT_TIMESTAMP',
        [refreshToken, decoded.userId]
      );

      if (result.rows.length === 0) {
        throw new AuthenticationError('Invalid refresh token');
      }

      // Get user
      const userResult = await pool.query('SELECT id, role FROM users WHERE id = $1', [
        decoded.userId,
      ]);

      if (userResult.rows.length === 0) {
        throw new AuthenticationError('User not found');
      }

      const user = userResult.rows[0];

      // Generate new tokens
      return await this.generateTokens(user.id, user.role);
    } catch (error) {
      throw new AuthenticationError('Invalid refresh token');
    }
  }
}
