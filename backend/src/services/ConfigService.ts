import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenv.config();

// Environment variable schema for validation
const envSchema = z.object({
  // Server Configuration
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  MCP_PORT: z.coerce.number().default(3002),

  // MongoDB Configuration
  MONGODB_URI: z.string().default('mongodb://localhost:27017/mcp_server'),
  MONGODB_USER: z.string().optional(),
  MONGODB_PASSWORD: z.string().optional(),

  // JWT Configuration
  JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters').optional(),
  JWT_EXPIRES_IN: z.string().default('24h'),

  // GitHub API Configuration
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GITHUB_CALLBACK_URL: z.string().url().optional(),
  GITHUB_SCOPE: z.string().default('repo user'),

  // Jira API Configuration
  JIRA_DOMAIN: z.string().optional(),
  JIRA_EMAIL: z.string().email().optional(),
  JIRA_API_TOKEN: z.string().optional(),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),

  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_FILE: z.string().default('logs/app.log'),

  // CORS Configuration
  CORS_ORIGIN: z.string().default('http://localhost:3000'),

  // Security
  BCRYPT_ROUNDS: z.coerce.number().default(12),
  SESSION_SECRET: z.string().min(32, 'Session secret must be at least 32 characters').optional(),

  // Development
  DEBUG: z.string().transform(val => val === 'true').default(false),
});

// Parse and validate environment variables
let config: z.infer<typeof envSchema>;

try {
  config = envSchema.parse(process.env);
  
  // Set fallback values for development
  if (config.NODE_ENV === 'development') {
    if (!config.JWT_SECRET) {
      config.JWT_SECRET = 'dev-jwt-secret-key-for-development-only-32-chars';
    }
    if (!config.SESSION_SECRET) {
      config.SESSION_SECRET = 'dev-session-secret-key-for-development-only-32-chars';
    }
  }
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('❌ Environment configuration validation failed:');
    error.issues.forEach(issue => {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    });
    process.exit(1);
  }
  throw error;
}

export class ConfigService {
  private static instance: ConfigService;
  private config: z.infer<typeof envSchema>;

  private constructor() {
    this.config = config;
  }

  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  /**
   * Get all configuration values
   */
  getAll(): z.infer<typeof envSchema> {
    return { ...this.config };
  }

  /**
   * Get a specific configuration value
   */
  get<K extends keyof z.infer<typeof envSchema>>(key: K): z.infer<typeof envSchema>[K] {
    return this.config[key];
  }

  /**
   * Check if running in development mode
   */
  isDevelopment(): boolean {
    return this.config.NODE_ENV === 'development';
  }

  /**
   * Check if running in production mode
   */
  isProduction(): boolean {
    return this.config.NODE_ENV === 'production';
  }

  /**
   * Check if running in test mode
   */
  isTest(): boolean {
    return this.config.NODE_ENV === 'test';
  }

  /**
   * Get GitHub OAuth configuration
   */
  getGitHubConfig() {
    return {
      clientId: this.config.GITHUB_CLIENT_ID,
      clientSecret: this.config.GITHUB_CLIENT_SECRET,
      callbackUrl: this.config.GITHUB_CALLBACK_URL,
      scope: this.config.GITHUB_SCOPE,
    };
  }

  /**
   * Get Jira configuration
   */
  getJiraConfig() {
    return {
      domain: this.config.JIRA_DOMAIN,
      email: this.config.JIRA_EMAIL,
      apiToken: this.config.JIRA_API_TOKEN,
    };
  }

  /**
   * Get database configuration
   */
  getDatabaseConfig() {
    return {
      uri: this.config.MONGODB_URI,
      user: this.config.MONGODB_USER,
      password: this.config.MONGODB_PASSWORD,
    };
  }

  /**
   * Get security configuration
   */
  getSecurityConfig() {
    return {
      jwtSecret: this.config.JWT_SECRET,
      jwtExpiresIn: this.config.JWT_EXPIRES_IN,
      bcryptRounds: this.config.BCRYPT_ROUNDS,
      sessionSecret: this.config.SESSION_SECRET,
    };
  }

  /**
   * Get rate limiting configuration
   */
  getRateLimitConfig() {
    return {
      windowMs: this.config.RATE_LIMIT_WINDOW_MS,
      maxRequests: this.config.RATE_LIMIT_MAX_REQUESTS,
    };
  }

  /**
   * Validate required configuration for specific features
   */
  validateGitHubConfig(): boolean {
    return !!(this.config.GITHUB_CLIENT_ID && this.config.GITHUB_CLIENT_SECRET);
  }

  validateJiraConfig(): boolean {
    return !!(this.config.JIRA_DOMAIN && this.config.JIRA_EMAIL && this.config.JIRA_API_TOKEN);
  }

  validateDatabaseConfig(): boolean {
    return !!this.config.MONGODB_URI;
  }

  /**
   * Get configuration summary for logging
   */
  getConfigSummary(): Record<string, any> {
    return {
      nodeEnv: this.config.NODE_ENV,
      port: this.config.PORT,
      mcpPort: this.config.MCP_PORT,
      githubEnabled: this.validateGitHubConfig(),
      jiraEnabled: this.validateJiraConfig(),
      databaseEnabled: this.validateDatabaseConfig(),
      debug: this.config.DEBUG,
      logLevel: this.config.LOG_LEVEL,
    };
  }
}

// Export singleton instance
export const configService = ConfigService.getInstance();

// Export types
export type Config = z.infer<typeof envSchema>;
