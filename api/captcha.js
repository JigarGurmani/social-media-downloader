// CAPTCHA validation for SocialMediaDL
// This is a demonstration of how CAPTCHA validation would work on the server side

const axios = require('axios');

class CaptchaValidator {
    constructor() {
        // In a real implementation, these would be stored as environment variables
        this.secretKey = 'your-recaptcha-secret-key-here';
        this.verifyUrl = 'https://www.google.com/recaptcha/api/siteverify';
    }

    // Validate reCAPTCHA response
    async validateRecaptcha(responseToken, remoteIp = null) {
        try {
            // Skip validation in development mode
            if (process.env.NODE_ENV === 'development') {
                console.log('Skipping CAPTCHA validation in development mode');
                return { success: true };
            }

            // Prepare the validation request
            const params = new URLSearchParams();
            params.append('secret', this.secretKey);
            params.append('response', responseToken);
            
            if (remoteIp) {
                params.append('remoteip', remoteIp);
            }

            // Send validation request to Google
            const response = await axios.post(this.verifyUrl, params, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            // Return validation result
            return {
                success: response.data.success,
                challengeTs: response.data.challenge_ts,
                hostname: response.data.hostname,
                errorCodes: response.data['error-codes'] || []
            };
        } catch (error) {
            console.error('CAPTCHA validation error:', error.message);
            return {
                success: false,
                error: 'Failed to validate CAPTCHA'
            };
        }
    }

    // Middleware for Express.js to validate CAPTCHA on API requests
    captchaMiddleware() {
        return async (req, res, next) => {
            try {
                const { 'g-recaptcha-response': recaptchaResponse } = req.body;
                
                // Check if CAPTCHA response is provided
                if (!recaptchaResponse) {
                    return res.status(400).json({
                        success: false,
                        error: 'CAPTCHA verification is required'
                    });
                }

                // Validate CAPTCHA
                const validation = await this.validateRecaptcha(
                    recaptchaResponse, 
                    req.connection.remoteAddress
                );

                // Check validation result
                if (!validation.success) {
                    return res.status(400).json({
                        success: false,
                        error: 'CAPTCHA verification failed',
                        details: validation.errorCodes
                    });
                }

                // CAPTCHA is valid, proceed to next middleware
                next();
            } catch (error) {
                console.error('CAPTCHA middleware error:', error.message);
                return res.status(500).json({
                    success: false,
                    error: 'Internal server error during CAPTCHA validation'
                });
            }
        };
    }
}

// Cloudflare-specific security headers
const cloudflareSecurityHeaders = (req, res, next) => {
    // Set security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // Content Security Policy
    res.setHeader('Content-Security-Policy', 
        "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://static.cloudflareinsights.com; " +
        "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; " +
        "img-src 'self' data: https:; " +
        "connect-src 'self' https://api.socialmediadl.example.com;"
    );
    
    next();
};

// Rate limiting to prevent abuse
class RateLimiter {
    constructor() {
        this.requests = new Map();
        this.limit = 10; // 10 requests
        this.windowMs = 60000; // per minute
    }

    // Middleware for rate limiting
    rateLimitMiddleware() {
        return (req, res, next) => {
            const ip = req.connection.remoteAddress;
            const now = Date.now();
            const requests = this.requests.get(ip) || [];
            
            // Filter out old requests outside the window
            const recentRequests = requests.filter(timestamp => 
                now - timestamp < this.windowMs
            );
            
            // Check if limit is exceeded
            if (recentRequests.length >= this.limit) {
                return res.status(429).json({
                    success: false,
                    error: 'Too many requests. Please try again later.'
                });
            }
            
            // Add current request
            recentRequests.push(now);
            this.requests.set(ip, recentRequests);
            
            next();
        };
    }
}

// Export classes and middleware
module.exports = {
    CaptchaValidator,
    cloudflareSecurityHeaders,
    RateLimiter
};