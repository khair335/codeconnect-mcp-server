import axios, { AxiosInstance } from 'axios';
import { randomBytes } from 'crypto';

export interface GitHubOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scope: string;
}

export interface GitHubTokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
}

export interface GitHubUser {
  id: number;
  login: string;
  name: string;
  email: string;
  avatar_url: string;
  type: string;
  company: string;
  location: string;
  bio: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export class GitHubAuthService {
  private config: GitHubOAuthConfig;
  private client: AxiosInstance;

  constructor(config: GitHubOAuthConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: 'https://github.com',
      timeout: 30000,
    });
  }

  /**
   * Generate OAuth authorization URL
   */
  generateAuthUrl(state?: string): string {
    const randomState = state || randomBytes(16).toString('hex');
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      scope: this.config.scope,
      state: randomState,
      response_type: 'code',
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string): Promise<GitHubTokenResponse> {
    try {
      const response = await this.client.post('/login/oauth/access_token', {
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        code,
        redirect_uri: this.config.redirectUri,
      }, {
        headers: {
          'Accept': 'application/json',
        },
      });

      if (response.data.error) {
        throw new Error(`GitHub OAuth error: ${response.data.error_description || response.data.error}`);
      }

      return response.data;
    } catch (error) {
      console.error('Error exchanging code for token:', error);
      throw new Error('Failed to exchange authorization code for access token');
    }
  }

  /**
   * Get user information using access token
   */
  async getUserInfo(accessToken: string): Promise<GitHubUser> {
    try {
      const response = await axios.get('https://api.github.com/user', {
        headers: {
          'Authorization': `token ${accessToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'MCP-Server/1.0.0',
        },
        timeout: 30000,
      });

      return response.data;
    } catch (error) {
      console.error('Error getting user info:', error);
      throw new Error('Failed to get GitHub user information');
    }
  }

  /**
   * Validate access token
   */
  async validateToken(accessToken: string): Promise<boolean> {
    try {
      await this.getUserInfo(accessToken);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Revoke access token (if supported by GitHub)
   * Note: GitHub doesn't support token revocation via API
   * Users need to revoke tokens manually in their GitHub settings
   */
  async revokeToken(): Promise<void> {
    console.warn('GitHub does not support token revocation via API. Users must revoke tokens manually in their GitHub settings.');
    // This is a placeholder since GitHub doesn't support token revocation
    // In a real implementation, you might want to track token status in your database
  }

  /**
   * Generate a secure state parameter for OAuth
   */
  generateSecureState(): string {
    return randomBytes(32).toString('hex');
  }

  /**
   * Verify state parameter to prevent CSRF attacks
   */
  verifyState(receivedState: string, originalState: string): boolean {
    return receivedState === originalState;
  }

  /**
   * Get OAuth configuration
   */
  getConfig(): GitHubOAuthConfig {
    return { ...this.config };
  }

  /**
   * Update OAuth configuration
   */
  updateConfig(newConfig: Partial<GitHubOAuthConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}
