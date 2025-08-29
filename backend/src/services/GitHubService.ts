import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { RateLimiter } from '../utils/RateLimiter';

export interface GitHubIssue {
  id: number;
  number: number;
  title: string;
  body: string;
  state: 'open' | 'closed';
  created_at: string;
  updated_at: string;
  user: {
    login: string;
    avatar_url: string;
  };
  assignees: Array<{
    login: string;
    avatar_url: string;
  }>;
  labels: Array<{
    name: string;
    color: string;
  }>;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string;
  created_at: string;
  updated_at: string;
  owner: {
    login: string;
    type: 'User' | 'Organization';
  };
}

export interface GitHubComment {
  id: number;
  body: string;
  user: {
    login: string;
    avatar_url: string;
  };
  created_at: string;
  updated_at: string;
}

export interface CreateIssueRequest {
  title: string;
  body?: string;
  assignees?: string[];
  labels?: string[];
}

export interface CreateIssueResponse {
  id: number;
  number: number;
  title: string;
  state: string;
  created_at: string;
  html_url: string;
}

interface GitHubErrorResponse {
  message: string;
  documentation_url?: string;
}

export class GitHubService {
  private client: AxiosInstance;
  private rateLimiter: RateLimiter;

  constructor(accessToken: string) {
    this.rateLimiter = new RateLimiter(5000, 5000); // 5000 requests per hour
    
    this.client = axios.create({
      baseURL: 'https://api.github.com',
      headers: {
        'Authorization': `token ${accessToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'MCP-Server/1.0.0',
      },
      timeout: 30000, // 30 seconds
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor for rate limiting
    this.client.interceptors.request.use(async (config) => {
      await this.rateLimiter.waitForToken();
      return config;
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => {
        this.handleGitHubError(error);
        return Promise.reject(error);
      }
    );
  }

  private handleGitHubError(error: AxiosError): void {
    if (error.response) {
      const { status, data } = error.response;
      const errorData = data as GitHubErrorResponse;
      
      switch (status) {
        case 401:
          throw new Error('GitHub authentication failed. Please check your access token.');
        case 403:
          if (errorData?.message?.includes('rate limit')) {
            throw new Error('GitHub API rate limit exceeded. Please try again later.');
          }
          throw new Error('Access denied. You may not have permission to access this resource.');
        case 404:
          throw new Error('Resource not found. Please check the repository owner and name.');
        case 422:
          throw new Error('Validation failed. Please check your input parameters.');
        case 429:
          throw new Error('Rate limit exceeded. Please wait before making more requests.');
        default:
          throw new Error(`GitHub API error: ${status} - ${errorData?.message || 'Unknown error'}`);
      }
    } else if (error.request) {
      throw new Error('Network error: Unable to reach GitHub API. Please check your internet connection.');
    } else {
      throw new Error(`Request error: ${error.message}`);
    }
  }

  /**
   * List issues for a GitHub repository
   */
  async listIssues(
    owner: string, 
    repo: string, 
    state: 'open' | 'closed' | 'all' = 'open',
    perPage: number = 30,
    page: number = 1
  ): Promise<GitHubIssue[]> {
    try {
      const response = await this.client.get(`/repos/${owner}/${repo}/issues`, {
        params: {
          state,
          per_page: Math.min(perPage, 100), // GitHub max is 100
          page,
          sort: 'created',
          direction: 'desc',
        },
      });

      return response.data;
    } catch (error) {
      console.error(`Error listing issues for ${owner}/${repo}:`, error);
      throw error;
    }
  }

  /**
   * Create a new GitHub issue
   */
  async createIssue(
    owner: string, 
    repo: string, 
    issueData: CreateIssueRequest
  ): Promise<CreateIssueResponse> {
    try {
      const response = await this.client.post(`/repos/${owner}/${repo}/issues`, issueData);
      return response.data;
    } catch (error) {
      console.error(`Error creating issue in ${owner}/${repo}:`, error);
      throw error;
    }
  }

  /**
   * Add a comment to a GitHub issue
   */
  async commentIssue(
    owner: string, 
    repo: string, 
    issueNumber: number, 
    body: string
  ): Promise<GitHubComment> {
    try {
      const response = await this.client.post(
        `/repos/${owner}/${repo}/issues/${issueNumber}/comments`,
        { body }
      );
      return response.data;
    } catch (error) {
      console.error(`Error commenting on issue ${issueNumber} in ${owner}/${repo}:`, error);
      throw error;
    }
  }

  /**
   * Get repository statistics and information
   */
  async getRepositoryStats(owner: string, repo: string): Promise<GitHubRepository> {
    try {
      const response = await this.client.get(`/repos/${owner}/${repo}`);
      return response.data;
    } catch (error) {
      console.error(`Error getting repository stats for ${owner}/${repo}:`, error);
      throw error;
    }
  }

  /**
   * Get repository languages
   */
  async getRepositoryLanguages(owner: string, repo: string): Promise<Record<string, number>> {
    try {
      const response = await this.client.get(`/repos/${owner}/${repo}/languages`);
      return response.data;
    } catch (error) {
      console.error(`Error getting repository languages for ${owner}/${repo}:`, error);
      throw error;
    }
  }

  /**
   * Get repository contributors
   */
  async getRepositoryContributors(owner: string, repo: string): Promise<any[]> {
    try {
      const response = await this.client.get(`/repos/${owner}/${repo}/contributors`, {
        params: { per_page: 100 },
      });
      return response.data;
    } catch (error) {
      console.error(`Error getting repository contributors for ${owner}/${repo}:`, error);
      throw error;
    }
  }

  /**
   * Check if the access token is valid
   */
  async validateToken(): Promise<boolean> {
    try {
      await this.client.get('/user');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<any> {
    try {
      const response = await this.client.get('/user');
      return response.data;
    } catch (error) {
      console.error('Error getting current user:', error);
      throw error;
    }
  }

  /**
   * Get rate limiter instance for testing
   */
  getRateLimiter(): RateLimiter {
    return this.rateLimiter;
  }
}
