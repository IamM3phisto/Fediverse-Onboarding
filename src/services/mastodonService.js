// Mastodon API Service for account creation and management
class MastodonService {
    constructor(instanceUrl) {
        this.instanceUrl = instanceUrl || 'https://mastodon.social'; // Default instance
        this.apiBase = `${this.instanceUrl}/api/v1`;
    }

    // Set the Mastodon instance URL
    setInstance(instanceUrl) {
        this.instanceUrl = instanceUrl;
        this.apiBase = `${this.instanceUrl}/api/v1`;
    }

    // Get available Mastodon instances
    async getInstances() {
        try {
            console.log('🌐 Fetching Mastodon instances...');
            
            // Try multiple data sources in case one requires authentication
            const dataSources = [
                {
                    name: 'instances.social API',
                    url: 'https://instances.social/api/1.0/instances/list?count=20&include_down=false&include_dead=false&sort_by=users&sort_order=desc',
                    requiresAuth: false
                },
                {
                    name: 'instances.social simple API',
                    url: 'https://instances.social/api/1.0/instances/list?count=20',
                    requiresAuth: false
                },
                {
                    name: 'instances.social basic API',
                    url: 'https://instances.social/api/1.0/instances/list',
                    requiresAuth: false
                },
                {
                    name: 'Mastodon.social instance info',
                    url: 'https://mastodon.social/api/v1/instance',
                    requiresAuth: false,
                    isInstanceInfo: true
                }
            ];
            
            let lastError = null;
            
            for (const source of dataSources) {
                try {
                    console.log(`🔄 Trying data source: ${source.name}`);
                    
                    // Add timeout to prevent hanging requests
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
                    
                    const fetchOptions = {
                        signal: controller.signal,
                        headers: {
                            'Accept': 'application/json',
                            'User-Agent': 'Mastodon-Onboarding-App/1.0'
                        }
                    };
                    
                    // Add authorization header if required (though we don't have credentials)
                    if (source.requiresAuth) {
                        fetchOptions.headers['Authorization'] = 'Bearer dummy-token';
                    }
                    
                    const response = await fetch(source.url, fetchOptions);
                    clearTimeout(timeoutId);
                    
                    if (response.ok) {
                        const data = await response.json();
                        console.log(`📡 ${source.name} response:`, data);
                        
                        let instancesArray = null;
                        
                        if (source.isInstanceInfo) {
                            // Handle single instance info response
                            instancesArray = [{
                                name: data.title || 'Mastodon.social',
                                url: 'https://mastodon.social',
                                users: data.stats?.user_count || '100000+',
                                status: 'up',
                                uptime: 99.9
                            }];
                        } else if (data && data.instances && Array.isArray(data.instances)) {
                            // Standard format
                            instancesArray = data.instances;
                        } else if (data && Array.isArray(data)) {
                            // Direct array format
                            instancesArray = data;
                        } else if (data && typeof data === 'object') {
                            // Check for other possible property names
                            const possibleKeys = ['data', 'results', 'list', 'items'];
                            for (const key of possibleKeys) {
                                if (data[key] && Array.isArray(data[key])) {
                                    instancesArray = data[key];
                                    console.log(`📋 Found instances in '${key}' property`);
                                    break;
                                }
                            }
                        }
                        
                        if (!instancesArray || !Array.isArray(instancesArray)) {
                            console.warn(`⚠️ Unexpected response structure from ${source.name}, trying next source`);
                            lastError = new Error(`Invalid response structure from ${source.name}`);
                            continue;
                        }
                        
                        // Validate each instance has required properties
                        const validInstances = instancesArray.filter(instance => {
                            return instance && typeof instance === 'object' && instance.url;
                        });
                        
                        if (validInstances.length === 0) {
                            console.warn(`⚠️ No valid instances found in ${source.name}, trying next source`);
                            lastError = new Error(`No valid instances found in ${source.name}`);
                            continue;
                        }
                        
                        const instances = validInstances.map(instance => ({
                            name: instance.name || instance.title || 'Unknown Instance',
                            url: instance.url,
                            users: instance.users || instance.user_count || 'Unknown',
                            status: instance.status || 'unknown',
                            uptime: instance.uptime || instance.uptime_percentage || 0
                        }));
                        
                        console.log(`✅ Successfully fetched ${instances.length} instances from ${source.name}`);
                        return instances;
                        
                    } else {
                        console.warn(`⚠️ ${source.name} returned status ${response.status}: ${source.url}`);
                        
                        if (response.status === 401 || response.status === 403) {
                            lastError = new Error(`Authentication required for ${source.name}`);
                        } else if (response.status === 400) {
                            lastError = new Error(`Bad request to ${source.name}`);
                        } else {
                            lastError = new Error(`HTTP error! status: ${response.status} from ${source.name}`);
                        }
                        
                        // Try next source for any error
                        continue;
                    }
                    
                } catch (sourceError) {
                    console.warn(`⚠️ Error with ${source.name}:`, sourceError);
                    
                    if (sourceError.name === 'AbortError') {
                        lastError = new Error(`Request timeout for ${source.name}`);
                    } else {
                        lastError = sourceError;
                    }
                    continue;
                }
            }
            
            // If all sources failed, throw the last error
            throw lastError || new Error('All data sources failed');
            
        } catch (error) {
            console.error('❌ Error fetching Mastodon instances from all sources:', error);
            console.log('🔄 Falling back to predefined popular instances...');
            
            // Try to fetch instance info directly from popular instances as a last resort
            try {
                console.log('🔄 Attempting to fetch instance info directly from popular instances...');
                const directInstances = await this.fetchDirectInstanceInfo();
                if (directInstances.length > 0) {
                    console.log(`✅ Successfully fetched ${directInstances.length} instances directly`);
                    return directInstances;
                }
            } catch (directError) {
                console.warn('⚠️ Direct instance fetching failed:', directError);
            }
            
            // Final fallback to predefined popular instances
            const fallbackInstances = [
                { name: 'Mastodon.social', url: 'https://mastodon.social', users: '100000+', status: 'up', uptime: 99.9 },
                { name: 'Mastodon.online', url: 'https://mastodon.online', users: '50000+', status: 'up', uptime: 99.8 },
                { name: 'Mastodon.technology', url: 'https://mastodon.technology', users: '30000+', status: 'up', uptime: 99.7 },
                { name: 'Mastodon.art', url: 'https://mastodon.art', users: '20000+', status: 'up', uptime: 99.6 },
                { name: 'Mastodon.gamedev.place', url: 'https://mastodon.gamedev.place', users: '15000+', status: 'up', uptime: 99.5 },
                { name: 'Mastodon.world', url: 'https://mastodon.world', users: '25000+', status: 'up', uptime: 99.4 },
                { name: 'Mastodon.xyz', url: 'https://mastodon.xyz', users: '40000+', status: 'up', uptime: 99.3 }
            ];
            
            console.log(`✅ Using ${fallbackInstances.length} predefined fallback instances`);
            return fallbackInstances;
        }
    }

