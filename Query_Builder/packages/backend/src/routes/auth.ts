import { Router, Request, Response } from 'express';
import { AuthService, LoginCredentials } from '../auth/auth.service';
import { authenticate } from '../auth/auth.middleware';
import { authRateLimit } from '../middleware/rateLimiting';

const router = Router();

// Error response interface
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
  };
}

// Success response interface
interface SuccessResponse<T = any> {
  success: true;
  data: T;
  timestamp: string;
}

/**
 * Generate a unique request ID for error tracking
 */
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create standardized error response
 */
function createErrorResponse(
  code: string,
  message: string,
  details?: Record<string, any>
): ErrorResponse {
  return {
    error: {
      code,
      message,
      details,
      timestamp: new Date().toISOString(),
      requestId: generateRequestId(),
    },
  };
}

/**
 * Create standardized success response
 */
function createSuccessResponse<T>(data: T): SuccessResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };
}

/**
 * POST /auth/login
 * Authenticate user with email and password
 */
router.post('/login', authRateLimit, async (req: Request, res: Response) => {
  try {
    const { email, password }: LoginCredentials = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json(
        createErrorResponse(
          'VALIDATION_ERROR',
          'Email and password are required',
          { missingFields: { email: !email, password: !password } }
        )
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json(
        createErrorResponse(
          'VALIDATION_ERROR',
          'Invalid email format'
        )
      );
    }

    // Authenticate user
    const authResult = await AuthService.login({ email, password });

    // Return success response with tokens and user info
    res.json(
      createSuccessResponse({
        user: {
          id: authResult.user.id,
          email: authResult.user.email,
          firstName: authResult.user.firstName,
          lastName: authResult.user.lastName,
          role: {
            id: authResult.user.role.id,
            name: authResult.user.role.name,
            description: authResult.user.role.description,
          },
        },
        tokens: authResult.tokens,
      })
    );
  } catch (error) {
    console.error('Login error:', error);

    if (error instanceof Error) {
      switch (error.message) {
        case 'INVALID_CREDENTIALS':
          return res.status(401).json(
            createErrorResponse(
              'INVALID_CREDENTIALS',
              'Invalid email or password'
            )
          );
        default:
          return res.status(500).json(
            createErrorResponse(
              'AUTHENTICATION_FAILED',
              'Authentication failed due to server error'
            )
          );
      }
    }

    res.status(500).json(
      createErrorResponse(
        'INTERNAL_SERVER_ERROR',
        'An unexpected error occurred during authentication'
      )
    );
  }
});

/**
 * POST /auth/refresh
 * Refresh access token using refresh token
 */
router.post('/refresh', authRateLimit, async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    // Validate refresh token presence
    if (!refreshToken) {
      return res.status(400).json(
        createErrorResponse(
          'VALIDATION_ERROR',
          'Refresh token is required',
          { missingFields: { refreshToken: true } }
        )
      );
    }

    // Refresh the access token
    const result = await AuthService.refreshToken(refreshToken);

    // Return new access token
    res.json(
      createSuccessResponse({
        accessToken: result.accessToken,
        expiresIn: result.expiresIn,
      })
    );
  } catch (error) {
    console.error('Token refresh error:', error);

    if (error instanceof Error) {
      switch (error.message) {
        case 'TOKEN_EXPIRED':
          return res.status(401).json(
            createErrorResponse(
              'TOKEN_EXPIRED',
              'Refresh token has expired'
            )
          );
        case 'INVALID_TOKEN':
          return res.status(401).json(
            createErrorResponse(
              'INVALID_TOKEN',
              'Invalid refresh token'
            )
          );
        case 'INVALID_TOKEN_TYPE':
          return res.status(401).json(
            createErrorResponse(
              'INVALID_TOKEN_TYPE',
              'Token is not a valid refresh token'
            )
          );
        case 'USER_NOT_FOUND':
          return res.status(401).json(
            createErrorResponse(
              'USER_NOT_FOUND',
              'User associated with token no longer exists'
            )
          );
        case 'TOKEN_REFRESH_FAILED':
          return res.status(401).json(
            createErrorResponse(
              'TOKEN_REFRESH_FAILED',
              'Failed to refresh token'
            )
          );
        default:
          return res.status(500).json(
            createErrorResponse(
              'TOKEN_REFRESH_ERROR',
              'Token refresh failed due to server error'
            )
          );
      }
    }

    res.status(500).json(
      createErrorResponse(
        'INTERNAL_SERVER_ERROR',
        'An unexpected error occurred during token refresh'
      )
    );
  }
});

/**
 * GET /auth/me
 * Get current user profile information
 * Requires authentication
 */
router.get('/me', authenticate(), async (req: Request, res: Response) => {
  try {
    // User ID is set by auth middleware
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json(
        createErrorResponse(
          'AUTHENTICATION_REQUIRED',
          'User authentication required'
        )
      );
    }

    // Get user profile
    const user = await AuthService.getUserProfile(userId);

    // Return user profile (excluding sensitive data)
    res.json(
      createSuccessResponse({
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: {
            id: user.role.id,
            name: user.role.name,
            description: user.role.description,
          },
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      })
    );
  } catch (error) {
    console.error('Get user profile error:', error);

    if (error instanceof Error) {
      switch (error.message) {
        case 'USER_NOT_FOUND':
          return res.status(404).json(
            createErrorResponse(
              'USER_NOT_FOUND',
              'User profile not found'
            )
          );
        default:
          return res.status(500).json(
            createErrorResponse(
              'PROFILE_FETCH_ERROR',
              'Failed to retrieve user profile'
            )
          );
      }
    }

    res.status(500).json(
      createErrorResponse(
        'INTERNAL_SERVER_ERROR',
        'An unexpected error occurred while retrieving user profile'
      )
    );
  }
});

export default router;