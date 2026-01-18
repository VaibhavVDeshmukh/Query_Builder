import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

// JWT Payload interface
export interface JWTPayload {
  userId: string;
  email: string;
  roleId: string;
  type: 'access' | 'refresh';
}

// Token pair interface
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * JWT Authentication Service
 * Handles token generation, validation, and password hashing
 */
export class JWTService {
  /**
   * Generate access and refresh token pair
   */
  static generateTokens(userId: string, email: string, roleId: string): TokenPair {
    const accessPayload: JWTPayload = {
      userId,
      email,
      roleId,
      type: 'access',
    };

    const refreshPayload: JWTPayload = {
      userId,
      email,
      roleId,
      type: 'refresh',
    };

    const signOptions: SignOptions = {
      expiresIn: '1h',
      issuer: 'query-builder-platform',
      audience: 'query-builder-users',
    };

    const accessToken = jwt.sign(accessPayload, JWT_SECRET, signOptions);

    const refreshSignOptions: SignOptions = {
      expiresIn: '7d',
      issuer: 'query-builder-platform',
      audience: 'query-builder-users',
    };

    const refreshToken = jwt.sign(refreshPayload, JWT_SECRET, refreshSignOptions);

    // Calculate expiration time in seconds
    const expiresIn = this.parseExpirationTime('1h');

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  /**
   * Validate and decode JWT token
   */
  static validateToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, JWT_SECRET, {
        issuer: 'query-builder-platform',
        audience: 'query-builder-users',
      }) as JWTPayload;

      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('TOKEN_EXPIRED');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('INVALID_TOKEN');
      }
      throw new Error('TOKEN_VALIDATION_FAILED');
    }
  }

  /**
   * Validate access token specifically
   */
  static validateAccessToken(token: string): JWTPayload {
    const payload = this.validateToken(token);
    
    if (payload.type !== 'access') {
      throw new Error('INVALID_TOKEN_TYPE');
    }

    return payload;
  }

  /**
   * Validate refresh token specifically
   */
  static validateRefreshToken(token: string): JWTPayload {
    const payload = this.validateToken(token);
    
    if (payload.type !== 'refresh') {
      throw new Error('INVALID_TOKEN_TYPE');
    }

    return payload;
  }

  /**
   * Generate new access token from refresh token
   */
  static refreshAccessToken(refreshToken: string): string {
    const payload = this.validateRefreshToken(refreshToken);
    
    const newAccessPayload: JWTPayload = {
      userId: payload.userId,
      email: payload.email,
      roleId: payload.roleId,
      type: 'access',
    };

    const signOptions: SignOptions = {
      expiresIn: '1h',
      issuer: 'query-builder-platform',
      audience: 'query-builder-users',
    };

    return jwt.sign(newAccessPayload, JWT_SECRET, signOptions);
  }

  /**
   * Hash password using bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  /**
   * Verify password against hash
   */
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Parse expiration time string to seconds
   */
  private static parseExpirationTime(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) {
      return 3600; // Default to 1 hour
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 60 * 60;
      case 'd':
        return value * 60 * 60 * 24;
      default:
        return 3600;
    }
  }

  /**
   * Check if token is expired (without throwing)
   */
  static isTokenExpired(token: string): boolean {
    try {
      jwt.verify(token, JWT_SECRET);
      return false;
    } catch (error) {
      return error instanceof jwt.TokenExpiredError;
    }
  }

  /**
   * Decode token without verification (for debugging)
   */
  static decodeToken(token: string): JWTPayload | null {
    try {
      return jwt.decode(token) as JWTPayload;
    } catch {
      return null;
    }
  }
}