    // Fetch instance information directly from popular Mastodon instances
    async fetchDirectInstanceInfo() {
        const popularInstances = [
            'https://mastodon.social',
            'https://mastodon.online',
            'https://mastodon.technology',
            'https://mastodon.art',
            'https://mastodon.world',
            'https://mastodon.xyz'
        ];
        
        const instances = [];
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout for direct calls
        
        try {
            for (const instanceUrl of popularInstances) {
                try {
                    const response = await fetch(`${instanceUrl}/api/v1/instance`, {
                        signal: controller.signal,
                        headers: {
                            'Accept': 'application/json',
                            'User-Agent': 'Mastodon-Onboarding-App/1.0'
                        }
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        instances.push({
                            name: data.title || instanceUrl.replace('https://', ''),
                            url: instanceUrl,
                            users: data.stats?.user_count || 'Unknown',
                            status: 'up',
                            uptime: 99.9
                        });
                        console.log(`✅ Fetched info from ${instanceUrl}`);
                    }
                } catch (instanceError) {
                    console.warn(`⚠️ Failed to fetch from ${instanceUrl}:`, instanceError);
                    // Continue with next instance
                }
            }
        } finally {
            clearTimeout(timeoutId);
        }
        
        return instances;
    }

    // Check if an instance is available
    async checkInstanceHealth(instanceUrl) {
        try {
            const response = await fetch(`${instanceUrl}/api/v1/instance`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            return response.ok;
        } catch (error) {
            console.error(`Error checking instance health for ${instanceUrl}:`, error);
            return false;
        }
    }

    // Create a new Mastodon account
    async createAccount(accountData) {
        try {
            // Try multiple instances that might allow public registration
            const instances = [
                'https://mastodon.social',
                'https://mastodon.online',
                'https://mastodon.xyz',
                'https://mastodon.world',
                'https://mastodon.technology'
            ];

            for (const instance of instances) {
                try {
                    console.log(`🔄 Trying to create account on ${instance}...`);
                    
                    const response = await fetch(`${instance}/api/v1/accounts`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            username: accountData.username,
                            email: accountData.email,
                            password: accountData.password,
                            agreement: true,
                            locale: accountData.locale || 'en',
                            reason: accountData.reason || 'Account created via onboarding process'
                        })
                    });

                    if (response.ok) {
                        const account = await response.json();
                        console.log(`✅ Account created successfully on ${instance}`);
                        return {
                            success: true,
                            account: account,
                            instance: instance,
                            message: `Account created successfully on ${instance}`
                        };
                    } else {
                        const errorData = await response.json();
                        console.log(`⚠️ Failed on ${instance}: ${errorData.error || response.statusText}`);
                        
                        // If it's an authentication error, try the next instance
                        if (response.status === 401 || response.status === 403) {
                            continue;
                        }
                        
                        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
                    }
                } catch (instanceError) {
                    console.log(`❌ Error with ${instance}:`, instanceError.message);
                    // Continue to next instance
                    continue;
                }
            }

            // If we get here, all instances failed
            throw new Error('All Mastodon instances require authentication or are unavailable for public registration');
            
        } catch (error) {
            console.error('Error creating Mastodon account:', error);
            return {
                success: false,
                error: error.message,
                message: 'Failed to create account on any available instance'
            };
        }
    }

    // Verify account email
    async verifyEmail(token) {
        try {
            const response = await fetch(`${this.apiBase}/accounts/verify_credentials`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    token: token
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();
            return {
                success: true,
                verified: result.verified || false,
                message: 'Email verification completed'
            };
        } catch (error) {
            console.error('Error verifying email:', error);
            return {
                success: false,
                error: error.message,
                message: 'Failed to verify email'
            };
        }
    }

    // Get account information
    async getAccountInfo(username) {
        try {
            const response = await fetch(`${this.apiBase}/accounts/lookup?acct=${username}`);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const account = await response.json();
            return {
                success: true,
                account: account
            };
        } catch (error) {
            console.error('Error getting account info:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Generate username from email
    generateUsername(email) {
        const emailPart = email.split('@')[0];
        // Remove special characters and limit length
        const username = emailPart
            .replace(/[^a-zA-Z0-9_]/g, '')
            .toLowerCase()
            .substring(0, 30);
        
        return username;
    }

    // Validate username format
    validateUsername(username) {
        const usernameRegex = /^[a-zA-Z0-9_]{1,30}$/;
        return usernameRegex.test(username);
    }

    // Check username availability
    async checkUsernameAvailability(username) {
        try {
            const response = await fetch(`${this.apiBase}/accounts/lookup?acct=${username}`);
            
            if (response.status === 404) {
                return { available: true };
            } else if (response.ok) {
                return { available: false, message: 'Username already taken' };
            } else {
                return { available: false, message: 'Error checking availability' };
            }
        } catch (error) {
            console.error('Error checking username availability:', error);
            return { available: false, message: 'Error checking availability' };
        }
    }

    // Get instance information
    async getInstanceInfo() {
        try {
            const response = await fetch(`${this.apiBase}/instance`);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const instance = await response.json();
            return {
                success: true,
                instance: instance
            };
        } catch (error) {
            console.error('Error getting instance info:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

export default MastodonService;
