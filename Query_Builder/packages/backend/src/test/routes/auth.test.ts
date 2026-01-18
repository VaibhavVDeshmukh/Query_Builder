import request from 'supertest';
import app from '../../index';
import bcrypt from 'bcryptjs';
import { systemDb } from '../../database/clients';
import { AuthService } from '../../auth/auth.service';

describe('Authentication Endpoints', () => {
  let testUser: any;
  let testRole: any;
  const mockSystemDb = systemDb as any;

  beforeAll(async () => {
    // Create test role data
    testRole = {
      id: 'test-role-id',
      name: 'test-user',
      description: 'Test user role',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Create test user data
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    testUser = {
      id: 'test-user-id',
      email: 'test@example.com',
      password: hashedPassword,
      firstName: 'Test',
      lastName: 'User',
      roleId: testRole.id,
      role: testRole,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    
    // Setup conditional responses based on email
    mockSystemDb.user.findUnique.mockImplementation((args: any) => {
      if (args?.where?.email === testUser.email) {
        return Promise.resolve(testUser);
      }
      return Promise.resolve(null); // Non-existent user
    });
    
    mockSystemDb.role.findUnique.mockResolvedValue(testRole);
  });

  afterAll(async () => {
    // Clean up is handled by mocks
  });

  describe('POST /auth/login', () => {
    it('should authenticate user with valid credentials', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'testpassword123',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toMatchObject({
        id: testUser.id,
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
      });
      expect(response.body.data.user.role).toMatchObject({
        id: testRole.id,
        name: 'test-user',
      });
      expect(response.body.data.tokens).toHaveProperty('accessToken');
      expect(response.body.data.tokens).toHaveProperty('refreshToken');
      expect(response.body.data.tokens).toHaveProperty('expiresIn');
    });

    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should reject missing email', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          password: 'testpassword123',
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject missing password', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject invalid email format', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'invalid-email',
          password: 'testpassword123',
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject non-existent user', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'testpassword123',
        })
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });
  });

  describe('POST /auth/refresh', () => {
    let refreshToken: string;

    beforeAll(async () => {
      // Get a valid refresh token
      const authResult = await AuthService.login({
        email: 'test@example.com',
        password: 'testpassword123',
      });
      refreshToken = authResult.tokens.refreshToken;
    });

    it('should refresh access token with valid refresh token', async () => {
      const response = await request(app)
        .post('/auth/refresh')
        .send({
          refreshToken,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('expiresIn');
      expect(typeof response.body.data.accessToken).toBe('string');
      expect(typeof response.body.data.expiresIn).toBe('number');
    });

    it('should reject missing refresh token', async () => {
      const response = await request(app)
        .post('/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject invalid refresh token', async () => {
      const response = await request(app)
        .post('/auth/refresh')
        .send({
          refreshToken: 'invalid-token',
        })
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_TOKEN');
    });

    it('should reject access token as refresh token', async () => {
      // Get an access token
      const authResult = await AuthService.login({
        email: 'test@example.com',
        password: 'testpassword123',
      });
      const accessToken = authResult.tokens.accessToken;

      const response = await request(app)
        .post('/auth/refresh')
        .send({
          refreshToken: accessToken, // Using access token instead of refresh token
        })
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_TOKEN_TYPE');
    });
  });

  describe('GET /auth/me', () => {
    let accessToken: string;

    beforeAll(async () => {
      // Get a valid access token
      const authResult = await AuthService.login({
        email: 'test@example.com',
        password: 'testpassword123',
      });
      accessToken = authResult.tokens.accessToken;
    });

    it('should return user profile with valid token', async () => {
      const response = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toMatchObject({
        id: testUser.id,
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
      });
      expect(response.body.data.user.role).toMatchObject({
        id: testRole.id,
        name: 'test-user',
      });
      expect(response.body.data.user).toHaveProperty('createdAt');
      expect(response.body.data.user).toHaveProperty('updatedAt');
      // Should not include password
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/auth/me')
        .expect(401);

      expect(response.body.error.code).toBe('MISSING_TOKEN');
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_TOKEN');
    });

    it('should reject request with malformed authorization header', async () => {
      const response = await request(app)
        .get('/auth/me')
        .set('Authorization', 'InvalidFormat token')
        .expect(401);

      expect(response.body.error.code).toBe('MISSING_TOKEN');
    });

    it('should reject refresh token for profile access', async () => {
      // Get a refresh token
      const authResult = await AuthService.login({
        email: 'test@example.com',
        password: 'testpassword123',
      });
      const refreshToken = authResult.tokens.refreshToken;

      const response = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${refreshToken}`)
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_TOKEN');
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed JSON in login', async () => {
      const response = await request(app)
        .post('/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"invalid": json}')
        .expect(400);

      // Express should handle malformed JSON and return 400
    });

    it('should include proper error structure', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('timestamp');
      expect(response.body.error).toHaveProperty('requestId');
    });

    it('should include timestamp in all responses', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'testpassword123',
        })
        .expect(200);

      expect(response.body).toHaveProperty('timestamp');
      expect(new Date(response.body.timestamp)).toBeInstanceOf(Date);
    });
  });
});