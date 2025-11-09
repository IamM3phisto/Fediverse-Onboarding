import React, { useState, useEffect } from 'react';
import MastodonOAuthService from '../services/mastodonOAuthService';

const MastodonOAuthCreation = ({ userData, interests, onComplete, language = 'en' }) => {
    const [step, setStep] = useState('instance'); // instance, oauth, success, fallback

    const [apiLogs, setApiLogs] = useState([]); // Store API communication logs
    const [fallbackReason, setFallbackReason] = useState(''); // Reason for fallback
    const [selectedInstance, setSelectedInstance] = useState('');
    const [oauthService] = useState(new MastodonOAuthService());
    const [appCredentials, setAppCredentials] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [oauthUrl, setOauthUrl] = useState('');
    const [authorizationCode, setAuthorizationCode] = useState('');
    const [accessToken, setAccessToken] = useState('');
    const [accountInfo, setAccountInfo] = useState(null);

    const content = {
        en: {
            title: "Mastodon OAuth Setup",
            subtitle: "Connect your Mastodon account using OAuth",
            instance: {
                title: "Choose Mastodon Instance",
                subtitle: "Select the Mastodon instance where you want to create your account",
                placeholder: "Enter instance URL (e.g., https://mastodon.social)",
                popularInstances: [
                    { url: "https://mastodon.social", name: "Mastodon Social", description: "Large, general-purpose instance" },
                    { url: "https://mastodon.online", name: "Mastodon Online", description: "Popular alternative instance" },
                    { url: "https://mastodon.xyz", name: "Mastodon XYZ", description: "Another good option" },
                    { url: "https://mastodon.world", name: "Mastodon World", description: "International community" }
                ]
            },
            oauth: {
                title: "OAuth Authentication",
                subtitle: "Complete the OAuth flow to authenticate with Mastodon",
                step1: "Step 1: Click the button below to authorize the app",
                step2: "Step 2: Copy the authorization code from the page",
                step3: "Step 3: Paste the code below and continue",
                authorizeButton: "Authorize App",
                codePlaceholder: "Paste authorization code here",
                continueButton: "Continue with Code",
                backButton: "Back to Instance Selection"
            },
            success: {
                title: "OAuth Setup Complete!",
                subtitle: "Your Mastodon account is now connected via OAuth",
                accountInfo: "Account Information",
                username: "Username",
                instance: "Instance",
                email: "Email",
                nextSteps: "Next Steps",
                nextStepsList: [
                    "You can now post to Mastodon from this app",
                    "Your account is securely connected via OAuth",
                    "No need to remember additional passwords"
                ],
                continueButton: "Continue to App"
            },
            fallback: {
                title: "OAuth Setup Failed",
                subtitle: "We couldn't complete the OAuth setup",
                reason: "This might be due to instance restrictions or network issues",
                instructions: [
                    "Try a different Mastodon instance",
                    "Check your internet connection",
                    "Ensure the instance allows OAuth app registration"
                ],
                tryAgainButton: "Try Again",
                continueButton: "Continue Without Mastodon"
            }
        },
        de: {
            title: "Mastodon OAuth Einrichtung",
            subtitle: "Verbinde dein Mastodon-Konto über OAuth",
            instance: {
                title: "Mastodon-Instanz wählen",
                subtitle: "Wähle die Mastodon-Instanz, auf der du dein Konto erstellen möchtest",
                placeholder: "Instanz-URL eingeben (z.B. https://mastodon.social)",
                popularInstances: [
                    { url: "https://mastodon.social", name: "Mastodon Social", description: "Große, allgemeine Instanz" },
                    { url: "https://mastodon.online", name: "Mastodon Online", description: "Beliebte Alternative" },
                    { url: "https://mastodon.xyz", name: "Mastodon XYZ", description: "Eine weitere gute Option" },
                    { url: "https://mastodon.world", name: "Mastodon World", description: "Internationale Gemeinschaft" }
                ]
            },
            oauth: {
                title: "OAuth-Authentifizierung",
                subtitle: "Vervollständige den OAuth-Flow zur Authentifizierung mit Mastodon",
                step1: "Schritt 1: Klicke auf den Button unten, um die App zu autorisieren",
                step2: "Schritt 2: Kopiere den Autorisierungscode von der Seite",
                step3: "Schritt 3: Füge den Code unten ein und fahre fort",
                authorizeButton: "App autorisieren",
                codePlaceholder: "Autorisierungscode hier einfügen",
                continueButton: "Mit Code fortfahren",
                backButton: "Zurück zur Instanzauswahl"
            },
            success: {
                title: "OAuth-Einrichtung abgeschlossen!",
                subtitle: "Dein Mastodon-Konto ist jetzt über OAuth verbunden",
                accountInfo: "Kontoinformationen",
                username: "Benutzername",
                instance: "Instanz",
                email: "E-Mail",
                nextSteps: "Nächste Schritte",
                nextStepsList: [
                    "Du kannst jetzt von dieser App aus auf Mastodon posten",
                    "Dein Konto ist sicher über OAuth verbunden",
                    "Keine zusätzlichen Passwörter zu merken"
                ],
                continueButton: "Zur App fortfahren"
            },
            fallback: {
                title: "OAuth-Einrichtung fehlgeschlagen",
                subtitle: "Wir konnten die OAuth-Einrichtung nicht abschließen",
                reason: "Dies könnte an Instanzbeschränkungen oder Netzwerkproblemen liegen",
                instructions: [
                    "Versuche eine andere Mastodon-Instanz",
                    "Überprüfe deine Internetverbindung",
                    "Stelle sicher, dass die Instanz OAuth-App-Registrierung erlaubt"
                ],
                tryAgainButton: "Erneut versuchen",
                continueButton: "Ohne Mastodon fortfahren"
            }
        }
    };

    const currentContent = content[language];

    // Log when component mounts
    useEffect(() => {
        console.log(`🚀 MastodonOAuthCreation component mounted`);
        console.log(`📋 Component props:`, {
            userData: userData,
            interests: interests,
            language: language,
            timestamp: new Date().toISOString()
        });
        console.log(`📋 Initial state:`, {
            step: step,
            apiLogsCount: apiLogs.length
        });
    }, []);

    // Log when step changes
    useEffect(() => {
        console.log(`🔄 MastodonOAuthCreation step changed to: ${step}`);
        console.log(`📋 Step change details:`, {
            from: 'previous',
            to: step,
            timestamp: new Date().toISOString()
        });
    }, [step]);

    // Check if we already have OAuth credentials for the selected instance
    useEffect(() => {
        if (selectedInstance) {
            const stored = oauthService.getStoredAppCredentials(selectedInstance);
            if (stored) {
                setAppCredentials(stored);
                console.log(`✅ Found stored OAuth credentials for ${selectedInstance}`);
            }
        }
    }, [selectedInstance, oauthService]);

    const handleInstanceSelect = async (instanceUrl) => {
        setSelectedInstance(instanceUrl);
        console.log(`🎯 Concept Demo: User selected instance: ${instanceUrl}`);
        
        // Simulate OAuth app registration (concept demo)
        console.log('🔄 Concept Demo: Simulating OAuth app registration...');
        setStep('oauth');
        
        // In a real implementation, this would:
        // 1. Register OAuth app with the instance
        // 2. Get client_id and client_secret
        // 3. Generate authorization URL
        // 4. Open authorization window
    };

    const handleAuthorizationCodeSubmit = async () => {
        if (!authorizationCode.trim()) {
            setError('Please enter the authorization code');
            return;
        }

        console.log('🔄 Concept Demo: Simulating OAuth token exchange...');
        setIsLoading(true);
        setError('');

        try {
            // Simulate a delay for better UX
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // In a real implementation, this would:
            // 1. Exchange authorization code for access token
            // 2. Fetch user account information
            // 3. Store OAuth session data
            
            console.log('✅ Concept Demo: OAuth flow completed successfully');
            setStep('success');
            
            // Store demo session data
            localStorage.setItem('demo_oauth_session', JSON.stringify({
                instance: selectedInstance,
                email: userData.email,
                timestamp: new Date().toISOString(),
                isDemo: true
            }));
            
        } catch (error) {
            console.error('❌ Concept Demo: OAuth flow simulation failed:', error);
            setError('Demo OAuth flow failed. In a real implementation, this would handle the actual OAuth token exchange.');
            setStep('fallback');
            setFallbackReason('Demo OAuth flow failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleContinue = () => {
        onComplete();
    };

    const handleTryAgain = () => {
        setStep('instance');
        setError('');
        setAuthorizationCode('');
        setAccessToken('');
        setAccountInfo(null);
    };

    if (step === 'success') {
        return (
            <div className="mastodon-oauth-success-container">
                <div className="mastodon-oauth-success-card">
                    <div className="success-icon">🎉</div>
                    <h2 className="success-title">Concept Demo: OAuth Flow Completed</h2>
                    
                    <div className="account-details">
                        <h3>Demo OAuth Session</h3>
                        <div className="detail-row">
                            <span className="detail-label">Instance:</span>
                            <span className="detail-value">{selectedInstance}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">User Email:</span>
                            <span className="detail-value">{userData.email}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Session Type:</span>
                            <span className="detail-value">Demo OAuth Session</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Timestamp:</span>
                            <span className="detail-value">{new Date().toLocaleString()}</span>
                        </div>
                    </div>
                    
                    <div className="demo-notice">
                        <p><strong>Note:</strong> This is a concept demonstration. In a real implementation, this would:</p>
                        <ul>
                            <li>Register an actual OAuth app with the Mastodon instance</li>
                            <li>Handle real user authorization and consent</li>
                            <li>Exchange authorization codes for actual access tokens</li>
                            <li>Fetch real user account information</li>
                            <li>Establish a secure OAuth session</li>
                        </ul>
                    </div>
                    
                    <div className="success-actions">
                        <button 
                            className="continue-btn"
                            onClick={() => onComplete()}
                        >
                            Continue with App
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (step === 'fallback') {
        return (
            <div className="mastodon-oauth-fallback-container">
                <div className="mastodon-oauth-fallback-card">
                    <div className="fallback-icon">⚠️</div>
                    <h3 className="fallback-title">{currentContent.fallback.title}</h3>
                    <p className="fallback-subtitle">{currentContent.fallback.subtitle}</p>
                    
                    <div className="fallback-reason">
                        <p>{currentContent.fallback.reason}</p>
                    </div>
                    
                    <div className="fallback-instructions">
                        <h4>What you can try:</h4>
                        <ul>
                            {currentContent.fallback.instructions.map((instruction, index) => (
                                <li key={index}>{instruction}</li>
                            ))}
                        </ul>
                    </div>
                    
                    <div className="fallback-actions">
                        <button className="try-again-btn" onClick={handleTryAgain}>
                            {currentContent.fallback.tryAgainButton}
                        </button>
                        <button className="continue-btn" onClick={handleContinue}>
                            {currentContent.fallback.continueButton}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (step === 'oauth') {
        return (
            <div className="mastodon-oauth-container">
                <div className="mastodon-oauth-card">
                    <h2 className="creation-title">{currentContent.title}</h2>
                    <p className="creation-subtitle">{currentContent.subtitle}</p>

                    {/* Information about OAuth approach */}
                    <div className="oauth-info-notice">
                        <div className="info-icon">ℹ️</div>
                        <div className="info-content">
                            <h4>Why OAuth is Recommended</h4>
                            <ul>
                                <li><strong>Universal Compatibility:</strong> Works with all Mastodon instances, even those that don't allow direct account creation</li>
                                <li><strong>Enhanced Security:</strong> No need to share passwords with third-party applications</li>
                                <li><strong>Industry Standard:</strong> Uses the same authentication method as major social media platforms</li>
                                <li><strong>User Control:</strong> Users can revoke access at any time through their Mastodon settings</li>
                            </ul>
                        </div>
                    </div>

                    {/* Development Feedback Toggle */}
                    <div className="oauth-steps">
                        <div className="oauth-step">
                            <h4>{currentContent.oauth.step1}</h4>
                            <button 
                                className="authorize-btn"
                                onClick={() => handleInstanceSelect(selectedInstance)}
                                disabled={isLoading}
                            >
                                {currentContent.oauth.authorizeButton}
                            </button>
                        </div>
                        
                        <div className="oauth-step">
                            <h4>{currentContent.oauth.step2}</h4>
                            <p className="oauth-hint">
                                After authorizing, you'll see a page with an authorization code. Copy that code.
                            </p>
                        </div>
                        
                        <div className="oauth-step">
                            <h4>{currentContent.oauth.step3}</h4>
                            <input
                                type="text"
                                className="code-input"
                                placeholder={currentContent.oauth.codePlaceholder}
                                value={authorizationCode}
                                onChange={(e) => setAuthorizationCode(e.target.value)}
                                disabled={isLoading}
                            />
                            <button 
                                className="submit-code-btn"
                                onClick={handleAuthorizationCodeSubmit}
                                disabled={!authorizationCode.trim() || isLoading}
                            >
                                {currentContent.oauth.continueButton}
                            </button>
                        </div>
                    </div>
                    
                    {error && (
                        <div className="oauth-error">
                            {error}
                        </div>
                    )}
                    
                    <div className="oauth-actions">
                        <button 
                            className="back-btn"
                            onClick={() => setStep('instance')}
                            disabled={isLoading}
                        >
                            {currentContent.oauth.backButton}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mastodon-oauth-instance-container">
            <div className="mastodon-oauth-instance-card">
                <h2 className="instance-title">{currentContent.instance.title}</h2>
                <p className="instance-subtitle">{currentContent.instance.subtitle}</p>
                
                <div className="instance-input-section">
                    <input
                        type="url"
                        className="instance-input"
                        placeholder={currentContent.instance.placeholder}
                        value={selectedInstance}
                        onChange={(e) => setSelectedInstance(e.target.value)}
                        disabled={isLoading}
                    />
                    <button 
                        className="select-instance-btn"
                        onClick={() => handleInstanceSelect(selectedInstance)}
                        disabled={!selectedInstance.trim() || isLoading}
                    >
                        {isLoading ? 'Setting up...' : 'Select Instance'}
                    </button>
                </div>
                
                <div className="popular-instances">
                    <h4>Popular Instances</h4>
                    <div className="instance-grid">
                        {currentContent.instance.popularInstances.map((instance, index) => (
                            <button
                                key={index}
                                className="instance-item"
                                onClick={() => handleInstanceSelect(instance.url)}
                                disabled={isLoading}
                            >
                                <div className="instance-name">{instance.name}</div>
                                <div className="instance-url">{instance.url}</div>
                                <div className="instance-description">{instance.description}</div>
                            </button>
                        ))}
                    </div>
                </div>
                
                {error && (
                    <div className="instance-error">
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MastodonOAuthCreation;
