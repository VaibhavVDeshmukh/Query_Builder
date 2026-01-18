import { systemDb } from '../database/clients';
import { JWTService, TokenPair } from './jwt';
import { User, Role } from '../generated/system-client';

// Login credentials interface
export interface LoginCredentials {
  email: string;
  password: string;
}

// User with role information
export interface UserWithRole extends User {
  role: Role;
}

// Authentication result
export interface AuthResult {
  user: UserWithRole;
  tokens: TokenPair;
}

/**
 * Authentication Service
 * Handles user authentication, registration, and session management
 */
export class AuthService {
  /**
   * Authenticate user with email and password
   */
  static async login(credentials: LoginCredentials): Promise<AuthResult> {
    const { email, password } = credentials;

    // Find user with role information
    const user = await systemDb.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { role: true },
    });

    if (!user) {
      throw new Error('INVALID_CREDENTIALS');
    }

    // Verify password
    const isValidPassword = await JWTService.verifyPassword(password, user.password);
    if (!isValidPassword) {
      throw new Error('INVALID_CREDENTIALS');
    }

    // Generate tokens
    const tokens = JWTService.generateTokens(user.id, user.email, user.roleId);

    return {
      user,
      tokens,
    };
  }

  /**
   * Refresh access token using refresh token
   */
  static async refreshToken(refreshToken: string): Promise<{ accessToken: string; expiresIn: number }> {
    try {
      // Validate refresh token
      const payload = JWTService.validateRefreshToken(refreshToken);

      // Verify user still exists and is active
      const user = await systemDb.user.findUnique({
        where: { id: payload.userId },
        include: { role: true },
      });

      if (!user) {
        throw new Error('USER_NOT_FOUND');
      }

      // Generate new access token
      const accessToken = JWTService.refreshAccessToken(refreshToken);
      const expiresIn = JWTService['parseExpirationTime'](process.env.JWT_EXPIRES_IN || '1h');

      return {
        accessToken,
        expiresIn,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('TOKEN_REFRESH_FAILED');
    }
  }

  /**
   * Get user profile by user ID
   */
  static async getUserProfile(userId: string): Promise<UserWithRole> {
    const user = await systemDb.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user) {
      throw new Error('USER_NOT_FOUND');
    }

    return user;
  }

  /**
   * Validate user session and return user info
   */
  static async validateSession(accessToken: string): Promise<UserWithRole> {
    try {
      // Validate and decode token
      const payload = JWTService.validateAccessToken(accessToken);

      // Get current user information
      const user = await this.getUserProfile(payload.userId);

      // Verify token data matches current user data
      if (user.email !== payload.email || user.roleId !== payload.roleId) {
        throw new Error('TOKEN_USER_MISMATCH');
      }

      return user;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('SESSION_VALIDATION_FAILED');
    }
  }

  /**
   * Create a new user (for admin use)
   */
  static async createUser(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    roleId: string;
  }): Promise<UserWithRole> {
    const { email, password, firstName, lastName, roleId } = userData;

    // Check if user already exists
    const existingUser = await systemDb.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      throw new Error('USER_ALREADY_EXISTS');
    }

    // Verify role exists
    const role = await systemDb.role.findUnique({
      where: { id: roleId },
    });

    if (!role) {
      throw new Error('INVALID_ROLE');
    }

    // Hash password
    const hashedPassword = await JWTService.hashPassword(password);

    // Create user
    const user = await systemDb.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        firstName,
        lastName,
        roleId,
      },
      include: { role: true },
    });

    return user;
  }

  /**
   * Update user password
   */
  static async updatePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    // Get user
    const user = await systemDb.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('USER_NOT_FOUND');
    }

    // Verify current password
    const isValidPassword = await JWTService.verifyPassword(currentPassword, user.password);
    if (!isValidPassword) {
      throw new Error('INVALID_CURRENT_PASSWORD');
    }

    // Hash new password
    const hashedNewPassword = await JWTService.hashPassword(newPassword);

    // Update password
    await systemDb.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });
  }

  /**
   * Check if email is available
   */
  static async isEmailAvailable(email: string): Promise<boolean> {
    const user = await systemDb.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    return !user;
  }
}