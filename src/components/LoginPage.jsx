import React, { useState, useEffect } from "react";
import FacebookLoginButton from "./FacebookLoginButton";
import { GoogleLoginButton } from "react-social-login-buttons";
import { GoogleLogin } from "@react-oauth/google";

const LoginPage = ({ onGoogleLogin, onFacebookLogin, onEmailLogin, onOtherLogin, onZDFLogin, language }) => {
    const [showGoogle, setShowGoogle] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [emailForm, setEmailForm] = useState({ email: '', password: '' });
    const [emailError, setEmailError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [mastodonStatus, setMastodonStatus] = useState(''); // For Mastodon API feedback

    // Load cached credentials on component mount
    useEffect(() => {
        const cachedEmail = localStorage.getItem('cached_email');
        const cachedPassword = localStorage.getItem('cached_password');
        if (cachedEmail && cachedPassword) {
            setEmailForm({ email: cachedEmail, password: cachedPassword });
            setRememberMe(true);
        }
    }, []);

    const handleGoogleClick = () => {
        setShowGoogle(!showGoogle);
    };

    const handleEmailChange = (field, value) => {
        setEmailForm(prev => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (emailError) setEmailError('');
    };

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleEmailSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setEmailError('');

        // Validation
        if (!emailForm.email || !emailForm.password) {
            setEmailError(language === 'en' ? 'Please fill in all fields' : 'Bitte füllen Sie alle Felder aus');
            setIsLoading(false);
            return;
        }

        if (!validateEmail(emailForm.email)) {
            setEmailError(language === 'en' ? 'Please enter a valid email address' : 'Bitte geben Sie eine gültige E-Mail-Adresse ein');
            setIsLoading(false);
            return;
        }

        if (emailForm.password.length < 6) {
            setEmailError(language === 'en' ? 'Password must be at least 6 characters' : 'Das Passwort muss mindestens 6 Zeichen lang sein');
            setIsLoading(false);
            return;
        }

        try {
            // Cache credentials if remember me is checked
            if (rememberMe) {
                localStorage.setItem('cached_email', emailForm.email);
                localStorage.setItem('cached_password', emailForm.password);
            } else {
                // Clear cached credentials if remember me is unchecked
                localStorage.removeItem('cached_email');
                localStorage.removeItem('cached_password');
            }

            await onEmailLogin(emailForm, false, setEmailError, () => setShowEmailModal(false));
        } catch (error) {
            console.error('Login error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailRegister = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setEmailError('');

        // Validation
        if (!emailForm.email || !emailForm.password) {
            setEmailError(language === 'en' ? 'Please fill in all fields' : 'Bitte füllen Sie alle Felder aus');
            setIsLoading(false);
            return;
        }

        if (!validateEmail(emailForm.email)) {
            setEmailError(language === 'en' ? 'Please enter a valid email address' : 'Bitte geben Sie eine gültige E-Mail-Adresse ein');
            setIsLoading(false);
            return;
        }

        if (emailForm.password.length < 6) {
            setEmailError(language === 'en' ? 'Password must be at least 6 characters' : 'Das Passwort muss mindestens 6 Zeichen lang sein');
            setIsLoading(false);
            return;
        }

        try {
            // Cache credentials if remember me is checked
            if (rememberMe) {
                localStorage.setItem('cached_email', emailForm.email);
                localStorage.setItem('cached_password', emailForm.password);
            } else {
                // Clear cached credentials if remember me is unchecked
                localStorage.removeItem('cached_email');
                localStorage.removeItem('cached_password');
            }

            await onEmailLogin(emailForm, true, setEmailError, () => setShowEmailModal(false));
        } catch (error) {
            console.error('Registration error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const clearCachedCredentials = () => {
        localStorage.removeItem('cached_email');
        localStorage.removeItem('cached_password');
        setEmailForm({ email: '', password: '' });
        setRememberMe(false);
    };

    const content = {
        en: {
            title: "Welcome to Mastodon Onboarding",
            subtitle: "Choose your preferred login method",
            explanation: {
                title: "Discover Your Perfect Social Media Feed",
                description: "Our intelligent onboarding process helps you find the best accounts, creators, and content that match your interests. We'll guide you through selecting your preferences and then curate a personalized feed just for you.",
                features: [
                    "Personalized account recommendations",
                    "Curated content based on your interests",
                    "Smart feed optimization",
                    "Discover new topics and creators"
                ],
                imagePlaceholder: ""
            },
            emailLogin: "Email Login",
            emailRegister: "Email Register",
            email: "Email Address",
            password: "Password",
            login: "Login",
            register: "Register",
            or: "or",
            close: "Close",
            error: "Error",
            rememberMe: "Remember me",
            clearCache: "Clear saved credentials",
            loading: "Loading...",
            invalidEmail: "Please enter a valid email address",
            passwordTooShort: "Password must be at least 6 characters",
            mastodonSetup: "Mastodon Account Setup",
            mastodonStarting: "Starting Mastodon account creation...",
            mastodonUsernameGen: "Generating username from email...",
            mastodonCheckingUsername: "Checking username availability...",
            mastodonUsernameTaken: "Username taken, trying variations...",
            mastodonCreating: "Creating Mastodon account...",
            mastodonSuccess: "Mastodon account created successfully!",
            mastodonFailed: "Mastodon account creation failed",
            mastodonError: "Error during Mastodon setup",
            mastodonAuthRequired: "Authentication required - most instances don't allow public registration",
            mastodonManualSetup: "You'll need to create your Mastodon account manually",
            mastodonContinueLocal: "Continuing with local account setup..."
        },
        de: {
            title: "Willkommen beim Mastodon Onboarding",
            subtitle: "Wähle deine bevorzugte Anmeldemethode",
            explanation: {
                title: "Entdecke deinen perfekten Social-Media-Feed",
                description: "Unser intelligenter Onboarding-Prozess hilft dir dabei, die besten Konten, Creator und Inhalte zu finden, die zu deinen Interessen passen. Wir führen dich durch die Auswahl deiner Präferenzen und kuratieren dann einen personalisierten Feed nur für dich.",
                features: [
                    "Personalisierte Kontenempfehlungen",
                    "Kuratierte Inhalte basierend auf deinen Interessen",
                    "Intelligente Feed-Optimierung",
                    "Entdecke neue Themen und Creator"
                ],
                imagePlaceholder: ""
            },
            emailLogin: "E-Mail-Anmeldung",
            emailRegister: "E-Mail-Registrierung",
            email: "E-Mail-Adresse",
            password: "Passwort",
            login: "Anmelden",
            register: "Registrieren",
            or: "oder",
            close: "Schließen",
            error: "Fehler",
            rememberMe: "Angemeldet bleiben",
            clearCache: "Gespeicherte Anmeldedaten löschen",
            loading: "Lädt...",
            invalidEmail: "Bitte gib eine gültige E-Mail-Adresse ein",
            passwordTooShort: "Das Passwort muss mindestens 6 Zeichen lang sein",
            mastodonSetup: "Mastodon-Konto einrichten",
            mastodonStarting: "Starte Mastodon-Konto-Erstellung...",
            mastodonUsernameGen: "Generiere Benutzernamen aus E-Mail...",
            mastodonCheckingUsername: "Überprüfe Benutzernamen-Verfügbarkeit...",
            mastodonUsernameTaken: "Benutzername vergeben, versuche Variationen...",
            mastodonCreating: "Erstelle Mastodon-Konto...",
            mastodonSuccess: "Mastodon-Konto erfolgreich erstellt!",
            mastodonFailed: "Mastodon-Konto-Erstellung fehlgeschlagen",
            mastodonError: "Fehler beim Mastodon-Setup",
            mastodonAuthRequired: "Authentifizierung erforderlich - die meisten Instanzen erlauben keine öffentliche Registrierung",
            mastodonManualSetup: "Du musst dein Mastodon-Konto manuell erstellen",
            mastodonContinueLocal: "Fortfahren mit lokaler Kontoerstellung..."
        }
    };

    const currentContent = content[language];

    return (
        <div className="login-container">
            <div className="login-layout">
                {/* Left side - Explanation */}
                <div className="explanation-section">
                    <div className="explanation-content">
                        <h1 className="explanation-title">{currentContent.explanation.title}</h1>
                        <p className="explanation-description">{currentContent.explanation.description}</p>
                        
                        <div className="explanation-features">
                            {currentContent.explanation.features.map((feature, index) => (
                                <div key={index} className="explanation-feature">
                                    <span className="feature-text">{feature}</span>
                                </div>
                            ))}
                        </div>
                        
                        <div className="explanation-image-placeholder">
                            <div className="image-container">
                                <span className="placeholder-icon">{currentContent.explanation.imagePlaceholder}</span>
                                <p className="placeholder-text">
                                    {language === 'en' ? 'Your personalized feed preview will appear here' : 'Ihr personalisierter Feed-Vorschau wird hier angezeigt'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right side - Login */}
                <div className="login-section">
                    <div className="login-card">
                        <h2 className="login-title">{currentContent.title}</h2>
                        <p className="login-subtitle">{currentContent.subtitle}</p>
                        
                        {/* Google Login */}
                        <GoogleLoginButton onClick={handleGoogleClick} className="google-login-btn">
                            <span>Google Login</span>
                        </GoogleLoginButton>
                        
                        {showGoogle && (
                            <div className="google-login-container">
                                <GoogleLogin
                                    onSuccess={onGoogleLogin}
                                    onError={() => alert("Google Login Failed")}
                                    width="100%"
                                    useOneTap
                                />
                            </div>
                        )}

                        <FacebookLoginButton onLogin={onFacebookLogin} text="Meta Login" />

                        <button className="email-login-btn" onClick={() => setShowEmailModal(true)}>
                            <span>{currentContent.emailLogin}</span>
                        </button>

                        <button className="ard-login-btn" onClick={onOtherLogin}>
                            <img src="/src/assets/ARD_logo.png" alt="ARD Logo" className="ard-logo" />
                            <span>ARD Login</span>
                        </button>

                        <button className="zdf-login-btn" onClick={onZDFLogin}>
                            <img src="/src/assets/BG_QG_DE_Logo_03_updt.png" alt="ZDF Logo" className="zdf-logo" />
                            <span>ZDF Login</span>
                        </button>
                    </div>
                </div>
            </div>

            {showEmailModal && (
                <div className="modal-bg">
                    <div className="modal-content">
                        <h2 className="modal-title">{currentContent.emailLogin}</h2>
                        <form onSubmit={handleEmailSubmit}>
                            <div className="form-group">
                                <label htmlFor="email">{currentContent.email}</label>
                                <input
                                    type="email"
                                    id="email"
                                    className="modal-input"
                                    placeholder={currentContent.email}
                                    value={emailForm.email}
                                    onChange={(e) => handleEmailChange('email', e.target.value)}
                                    disabled={isLoading}
                                />
                                {emailError && emailError.includes('Please enter a valid email address') && (
                                    <div className="modal-error">{currentContent.invalidEmail}</div>
                                )}
                            </div>
                            <div className="form-group">
                                <label htmlFor="password">{currentContent.password}</label>
                                <input
                                    type="password"
                                    id="password"
                                    className="modal-input"
                                    placeholder={currentContent.password}
                                    value={emailForm.password}
                                    onChange={(e) => handleEmailChange('password', e.target.value)}
                                    disabled={isLoading}
                                />
                                {emailError && emailError.includes('Password must be at least 6 characters') && (
                                    <div className="modal-error">{currentContent.passwordTooShort}</div>
                                )}
                            </div>
                            {emailError && !emailError.includes('Please enter a valid email address') && !emailError.includes('Password must be at least 6 characters') && (
                                <div className="modal-error">{emailError}</div>
                            )}
                            
                            {/* Mastodon API Status Display */}
                            {mastodonStatus && (
                                <div className="mastodon-status">
                                    <div className="mastodon-status-header">
                                        <span className="mastodon-icon">🐘</span>
                                        <span className="mastodon-status-title">Mastodon Account Setup</span>
                                    </div>
                                    <div className="mastodon-status-message">{mastodonStatus}</div>
                                </div>
                            )}
                            
                            <div className="modal-actions">
                                <div className="remember-me-checkbox">
                                    <input
                                        type="checkbox"
                                        id="rememberMe"
                                        checked={rememberMe}
                                        onChange={() => setRememberMe(!rememberMe)}
                                        disabled={isLoading}
                                    />
                                    <label htmlFor="rememberMe">{currentContent.rememberMe}</label>
                                </div>
                                <button type="submit" className="modal-submit-btn" disabled={isLoading}>
                                    {isLoading ? currentContent.loading : currentContent.login}
                                </button>
                                <button type="button" className="modal-submit-btn" onClick={handleEmailRegister} disabled={isLoading}>
                                    {isLoading ? currentContent.loading : currentContent.register}
                                </button>
                                {rememberMe && (
                                    <button type="button" className="modal-submit-btn" onClick={clearCachedCredentials} disabled={isLoading}>
                                        {currentContent.clearCache}
                                    </button>
                                )}
                            </div>
                        </form>
                        <button className="modal-cancel-btn" onClick={() => setShowEmailModal(false)}>
                            {currentContent.close}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LoginPage;