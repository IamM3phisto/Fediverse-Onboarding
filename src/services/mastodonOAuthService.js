class MastodonOAuthService {
    constructor() {
        this.APP_NAME = "Onboarding App";
        this.APP_WEBSITE = "https://your-app-domain.com";
        this.APP_SCOPES = "read write follow";
        this.REDIRECT_URI = "urn:ietf:wg:oauth:2.0:oob"; // Out-of-band flow
    }

    /**
     * Register a new OAuth application with a Mastodon instance
     * @param {string} instanceUrl - The Mastodon instance URL
     * @returns {Promise<Object>} - App registration result
     */
    async registerApp(instanceUrl) {
        try {
            console.log(`🔐 Registering OAuth app with ${instanceUrl}...`);
            
            // Validate instance URL first
            if (!this.validateInstanceUrl(instanceUrl)) {
                throw new Error(`Invalid Mastodon instance URL: ${instanceUrl}`);
            }
            
            // Check instance health before attempting registration
            console.log(`🏥 Checking instance health before OAuth registration...`);
            const healthCheck = await this.checkInstanceHealth(instanceUrl);
            if (!healthCheck.success) {
                throw new Error(`Instance health check failed: ${healthCheck.error}`);
            }
            
            const form = new URLSearchParams({
                client_name: this.APP_NAME,
                redirect_uris: this.REDIRECT_URI,
                scopes: this.APP_SCOPES,
                website: this.APP_WEBSITE
            });

            console.log(`📤 Sending OAuth app registration request to ${instanceUrl}/api/v1/apps`);
            console.log(`📋 Registration data:`, {
                client_name: this.APP_NAME,
                redirect_uris: this.REDIRECT_URI,
                scopes: this.APP_SCOPES,
                website: this.APP_WEBSITE
            });

            const response = await fetch(`${instanceUrl}/api/v1/apps`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/x-www-form-urlencoded" 
                },
                body: form
            });

            console.log(`📡 Response status: ${response.status} ${response.statusText}`);
            console.log(`📡 Response headers:`, Object.fromEntries(response.headers.entries()));
            console.log(`📡 Response URL: ${response.url}`);
            console.log(`📡 Response type: ${response.type}`);
            console.log(`📡 Response redirected: ${response.redirected}`);

            if (!response.ok) {
                const errorData = await response.json();
                console.error(`❌ OAuth app registration failed:`, errorData);
                console.error(`❌ Error status: ${response.status}`);
                console.error(`❌ Error status text: ${response.statusText}`);
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            const appData = await response.json();
            console.log(`✅ OAuth app registered successfully on ${instanceUrl}`);
            console.log(`📊 App registration response:`, appData);
            console.log(`📊 Client ID: ${appData.client_id}`);
            console.log(`📊 Client Secret: ${appData.client_secret ? '***HIDDEN***' : 'NOT PROVIDED'}`);
            console.log(`📊 Redirect URI: ${appData.redirect_uri}`);
            console.log(`📊 Client Name: ${appData.client_name}`);
            console.log(`📊 Website: ${appData.website}`);
            
            return {
                success: true,
                app: appData,
                instance: instanceUrl,
                message: 'OAuth app registered successfully'
            };
        } catch (error) {
            console.error(`❌ Failed to register OAuth app on ${instanceUrl}:`, error);
            return {
                success: false,
                error: error.message,
                instance: instanceUrl,
                message: 'Failed to register OAuth app'
            };
        }
    }

    /**
     * Get OAuth authorization URL for user authentication
     * @param {string} instanceUrl - The Mastodon instance URL
     * @param {string} clientId - The OAuth client ID
     * @param {string} state - Random state parameter for security
     * @returns {string} - Authorization URL
     */
    getAuthorizationUrl(instanceUrl, clientId, state) {
        const params = new URLSearchParams({
            client_id: clientId,
            redirect_uri: this.REDIRECT_URI,
            scope: this.APP_SCOPES,
            response_type: 'code',
            state: state
        });

        return `${instanceUrl}/oauth/authorize?${params.toString()}`;
    }

    /**
     * Exchange authorization code for access token
     * @param {string} instanceUrl - The Mastodon instance URL
     * @param {string} clientId - The OAuth client ID
     * @param {string} clientSecret - The OAuth client secret
     * @param {string} code - The authorization code
     * @returns {Promise<Object>} - Token exchange result
     */
    async exchangeCodeForToken(instanceUrl, clientId, clientSecret, code) {
        try {
            console.log(`🔄 Exchanging authorization code for access token...`);
            console.log(`📋 Token exchange details:`, {
                instance: instanceUrl,
                clientId: clientId,
                clientSecret: clientSecret ? '***HIDDEN***' : 'NOT PROVIDED',
                code: code ? '***PROVIDED***' : 'NOT PROVIDED',
                redirectUri: this.REDIRECT_URI
            });
            
            const form = new URLSearchParams({
                client_id: clientId,
                client_secret: clientSecret,
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: this.REDIRECT_URI
            });

            console.log(`📤 Sending token exchange request to ${instanceUrl}/oauth/token`);
            console.log(`📋 Form data:`, {
                client_id: clientId,
                client_secret: '***HIDDEN***',
                grant_type: 'authorization_code',
                code: '***PROVIDED***',
                redirect_uri: this.REDIRECT_URI
            });

            const response = await fetch(`${instanceUrl}/oauth/token`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/x-www-form-urlencoded" 
                },
                body: form
            });

            console.log(`📡 Token exchange response status: ${response.status} ${response.statusText}`);
            console.log(`📡 Token exchange response headers:`, Object.fromEntries(response.headers.entries()));
            console.log(`📡 Token exchange response URL: ${response.url}`);
            console.log(`📡 Token exchange response type: ${response.type}`);

            if (!response.ok) {
                const errorData = await response.json();
                console.error(`❌ Token exchange failed:`, errorData);
                console.error(`❌ Error status: ${response.status}`);
                console.error(`❌ Error status text: ${response.statusText}`);
                console.error(`❌ Error details:`, errorData);
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            const tokenData = await response.json();
            console.log(`✅ Access token obtained successfully`);
            console.log(`📊 Token response data:`, tokenData);
            console.log(`📊 Access token: ${tokenData.access_token ? '***PROVIDED***' : 'NOT PROVIDED'}`);
            console.log(`📊 Token type: ${tokenData.token_type}`);
            console.log(`📊 Scope: ${tokenData.scope}`);
            console.log(`📊 Expires in: ${tokenData.expires_in} seconds`);
            console.log(`📊 Refresh token: ${tokenData.refresh_token ? '***PROVIDED***' : 'NOT PROVIDED'}`);
            
            return {
                success: true,
                token: tokenData,
                message: 'Access token obtained successfully'
            };
        } catch (error) {
            console.error(`❌ Failed to exchange code for token:`, error);
            return {
                success: false,
                error: error.message,
                message: 'Failed to obtain access token'
            };
        }
    }

    /**
     * Get user account information using access token
     * @param {string} instanceUrl - The Mastodon instance URL
     * @param {string} accessToken - The OAuth access token
     * @returns {Promise<Object>} - User account information
     */
    async getAccountInfo(instanceUrl, accessToken) {
        try {
            console.log(`👤 Fetching user account information...`);
            console.log(`📋 Account info request details:`, {
                instance: instanceUrl,
                accessToken: accessToken ? '***PROVIDED***' : 'NOT PROVIDED',
                endpoint: '/api/v1/accounts/verify_credentials'
            });
            
            const response = await fetch(`${instanceUrl}/api/v1/accounts/verify_credentials`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            console.log(`📡 Account info response status: ${response.status} ${response.statusText}`);
            console.log(`📡 Account info response headers:`, Object.fromEntries(response.headers.entries()));
            console.log(`📡 Account info response URL: ${response.url}`);
            console.log(`📡 Account info response type: ${response.type}`);

            if (!response.ok) {
                const errorData = await response.json();
                console.error(`❌ Failed to get account information:`, errorData);
                console.error(`❌ Error status: ${response.status}`);
                console.error(`❌ Error status text: ${response.statusText}`);
                console.error(`❌ Error details:`, errorData);
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            const accountData = await response.json();
            console.log(`✅ Account information retrieved successfully`);
            console.log(`📊 Account data:`, accountData);
            console.log(`📊 Username: @${accountData.username}`);
            console.log(`📊 Display name: ${accountData.display_name}`);
            console.log(`📊 Account ID: ${accountData.id}`);
            console.log(`📊 Created at: ${accountData.created_at}`);
            console.log(`📊 Followers count: ${accountData.followers_count}`);
            console.log(`📊 Following count: ${accountData.following_count}`);
            console.log(`📊 Statuses count: ${accountData.statuses_count}`);
            console.log(`📊 Bot: ${accountData.bot}`);
            console.log(`📊 Locked: ${accountData.locked}`);
            console.log(`📊 Verified: ${accountData.verified}`);
            
            return {
                success: true,
                account: accountData,
                message: 'Account information retrieved successfully'
            };
        } catch (error) {
            console.error(`❌ Failed to get account information:`, error);
            return {
                success: false,
                error: error.message,
                message: 'Failed to get account information'
            };
        }
    }

    /**
     * Create a new Mastodon account using OAuth (if the instance allows it)
     * @param {string} instanceUrl - The Mastodon instance URL
     * @param {string} accessToken - The OAuth access token
     * @param {Object} accountData - Account creation data
     * @returns {Promise<Object>} - Account creation result
     */
    async createAccountWithOAuth(instanceUrl, accessToken, accountData) {
        try {
            console.log(`🔄 Creating Mastodon account using OAuth...`);
            console.log(`📋 Account creation details:`, {
                instance: instanceUrl,
                accessToken: accessToken ? '***PROVIDED***' : 'NOT PROVIDED',
                username: accountData.username,
                email: accountData.email,
                password: accountData.password ? '***HIDDEN***' : 'NOT PROVIDED',
                locale: accountData.locale,
                reason: accountData.reason,
                endpoint: '/api/v1/accounts'
            });
            
            const requestBody = {
                username: accountData.username,
                email: accountData.email,
                password: accountData.password,
                agreement: true,
                locale: accountData.locale || 'en',
                reason: accountData.reason || 'Account created via OAuth onboarding process'
            };

            console.log(`📤 Sending account creation request to ${instanceUrl}/api/v1/accounts`);
            console.log(`📋 Request body:`, {
                ...requestBody,
                password: '***HIDDEN***'
            });
            console.log(`📋 Request headers:`, {
                'Authorization': `Bearer ${accessToken ? '***PROVIDED***' : 'NOT PROVIDED'}`,
                'Content-Type': 'application/json'
            });

            const response = await fetch(`${instanceUrl}/api/v1/accounts`, {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            console.log(`📡 Account creation response status: ${response.status} ${response.statusText}`);
            console.log(`📡 Account creation response headers:`, Object.fromEntries(response.headers.entries()));
            console.log(`📡 Account creation response URL: ${response.url}`);
            console.log(`📡 Account creation response type: ${response.type}`);

            if (!response.ok) {
                const errorData = await response.json();
                console.error(`❌ Failed to create account using OAuth:`, errorData);
                console.error(`❌ Error status: ${response.status}`);
                console.error(`❌ Error status text: ${response.statusText}`);
                console.error(`❌ Error details:`, errorData);
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            const account = await response.json();
            console.log(`✅ Account created successfully using OAuth`);
            console.log(`📊 Created account data:`, account);
            console.log(`📊 Account ID: ${account.id}`);
            console.log(`📊 Username: @${account.username}`);
            console.log(`📊 Display name: ${account.display_name}`);
            console.log(`📊 Created at: ${account.created_at}`);
            console.log(`📊 Email: ${account.email}`);
            console.log(`📊 Locked: ${account.locked}`);
            console.log(`📊 Bot: ${account.bot}`);
            console.log(`📊 Verified: ${account.verified}`);
            
            return {
                success: true,
                account: account,
                message: 'Account created successfully using OAuth'
            };
        } catch (error) {
            console.error(`❌ Failed to create account using OAuth:`, error);
            return {
                success: false,
                error: error.message,
                message: 'Failed to create account using OAuth'
            };
        }
    }

    /**
     * Generate a random state parameter for OAuth security
     * @returns {string} - Random state string
     */
    generateState() {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }

    /**
     * Store OAuth app credentials in localStorage
     * @param {string} instanceUrl - The Mastodon instance URL
     * @param {Object} appData - The OAuth app data
     */
    storeAppCredentials(instanceUrl, appData) {
        const credentials = {
            instance: instanceUrl,
            clientId: appData.client_id,
            clientSecret: appData.client_secret,
            registeredAt: new Date().toISOString()
        };
        
        localStorage.setItem(`mastodon_oauth_${instanceUrl.replace(/[^a-zA-Z0-9]/g, '_')}`, JSON.stringify(credentials));
        console.log(`💾 OAuth app credentials stored for ${instanceUrl}`);
    }

    /**
     * Get stored OAuth app credentials for an instance
     * @param {string} instanceUrl - The Mastodon instance URL
     * @returns {Object|null} - Stored credentials or null
     */
    getStoredAppCredentials(instanceUrl) {
        const key = `mastodon_oauth_${instanceUrl.replace(/[^a-zA-Z0-9]/g, '_')}`;
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : null;
    }

    /**
     * Clear stored OAuth app credentials for an instance
     * @param {string} instanceUrl - The Mastodon instance URL
     */
    clearStoredAppCredentials(instanceUrl) {
        const key = `mastodon_oauth_${instanceUrl.replace(/[^a-zA-Z0-9]/g, '_')}`;
        localStorage.removeItem(key);
        console.log(`🗑️ OAuth app credentials cleared for ${instanceUrl}`);
    }

    /**
     * Validate if a Mastodon instance URL is properly formatted
     * @param {string} instanceUrl - The instance URL to validate
     * @returns {boolean} - Whether the URL is valid
     */
    validateInstanceUrl(instanceUrl) {
        try {
            const url = new URL(instanceUrl);
            return url.protocol === 'https:' && url.hostname.includes('mastodon');
        } catch {
            return false;
        }
    }

    /**
     * Check if an instance is reachable and supports OAuth
     * @param {string} instanceUrl - The instance URL to check
     * @returns {Promise<Object>} - Instance health check result
     */
    async checkInstanceHealth(instanceUrl) {
        try {
            console.log(`🏥 Checking instance health for ${instanceUrl}...`);
            console.log(`📋 Health check details:`, {
                instance: instanceUrl,
                endpoint: '/api/v1/instance',
                method: 'GET'
            });
            
            // Check if instance is reachable
            const response = await fetch(`${instanceUrl}/api/v1/instance`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            console.log(`📡 Health check response status: ${response.status} ${response.statusText}`);
            console.log(`📡 Health check response headers:`, Object.fromEntries(response.headers.entries()));
            console.log(`📡 Health check response URL: ${response.url}`);
            console.log(`📡 Health check response type: ${response.type}`);

            if (!response.ok) {
                const errorData = await response.json();
                console.error(`❌ Instance health check failed:`, errorData);
                console.error(`❌ Error status: ${response.status}`);
                console.error(`❌ Error status text: ${response.statusText}`);
                console.error(`❌ Error details:`, errorData);
                throw new Error(`Instance not reachable: ${response.status}`);
            }

            const instanceData = await response.json();
            console.log(`✅ Instance ${instanceUrl} is healthy`);
            console.log(`📊 Instance data:`, instanceData);
            console.log(`📊 Instance title: ${instanceData.title}`);
            console.log(`📊 Instance version: ${instanceData.version}`);
            console.log(`📊 Instance description: ${instanceData.description}`);
            console.log(`📊 Instance email: ${instanceData.email}`);
            console.log(`📊 Instance stats:`, {
                userCount: instanceData.stats?.user_count,
                statusCount: instanceData.stats?.status_count,
                domainCount: instanceData.stats?.domain_count
            });
            console.log(`📊 Instance configuration:`, {
                maxTootChars: instanceData.configuration?.statuses?.max_characters,
                maxMediaAttachments: instanceData.configuration?.statuses?.max_media_attachments,
                maxPollOptions: instanceData.configuration?.polls?.max_options,
                maxPollOptionChars: instanceData.configuration?.polls?.max_option_characters
            });
            
            return {
                success: true,
                instance: instanceData,
                message: 'Instance is healthy and supports OAuth'
            };
        } catch (error) {
            console.error(`❌ Instance ${instanceUrl} health check failed:`, error);
            return {
                success: false,
                error: error.message,
                message: 'Instance health check failed'
            };
        }
    }

    /**
     * Get all stored OAuth app credentials
     * @returns {Array} - Array of stored credentials
     */
    getAllStoredCredentials() {
        const credentials = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('mastodon_oauth_')) {
                try {
                    const value = JSON.parse(localStorage.getItem(key));
                    credentials.push(value);
                } catch (e) {
                    console.warn(`Failed to parse stored credentials for ${key}`);
                }
            }
        }
        return credentials;
    }

    /**
     * Clear all stored OAuth credentials
     */
    clearAllStoredCredentials() {
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('mastodon_oauth_')) {
                keysToRemove.push(key);
            }
        }
        
        keysToRemove.forEach(key => {
            localStorage.removeItem(key);
            console.log(`🗑️ Cleared OAuth credentials for ${key}`);
        });
    }

    /**
     * Get OAuth session information
     * @returns {Object|null} - Current OAuth session or null
     */
    getCurrentSession() {
        const session = localStorage.getItem('mastodon_oauth_session');
        if (!session) return null;
        
        try {
            const sessionData = JSON.parse(session);
            
            // Check if session is expired
            if (sessionData.expiresAt && new Date(sessionData.expiresAt) < new Date()) {
                console.log('🕐 OAuth session expired, clearing...');
                this.clearCurrentSession();
                return null;
            }
            
            return sessionData;
        } catch (e) {
            console.warn('Failed to parse OAuth session');
            return null;
        }
    }

    /**
     * Clear current OAuth session
     */
    clearCurrentSession() {
        localStorage.removeItem('mastodon_oauth_session');
        console.log('🗑️ OAuth session cleared');
    }

    /**
     * Refresh OAuth access token (if supported by the instance)
     * @param {string} instanceUrl - The Mastodon instance URL
     * @param {string} clientId - The OAuth client ID
     * @param {string} clientSecret - The OAuth client secret
     * @param {string} refreshToken - The refresh token
     * @returns {Promise<Object>} - Token refresh result
     */
    async refreshAccessToken(instanceUrl, clientId, clientSecret, refreshToken) {
        try {
            console.log(`🔄 Refreshing access token...`);
            
            const form = new URLSearchParams({
                client_id: clientId,
                client_secret: clientSecret,
                grant_type: 'refresh_token',
                refresh_token: refreshToken
            });

            const response = await fetch(`${instanceUrl}/oauth/token`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/x-www-form-urlencoded" 
                },
                body: form
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            const tokenData = await response.json();
            console.log(`✅ Access token refreshed successfully`);
            
            // Update session with new token
            const currentSession = this.getCurrentSession();
            if (currentSession) {
                currentSession.accessToken = tokenData.access_token;
                currentSession.expiresAt = new Date(Date.now() + (tokenData.expires_in * 1000)).toISOString();
                localStorage.setItem('mastodon_oauth_session', JSON.stringify(currentSession));
            }
            
            return {
                success: true,
                token: tokenData,
                message: 'Access token refreshed successfully'
            };
        } catch (error) {
            console.error(`❌ Failed to refresh access token:`, error);
            return {
                success: false,
                error: error.message,
                message: 'Failed to refresh access token'
            };
        }
    }

    /**
     * Log a formatted section header for better console readability
     * @param {string} title - The section title
     * @param {string} emoji - The emoji icon
     */
    logSection(title, emoji = '📋') {
        console.log(`\n${emoji} ${title.toUpperCase()} ${emoji}`);
        console.log('='.repeat(title.length + 8));
    }

    /**
     * Log the complete request/response cycle for debugging
     * @param {string} method - HTTP method
     * @param {string} url - Request URL
     * @param {Object} requestData - Request data (headers, body)
     * @param {Object} response - Response object
     * @param {Object} responseData - Parsed response data
     */
    logRequestResponse(method, url, requestData, response, responseData) {
        this.logSection('Request/Response Cycle', '🔄');
        
        console.log(`📤 REQUEST:`);
        console.log(`   Method: ${method}`);
        console.log(`   URL: ${url}`);
        console.log(`   Headers:`, requestData.headers || {});
        if (requestData.body) {
            console.log(`   Body:`, requestData.body);
        }
        
        console.log(`\n📡 RESPONSE:`);
        console.log(`   Status: ${response.status} ${response.statusText}`);
        console.log(`   URL: ${response.url}`);
        console.log(`   Type: ${response.type}`);
        console.log(`   Headers:`, Object.fromEntries(response.headers.entries()));
        
        if (responseData) {
            console.log(`   Data:`, responseData);
        }
        
        console.log('='.repeat(50));
    }

    /**
     * Log error details in a formatted way
     * @param {string} operation - What operation failed
     * @param {Object} error - The error object
     * @param {Object} response - The response object (if available)
     */
    logError(operation, error, response = null) {
        this.logSection('Error Details', '❌');
        console.log(`Operation: ${operation}`);
        console.log(`Error: ${error.message}`);
        console.log(`Stack:`, error.stack);
        
        if (response) {
            console.log(`Response Status: ${response.status} ${response.statusText}`);
            console.log(`Response URL: ${response.url}`);
        }
        
        console.log('='.repeat(50));
    }
}

export default MastodonOAuthService;
