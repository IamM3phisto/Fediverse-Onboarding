# 🐘 Mastodon OAuth Integration Guide

## Overview

This application now includes a comprehensive OAuth-based Mastodon integration system that allows users to securely connect their Mastodon accounts without requiring direct account creation permissions.

## 🚀 Features

### **OAuth-Based Authentication**
- **Secure Connection**: Uses industry-standard OAuth 2.0 flow
- **No Direct Account Creation**: Works with instances that don't allow public registration
- **Token Management**: Automatic token refresh and session management
- **Multiple Instances**: Support for various Mastodon instances

### **User Experience**
- **Choice of Methods**: Users can choose between OAuth and direct account creation
- **Step-by-Step Flow**: Clear guidance through the OAuth process
- **Error Handling**: Comprehensive error messages and fallback options
- **Bilingual Support**: English and German language support

## 🔧 Technical Implementation

### **Core Components**

#### 1. **MastodonOAuthService** (`src/services/mastodonOAuthService.js`)
The main service class that handles all OAuth operations:

```javascript
const oauthService = new MastodonOAuthService();

// Register OAuth app with an instance
const result = await oauthService.registerApp('https://mastodon.social');

// Get authorization URL
const authUrl = oauthService.getAuthorizationUrl(instanceUrl, clientId, state);

// Exchange code for token
const tokenResult = await oauthService.exchangeCodeForToken(
    instanceUrl, clientId, clientSecret, code
);
```

#### 2. **MastodonOAuthCreation** (`src/components/MastodonOAuthCreation.jsx`)
The React component that provides the OAuth user interface:

```javascript
<MastodonOAuthCreation
    userData={userData}
    interests={interests}
    onComplete={handleComplete}
    language={language}
/>
```

### **OAuth Flow**

#### **Step 1: App Registration**
```javascript
const form = new URLSearchParams({
    client_name: "Onboarding App",
    redirect_uris: "urn:ietf:wg:oauth:2.0:oob",
    scopes: "read write follow",
    website: "https://your-app-domain.com"
});

const response = await fetch(`${INSTANCE}/api/v1/apps`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form
});
```

#### **Step 2: User Authorization**
```javascript
const authUrl = `${INSTANCE}/oauth/authorize?${new URLSearchParams({
    client_id: clientId,
    redirect_uri: "urn:ietf:wg:oauth:2.0:oob",
    scope: "read write follow",
    response_type: 'code',
    state: randomState
})}`;
```

#### **Step 3: Token Exchange**
```javascript
const form = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'authorization_code',
    code: authorizationCode,
    redirect_uri: "urn:ietf:wg:oauth:2.0:oob"
});

const response = await fetch(`${INSTANCE}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form
});
```

## 📱 User Interface

### **Screen Flow**

1. **Instance Selection** (`instance`)
   - Choose from popular Mastodon instances
   - Enter custom instance URL
   - Automatic OAuth app registration

2. **OAuth Authentication** (`oauth`)
   - Step 1: Authorize the app
   - Step 2: Copy authorization code
   - Step 3: Submit code for token exchange

3. **Success** (`success`)
   - Account information display
   - Next steps guidance
   - Continue to main application

4. **Fallback** (`fallback`)
   - Error explanation
   - Troubleshooting steps
   - Alternative options

### **Language Support**

The component supports both English and German:

```javascript
const content = {
    en: {
        title: "Mastodon OAuth Setup",
        subtitle: "Connect your Mastodon account using OAuth",
        // ... more English content
    },
    de: {
        title: "Mastodon OAuth Einrichtung",
        subtitle: "Verbinden Sie Ihr Mastodon-Konto über OAuth",
        // ... more German content
    }
};
```

## 🛠️ Configuration

### **App Settings**

Update these values in `MastodonOAuthService`:

```javascript
class MastodonOAuthService {
    constructor() {
        this.APP_NAME = "Your App Name";
        this.APP_WEBSITE = "https://your-app-domain.com";
        this.APP_SCOPES = "read write follow";
        this.REDIRECT_URI = "urn:ietf:wg:oauth:2.0:oob";
    }
}
```

### **Supported Scopes**

- `read`: Read public posts and user profiles
- `write`: Create posts and interact with content
- `follow`: Follow and unfollow users
- `push`: Receive push notifications

### **Popular Instances**

The system includes pre-configured popular instances:

- `https://mastodon.social` - Large, general-purpose
- `https://mastodon.online` - Popular alternative
- `https://mastodon.xyz` - Another good option
- `https://mastodon.world` - International community

## 🔐 Security Features

### **State Parameter**
- Random state parameter for CSRF protection
- Stored in localStorage for verification

### **Token Management**
- Secure token storage in localStorage
- Automatic token expiration checking
- Token refresh capability

### **Error Handling**
- Comprehensive error logging
- User-friendly error messages
- Fallback mechanisms

## 📊 Data Storage

