/**
 * Rate Limiter utility for managing API request rates
 * Implements token bucket algorithm for rate limiting
 */
export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private readonly maxTokens: number;
  private readonly refillRate: number; // tokens per millisecond

  constructor(maxTokens: number, refillTimeMs: number) {
    this.maxTokens = maxTokens;
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
    this.refillRate = maxTokens / refillTimeMs;
  }

  /**
   * Wait for a token to become available
   * This method will block until a token is available
   */
  async waitForToken(): Promise<void> {
    while (this.tokens < 1) {
      this.refillTokens();
      if (this.tokens < 1) {
        // Wait a bit before checking again
        await this.sleep(100);
      }
    }
    this.tokens--;
  }

  /**
   * Try to acquire a token without waiting
   * Returns true if token was acquired, false otherwise
   */
  tryAcquireToken(): boolean {
    this.refillTokens();
    if (this.tokens >= 1) {
      this.tokens--;
      return true;
    }
    return false;
  }

  /**
   * Get current token count
   */
  getCurrentTokens(): number {
    this.refillTokens();
    return this.tokens;
  }

  /**
   * Get maximum token capacity
   */
  getMaxTokens(): number {
    return this.maxTokens;
  }

  /**
   * Refill tokens based on time elapsed
   */
  private refillTokens(): void {
    const now = Date.now();
    const timePassed = now - this.lastRefill;
    const tokensToAdd = timePassed * this.refillRate;
    
    this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
    this.lastRefill = now;
  }

  /**
   * Sleep utility for async operations
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Reset the rate limiter to full capacity
   */
  reset(): void {
    this.tokens = this.maxTokens;
    this.lastRefill = Date.now();
  }

  /**
   * Set custom token count (useful for testing or manual control)
   */
  setTokens(count: number): void {
    this.tokens = Math.max(0, Math.min(count, this.maxTokens));
  }
}
