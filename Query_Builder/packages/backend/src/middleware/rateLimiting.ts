import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import { RBACService } from '../auth/rbac.service';
import { SecurityLogger, SecurityViolationType, SecuritySeverity } from '../security/securityLogger';

// Rate limit configuration interface
interface RateLimitConfig {
  windowMs: number;
  max: number;
  message: string;
  standardHeaders: boolean;
  legacyHeaders: boolean;
}

// Default rate limit configurations for different endpoint types
const DEFAULT_CONFIGS = {
  // General API endpoints - 100 requests per 15 minutes
  general: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: 'Too many requests from this IP, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
  },
  
  // Authentication endpoints - 5 login attempts per 15 minutes
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: 'Too many authentication attempts, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
  },
  
  // Query execution - 50 queries per 15 minutes for regular users
  query: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50,
    message: 'Too many query requests, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
  },
  
  // Export endpoints - 10 exports per hour
  export: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
    message: 'Too many export requests, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
  },
  
  // Metadata refresh - 5 requests per hour (admin only typically)
  metadata: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5,
    message: 'Too many metadata refresh requests, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
  },
} as const;

/**
 * Rate Limiting Middleware
 * Provides configurable rate limiting with admin bypass functionality
 */
export class RateLimitingMiddleware {
  
  /**
   * Create a rate limiter with admin bypass functionality
   */
  static createRateLimiter(config: RateLimitConfig) {
    return rateLimit({
      ...config,
      // Custom key generator that includes user ID for authenticated requests
      keyGenerator: (req: Request): string => {
        // Use user ID if authenticated, otherwise fall back to IP
        if (req.user?.id) {
          return `user:${req.user.id}`;
        }
        return `ip:${req.ip}`;
      },
      
      // Skip rate limiting for admin users or in test environment
      skip: async (req: Request): Promise<boolean> => {
        try {
          // Skip rate limiting in test environment
          if (process.env.NODE_ENV === 'test') {
            return true;
          }
          
          // Skip rate limiting if user is admin
          if (req.user?.id) {
            const isAdmin = await RBACService.hasRoleOrInherits(req.user.id, 'admin');
            return isAdmin;
          }
          return false;
        } catch (error) {
          // If there's an error checking admin status, don't skip rate limiting
          console.error('Error checking admin status for rate limiting:', error);
          return false;
        }
      },
      
      // Custom error handler
      handler: async (req: Request, res: Response): Promise<void> => {
        // Log the rate limit violation
        await SecurityLogger.logRateLimitViolation(
          req,
          'general_api',
          0, // Current count not available in this context
          config.max
        );
        
        const errorResponse = {
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: config.message,
            timestamp: new Date().toISOString(),
            retryAfter: Math.ceil(config.windowMs / 1000), // seconds
          },
        };
        
        res.status(429).json(errorResponse);
      },
      
      // Store rate limit info in headers
      standardHeaders: config.standardHeaders,
      legacyHeaders: config.legacyHeaders,
    });
  }
  
  /**
   * General API rate limiter
   */
  static general() {
    return this.createRateLimiter(DEFAULT_CONFIGS.general);
  }
  
  /**
   * Authentication endpoints rate limiter
   */
  static auth() {
    return this.createRateLimiter(DEFAULT_CONFIGS.auth);
  }
  
  /**
   * Query execution rate limiter
   */
  static query() {
    return this.createRateLimiter(DEFAULT_CONFIGS.query);
  }
  
  /**
   * Export endpoints rate limiter
   */
  static export() {
    return this.createRateLimiter(DEFAULT_CONFIGS.export);
  }
  
  /**
   * Metadata refresh rate limiter
   */
  static metadata() {
    return this.createRateLimiter(DEFAULT_CONFIGS.metadata);
  }
  
  /**
   * Custom rate limiter with specific configuration
   */
  static custom(config: Partial<RateLimitConfig>) {
    const fullConfig = {
      ...DEFAULT_CONFIGS.general,
      ...config,
    };
    return this.createRateLimiter(fullConfig);
  }
  
  /**
   * User-specific rate limiter that applies different limits based on user role
   */
  static userSpecific(baseConfig: RateLimitConfig) {
    return rateLimit({
      ...baseConfig,
      keyGenerator: (req: Request): string => {
        if (req.user?.id) {
          return `user:${req.user.id}`;
        }
        return `ip:${req.ip}`;
      },
      
      // Dynamic max based on user role
      max: async (req: Request): Promise<number> => {
        try {
          if (req.user?.id) {
            // Admin users get 10x the normal limit
            const isAdmin = await RBACService.hasRoleOrInherits(req.user.id, 'admin');
            if (isAdmin) {
              return baseConfig.max * 10;
            }
            
            // Premium users get 3x the normal limit
            const isPremium = await RBACService.hasRoleOrInherits(req.user.id, 'premium');
            if (isPremium) {
              return baseConfig.max * 3;
            }
          }
          
          return baseConfig.max;
        } catch (error) {
          console.error('Error determining user-specific rate limit:', error);
          return baseConfig.max;
        }
      },
      
      skip: async (req: Request): Promise<boolean> => {
        try {
          // Skip rate limiting in test environment
          if (process.env.NODE_ENV === 'test') {
            return true;
          }
          
          // Never skip for user-specific limits, but admins get higher limits
          return false;
        } catch (error) {
          return false;
        }
      },
      
      handler: async (req: Request, res: Response): Promise<void> => {
        // Log the rate limit violation
        await SecurityLogger.logRateLimitViolation(
          req,
          'user_specific',
          0, // Current count not available in this context
          baseConfig.max
        );
        
        const errorResponse = {
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: baseConfig.message,
            timestamp: new Date().toISOString(),
            retryAfter: Math.ceil(baseConfig.windowMs / 1000),
            userRole: req.user?.role?.name || 'anonymous',
          },
        };
        
        res.status(429).json(errorResponse);
      },
      
      standardHeaders: baseConfig.standardHeaders,
      legacyHeaders: baseConfig.legacyHeaders,
    });
  }
  
  /**
   * IP-based rate limiter (for unauthenticated requests)
   */
  static ipBased(config: RateLimitConfig) {
    return rateLimit({
      ...config,
      keyGenerator: (req: Request): string => {
        return `ip:${req.ip}`;
      },
      
      handler: async (req: Request, res: Response): Promise<void> => {
        // Log the rate limit violation
        await SecurityLogger.logRateLimitViolation(
          req,
          'ip_based',
          0, // Current count not available in this context
          config.max
        );
        
        const errorResponse = {
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: config.message,
            timestamp: new Date().toISOString(),
            retryAfter: Math.ceil(config.windowMs / 1000),
          },
        };
        
        res.status(429).json(errorResponse);
      },
    });
  }
}

// Export individual rate limiters for easy use
export const generalRateLimit = RateLimitingMiddleware.general();
export const authRateLimit = RateLimitingMiddleware.auth();
export const queryRateLimit = RateLimitingMiddleware.query();
export const exportRateLimit = RateLimitingMiddleware.export();
export const metadataRateLimit = RateLimitingMiddleware.metadata();

// Export the class and configurations
export { DEFAULT_CONFIGS };
export default RateLimitingMiddleware;