### **OAuth App Credentials**
```javascript
// Stored per instance
localStorage.setItem(`mastodon_oauth_${instanceKey}`, JSON.stringify({
    instance: instanceUrl,
    clientId: clientId,
    clientSecret: clientSecret,
    registeredAt: timestamp
}));
```

### **OAuth Session**
```javascript
localStorage.setItem('mastodon_oauth_session', JSON.stringify({
    instance: instanceUrl,
    accessToken: accessToken,
    account: accountInfo,
    expiresAt: expirationTimestamp
}));
```

## 🚨 Error Handling

### **Common Errors**

1. **Instance Unreachable**
   - Check network connection
   - Verify instance URL format
   - Try alternative instances

2. **OAuth App Registration Failed**
   - Instance may not support OAuth
   - Check instance policies
   - Try different instance

3. **Authorization Code Invalid**
   - Code may have expired
   - Re-authorize the app
   - Check redirect URI match

### **Fallback Strategies**

- **Multiple Instance Support**: Try different instances if one fails
- **Manual Setup Instructions**: Guide users through manual account creation
- **Clear Error Messages**: Explain what went wrong and how to fix it

## 🔄 Integration with Existing System

### **User Choice Flow**

The system integrates with the existing onboarding flow:

```javascript
const handleFinishOnboarding = () => {
    const choice = window.confirm(
        language === 'en' 
            ? 'Choose Mastodon setup method:\n\nOK = OAuth-based (Recommended)\nCancel = Direct account creation'
            : 'Wählen Sie die Mastodon-Einrichtungsmethode:\n\nOK = OAuth-basiert (Empfohlen)\nAbbrechen = Direkte Kontoerstellung'
    );
    
    if (choice) {
        setScreen('mastodon-oauth');
    } else {
        setScreen('mastodon-creation');
    }
};
```

### **Component Switching**

The app can switch between OAuth and direct creation:

```javascript
case 'mastodon-oauth':
    return <MastodonOAuthCreation {...props} />;
case 'mastodon-creation':
    return <MastodonAccountCreation {...props} />;
```

## 🧪 Testing

### **Development Testing**

1. **Console Logging**: Comprehensive logging for debugging
2. **Error Simulation**: Test various error scenarios
3. **Instance Testing**: Test with different Mastodon instances

### **User Testing**

1. **OAuth Flow**: Complete OAuth process end-to-end
2. **Error Scenarios**: Test fallback mechanisms
3. **Language Switching**: Verify bilingual support

## 📈 Future Enhancements

### **Planned Features**

1. **Token Refresh**: Automatic token refresh before expiration
2. **Multiple Accounts**: Support for multiple Mastodon accounts
3. **Advanced Scopes**: More granular permission control
4. **Instance Discovery**: Automatic instance discovery and health checking

### **API Improvements**

1. **Rate Limiting**: Respect instance rate limits
2. **Caching**: Cache instance information
3. **Retry Logic**: Automatic retry for failed requests

## 🆘 Troubleshooting

### **Common Issues**

1. **"Access token is invalid"**
   - Token may have expired
   - Use token refresh functionality
   - Re-authenticate if needed

2. **"OAuth app registration failed"**
   - Instance may not support OAuth
   - Check instance documentation
   - Try alternative instances

3. **"Authorization code expired"**
   - Codes expire quickly
   - Re-authorize the app
   - Submit code immediately

### **Debug Information**

Enable console logging for detailed debugging:

```javascript
// All OAuth operations are logged with emojis
console.log('🔐 Registering OAuth app...');
console.log('✅ OAuth app registered successfully');
console.log('❌ OAuth app registration failed');
```

## 📚 Resources

### **Mastodon API Documentation**
- [Mastodon API v1](https://docs.joinmastodon.org/api/)
- [OAuth Implementation](https://docs.joinmastodon.org/client/oauth/)

### **OAuth 2.0 Standards**
- [RFC 6749](https://tools.ietf.org/html/rfc6749)
- [OAuth 2.0 Best Practices](https://tools.ietf.org/html/draft-ietf-oauth-security-topics)

### **Security Considerations**
- [OAuth 2.0 Security](https://tools.ietf.org/html/draft-ietf-oauth-security-topics)
- [CSRF Protection](https://tools.ietf.org/html/rfc6819)

## 🤝 Contributing

When contributing to the OAuth system:

1. **Follow Security Best Practices**: Always validate inputs and handle errors securely
2. **Test with Multiple Instances**: Ensure compatibility across different Mastodon instances
3. **Maintain Bilingual Support**: Keep English and German translations in sync
4. **Add Comprehensive Logging**: Include detailed logging for debugging
5. **Handle Edge Cases**: Consider various error scenarios and user behaviors

## 📄 License

This OAuth integration follows the same license as the main application. Please refer to the main LICENSE file for details.

---

**Note**: This OAuth system is designed to work with Mastodon instances that support the standard OAuth 2.0 flow. Some instances may have additional restrictions or require manual approval for OAuth app registration.
