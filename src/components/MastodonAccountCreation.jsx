import React, { useState, useEffect } from 'react';
import MastodonService from '../services/mastodonService';

const MastodonAccountCreation = ({ userData, interests, onComplete, language }) => {
    const [selectedInstance, setSelectedInstance] = useState('');
    const [instances, setInstances] = useState([]);
    const [username, setUsername] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [accountInfo, setAccountInfo] = useState(null);
    const [step, setStep] = useState('instance'); // instance, username, creating, success, fallback

    const [apiLogs, setApiLogs] = useState([]); // Store API communication logs
    const [fallbackReason, setFallbackReason] = useState(''); // Reason for fallback

    const mastodonService = new MastodonService();

    // Language content
    const content = {
        en: {
            title: "Create Your Mastodon Account",
            subtitle: "Let's set up your Mastodon account using your preferences",
            instanceSelection: "Choose a Mastodon Instance",
            instanceDescription: "Select a server to host your account. Each instance has its own community and rules.",
            usernameLabel: "Choose Your Username",
            usernameDescription: "This will be your unique identifier on Mastodon",
            usernamePlaceholder: "Enter username",
            usernameAvailable: "Username is available!",
            usernameTaken: "Username is already taken",
            usernameInvalid: "Username must be 1-30 characters, letters, numbers, and underscores only",
            creatingAccount: "Creating your Mastodon account...",
            accountCreated: "Account Created Successfully!",
            accountDetails: "Account Details",
            instance: "Instance",
            username: "Username",
            email: "Email",
            nextSteps: "Next Steps",
            nextStepsDescription: "Check your email to verify your account and complete the setup.",
            continue: "Continue to Mastodon",
            back: "Back to Preferences",
            error: "Error",
            loading: "Loading instances...",
            noInstances: "No instances available",
            selectInstance: "Select Instance",
            createAccount: "Create Account",
            checkingUsername: "Checking username...",
            generateUsername: "Generate from Email",
            autoCreatedNotice: "✅ Your Mastodon account was automatically created during registration!",
            autoCreatedDescription: "You can now access your account directly.",
            fallback: {
                title: "Manual Mastodon Setup Required",
                subtitle: "Automatic account creation couldn't be completed",
                reason: "Most Mastodon instances require manual account creation or admin approval",
                instructions: [
                    "Visit a Mastodon instance of your choice",
                    "Click 'Create account' or 'Sign up'",
                    "Use the username and email from your registration",
                    "Complete the verification process",
                    "Your account will be ready to use"
                ],
                popularInstances: [
                    "mastodon.social - Large, general-purpose instance",
                    "mastodon.online - Popular alternative",
                    "mastodon.xyz - Another good option",
                    "mastodon.world - International community"
                ],
                continueButton: "Continue to App",
                backButton: "Try Again"
            },
            success: {
                title: "Mastodon Account Created!",
                description: "Your Mastodon account has been successfully created. You can now access it directly.",
                username: "Username",
                instance: "Instance",
                email: "Email",
                nextStepsTitle: "Next Steps",
                nextSteps: [
                    "Check your email to verify your account.",
                    "Complete the setup on the Mastodon instance.",
                    "You can now access your account directly."
                ],
                continueButton: "Continue to Mastodon"
            }
        },
        de: {
            title: "Erstelle dein Mastodon-Konto",
            subtitle: "Lass uns dein Mastodon-Konto mit deinen Präferenzen einrichten",
            instanceSelection: "Wähle eine Mastodon-Instanz",
            instanceDescription: "Wähle einen Server für dein Konto. Jede Instanz hat ihre eigene Community und Regeln.",
            usernameLabel: "Wähle deinen Benutzernamen",
            usernameDescription: "Dies wird dein eindeutiger Bezeichner auf Mastodon sein",
            usernamePlaceholder: "Benutzernamen eingeben",
            usernameAvailable: "Benutzername ist verfügbar!",
            usernameTaken: "Benutzername ist bereits vergeben",
            usernameInvalid: "Benutzername muss 1-30 Zeichen, Buchstaben, Zahlen und Unterstriche sein",
            creatingAccount: "Erstelle dein Mastodon-Konto...",
            accountCreated: "Konto erfolgreich erstellt!",
            accountDetails: "Kontodetails",
            instance: "Instanz",
            username: "Benutzername",
            email: "E-Mail",
            nextSteps: "Nächste Schritte",
            nextStepsDescription: "Überprüfe deine E-Mail, um dein Konto zu verifizieren und die Einrichtung abzuschließen.",
            continue: "Weiter zu Mastodon",
            back: "Zurück zu Präferenzen",
            error: "Fehler",
            loading: "Lade Instanzen...",
            noInstances: "Keine Instanzen verfügbar",
            selectInstance: "Instanz auswählen",
            createAccount: "Konto erstellen",
            checkingUsername: "Überprüfe Benutzername...",
            generateUsername: "Aus E-Mail generieren",
            autoCreatedNotice: "✅ Dein Mastodon-Konto wurde automatisch während der Registrierung erstellt!",
            autoCreatedDescription: "Du kannst jetzt direkt auf dein Konto zugreifen.",
            fallback: {
                title: "Manueller Mastodon-Setup erforderlich",
                subtitle: "Automatische Kontoerstellung konnte nicht abgeschlossen werden",
                reason: "Die meisten Mastodon-Instanzen erfordern manuelle Kontoerstellung oder Admin-Genehmigung",
                instructions: [
                    "Besuche eine Mastodon-Instanz deiner Wahl",
                    "Klicke auf 'Konto erstellen' oder 'Registrieren'",
                    "Verwende den Benutzernamen und die E-Mail aus deiner Registrierung",
                    "Schließe den Verifizierungsprozess ab",
                    "Dein Konto wird einsatzbereit sein"
                ],
                popularInstances: [
                    "mastodon.social - Große, allgemeine Instanz",
                    "mastodon.online - Beliebte Alternative",
                    "mastodon.xyz - Eine weitere gute Option",
                    "mastodon.world - Internationale Gemeinschaft"
                ],
                continueButton: "Zur App fortfahren",
                backButton: "Erneut versuchen"
            },
            success: {
                title: "Mastodon-Konto erstellt!",
                description: "Dein Mastodon-Konto wurde erfolgreich erstellt. Du kannst jetzt direkt darauf zugreifen.",
                username: "Benutzername",
                instance: "Instanz",
                email: "E-Mail",
                nextStepsTitle: "Nächste Schritte",
                nextSteps: [
                    "Überprüfe deine E-Mail, um dein Konto zu verifizieren.",
                    "Führe die Einrichtung auf der Mastodon-Instanz durch.",
                    "Du kannst jetzt direkt auf dein Konto zugreifen."
                ],
                continueButton: "Weiter zu Mastodon"
            }
        }
    };

    const currentContent = content[language];

    // Function to log API communications for development
    const logApiCommunication = (message, type = 'info', details = null) => {
        const logEntry = {
            timestamp: new Date().toLocaleTimeString(),
            message,
            type,
            details
        };
        setApiLogs(prev => [...prev, logEntry]);
        console.log(`[${type.toUpperCase()}] ${message}`, details);
    };

    useEffect(() => {
        loadInstances();
        if (userData?.email) {
            setUsername(mastodonService.generateUsername(userData.email));
        }
        
        // Check if Mastodon account was already created during registration
        const existingMastodonAccount = localStorage.getItem('mastodon_account');
        if (existingMastodonAccount) {
            try {
                const accountData = JSON.parse(existingMastodonAccount);
                if (accountData.status === 'created') {
                    setAccountInfo(accountData);
                    setSuccess(true);
                    setStep('success');
                }
            } catch (error) {
                console.error('Error parsing cached Mastodon account:', error);
            }
        }
    }, [userData]);

    const loadInstances = async () => {
        try {
            console.log('🔄 Loading Mastodon instances...');
            const instanceList = await mastodonService.getInstances();
            console.log(`✅ Loaded ${instanceList.length} instances:`, instanceList);
            setInstances(instanceList);
            setError(''); // Clear any previous errors
        } catch (error) {
            console.error('❌ Error loading instances:', error);
            // Set a more specific error message
            const errorMessage = error.message || 'Failed to load instances from API';
            setError(`${errorMessage}. Using fallback instances.`);
            
            // Even if API fails, we should still have fallback instances
            // The service should return fallback instances, so this shouldn't happen
            // But let's add extra safety
            if (instances.length === 0) {
                console.log('🔄 No instances available, setting fallback instances...');
                const fallbackInstances = [
                    { name: 'Mastodon.social', url: 'https://mastodon.social', users: '100000+', status: 'up', uptime: 99.9 },
                    { name: 'Mastodon.online', url: 'https://mastodon.online', users: '50000+', status: 'up', uptime: 99.8 },
                    { name: 'Mastodon.technology', url: 'https://mastodon.technology', users: '30000+', status: 'up', uptime: 99.7 }
                ];
                setInstances(fallbackInstances);
                setError('Using fallback instances due to API error.');
            }
        }
    };

    const handleInstanceSelect = (instanceUrl) => {
        setSelectedInstance(instanceUrl);
        mastodonService.setInstance(instanceUrl);
        setStep('username');
    };

    const handleUsernameChange = async (newUsername) => {
        setUsername(newUsername);
        setError('');

        if (!mastodonService.validateUsername(newUsername)) {
            setError(currentContent.usernameInvalid);
            return;
        }

        if (newUsername.length > 0) {
            try {
                const availability = await mastodonService.checkUsernameAvailability(newUsername);
                if (!availability.available) {
                    setError(currentContent.usernameTaken);
                }
            } catch (error) {
                console.error('Error checking username availability:', error);
            }
        }
    };

    const generateUsernameFromEmail = () => {
        if (userData?.email) {
            const generated = mastodonService.generateUsername(userData.email);
            setUsername(generated);
            setError('');
        }
    };

    const handleCreateAccount = async () => {
        // Get the password from localStorage since it's not passed in userData
        const cachedPassword = localStorage.getItem('cached_password');
        const userPassword = userData?.password || cachedPassword;
        
        console.log('🔍 Concept Demo: Account creation data check:', {
            selectedInstance: selectedInstance,
            username: username,
            userEmail: userData?.email,
            hasUserPassword: !!userData?.password,
            hasCachedPassword: !!cachedPassword,
            finalPassword: !!userPassword
        });
        
        if (!selectedInstance) {
            setError('Please select a Mastodon instance');
            return;
        }
        
        if (!username) {
            setError('Please enter a username');
            return;
        }
        
        if (!userData?.email) {
            setError('User email is missing');
            return;
        }
        
        if (!userPassword) {
            setError('User password is missing. Please try logging in again.');
            return;
        }

        setIsCreating(true);
        setError('');

        try {
            console.log('🚀 Concept Demo: Simulating Mastodon account creation...');
            
            // Simulate a delay for better UX
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // In a real implementation, this would:
            // 1. Create OAuth app on the instance
            // 2. Get app access token with write:accounts scope
            // 3. Create the user account using the app token
            // 4. Return user account information
            
            console.log('✅ Concept Demo: Account creation simulation completed');
            
            // Create demo account info
            const demoAccount = {
                id: 'demo_' + Date.now(),
                username: username,
                display_name: username,
                email: userData.email,
                created_at: new Date().toISOString()
            };
            
            setAccountInfo(demoAccount);
            setSuccess(true);
            setStep('success');
            
            // Cache the demo Mastodon account info
            localStorage.setItem('demo_mastodon_account', JSON.stringify({
                instance: selectedInstance,
                username: username,
                email: userData.email,
                accountId: demoAccount.id,
                createdAt: new Date().toISOString(),
                isDemo: true
            }));
            
            console.log('✅ Concept Demo: Demo Mastodon account created successfully:', demoAccount);
            
        } catch (error) {
            console.error('❌ Concept Demo: Account creation simulation failed:', error);
            setError('Demo account creation failed. In a real implementation, this would handle the actual Mastodon API calls.');
            setStep('fallback'); // Fallback on account creation failure
            setFallbackReason('Demo account creation failed');
        } finally {
            setIsCreating(false);
        }
    };

    const handleContinueToMastodon = () => {
        if (selectedInstance) {
            window.open(`${selectedInstance}/@${username}`, '_blank');
        }
    };

    const handleBackToPreferences = () => {
        onComplete();
    };

    if (step === 'success') {
        return (
            <div className="mastodon-success-container">
                <div className="mastodon-success-card">
                    <div className="success-icon">🎉</div>
                    <h2 className="success-title">Concept Demo: Account Creation Flow</h2>
                    
                    <div className="account-details">
                        <h3>Demo Account Details</h3>
                        <div className="detail-row">
                            <span className="detail-label">Instance:</span>
                            <span className="detail-value">{selectedInstance}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Username:</span>
                            <span className="detail-value">@{accountInfo.username}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Email:</span>
                            <span className="detail-value">{accountInfo.email}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Account ID:</span>
                            <span className="detail-value">{accountInfo.id}</span>
                        </div>
                    </div>
                    
                    <div className="demo-notice">
                        <p><strong>Note:</strong> This is a concept demonstration. In a real implementation, this would:</p>
                        <ul>
                            <li>Create an actual OAuth app on the Mastodon instance</li>
                            <li>Obtain proper app access tokens with write:accounts scope</li>
                            <li>Create a real user account via the Mastodon API</li>
                            <li>Handle email verification and account activation</li>
                        </ul>
                    </div>
                    
                    <div className="success-actions">
                        <button 
                            className="continue-btn"
                            onClick={handleContinueToMastodon}
                        >
                            View Demo Profile
                        </button>
                        <button 
                            className="back-btn"
                            onClick={handleBackToPreferences}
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
            <div className="mastodon-fallback-container">
                <div className="mastodon-fallback-card">
                    <div className="fallback-icon">⚠️</div>
                    <h3 className="fallback-title">{currentContent.fallback.title}</h3>
                    <p className="fallback-subtitle">{currentContent.fallback.subtitle}</p>
                    
                    <div className="fallback-reason">
                        <p>{currentContent.fallback.reason}</p>
                    </div>
                    
                    <div className="fallback-instructions">
                        <h4>How to create your account manually:</h4>
                        <ol>
                            {currentContent.fallback.instructions.map((instruction, index) => (
                                <li key={index}>{instruction}</li>
                            ))}
                        </ol>
                    </div>
                    
                    <div className="popular-instances">
                        <h4>Popular Mastodon Instances:</h4>
                        <ul>
                            {currentContent.fallback.popularInstances.map((instance, index) => (
                                <li key={index}>{instance}</li>
                            ))}
                        </ul>
                    </div>
                    
                    <div className="fallback-actions">
                        <button className="continue-btn" onClick={onComplete}>
                            {currentContent.fallback.continueButton}
                        </button>
                        <button className="back-btn" onClick={() => setStep('instance')}>
                            {currentContent.fallback.backButton}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mastodon-creation-container">
            <div className="mastodon-creation-card">
                <h2 className="creation-title">{currentContent.title}</h2>
                <p className="creation-subtitle">{currentContent.subtitle}</p>





                {step === 'instance' && (
                    <div className="instance-selection">
                        <h3>{currentContent.instanceSelection}</h3>
                        <p className="instance-description">{currentContent.instanceDescription}</p>
                        
                        {instances.length === 0 ? (
                            <div className="loading-instances">{currentContent.loading}</div>
                        ) : (
                            <div className="instances-grid">
                                {instances.map((instance, index) => (
                                    <div
                                        key={index}
                                        className={`instance-item ${selectedInstance === instance.url ? 'selected' : ''}`}
                                        onClick={() => handleInstanceSelect(instance.url)}
                                    >
                                        <div className="instance-name">{instance.name}</div>
                                        <div className="instance-url">{instance.url}</div>
                                        <div className="instance-stats">
                                            <span className="users">{instance.users} users</span>
                                            <span className="uptime">{instance.uptime}% uptime</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {step === 'username' && (
                    <div className="username-selection">
                        <h3>{currentContent.usernameLabel}</h3>
                        <p className="username-description">{currentContent.usernameDescription}</p>
                        
                        <div className="username-input-group">
                            <input
                                type="text"
                                className="username-input"
                                placeholder={currentContent.usernamePlaceholder}
                                value={username}
                                onChange={(e) => handleUsernameChange(e.target.value)}
                                disabled={isCreating}
                            />
                            <button 
                                className="generate-username-btn"
                                onClick={generateUsernameFromEmail}
                                disabled={isCreating}
                            >
                                {currentContent.generateUsername}
                            </button>
                        </div>

                        {error && <div className="username-error">{error}</div>}
                        
                        {username && !error && (
                            <div className="username-status available">
                                {currentContent.usernameAvailable}
                            </div>
                        )}

                        <div className="username-actions">
                            <button 
                                className="create-account-btn"
                                onClick={handleCreateAccount}
                                disabled={isCreating || !username || !selectedInstance || !!error}
                            >
                                {isCreating ? currentContent.creatingAccount : currentContent.createAccount}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MastodonAccountCreation;
