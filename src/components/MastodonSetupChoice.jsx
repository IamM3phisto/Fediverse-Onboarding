import React, { useState, useEffect } from 'react';

const MastodonSetupChoice = ({ userData, onComplete, language = 'en' }) => {
    const [selectedOption, setSelectedOption] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const content = {
        en: {
            title: "Welcome to Mastodon! 🐘",
            subtitle: "This is a concept demonstration of how Mastodon account setup could work. Choose how you'd like to proceed:",
            oauthOption: {
                title: "OAuth Setup (Concept Demo)",
                description: "This would connect to existing Mastodon accounts or create new ones using OAuth authentication. In a real implementation, this would handle the full OAuth flow.",
                benefits: [
                    "Works with all Mastodon instances",
                    "More secure and reliable",
                    "Industry standard approach",
                    "No need to remember additional passwords",
                    "Required for account creation on most instances"
                ],
                button: "Demo OAuth Flow"
            },
            directOption: {
                title: "Direct Account Creation (Concept Demo)",
                description: "This would attempt to create accounts directly on Mastodon instances. In practice, most instances require OAuth, but this shows the concept.",
                benefits: [
                    "Conceptual demonstration",
                    "Shows the intended user flow",
                    "Would work on instances that allow it"
                ],
                button: "Demo Direct Creation"
            },
            skipOption: {
                title: "Skip for Now",
                description: "Continue with the app without Mastodon setup",
                benefits: [
                    "Continue immediately",
                    "Set up Mastodon later",
                    "Focus on other features first"
                ],
                button: "Skip Mastodon Setup"
            },
            continueButton: "Continue",
            backButton: "Back to Login"
        },
        de: {
            title: "Willkommen bei Mastodon! 🐘",
            subtitle: "Dies ist eine Konzeptdemonstration, wie die Mastodon-Kontoeinrichtung funktionieren könnte. Wähle aus, wie du fortfahren möchtest:",
            oauthOption: {
                title: "OAuth-Einrichtung (Konzept-Demo)",
                description: "Dies würde bestehende Mastodon-Konten verbinden oder neue mit OAuth-Authentifizierung erstellen. In einer echten Implementierung würde dies den vollständigen OAuth-Flow handhaben.",
                benefits: [
                    "Funktioniert mit allen Mastodon-Instanzen",
                    "Sicherer und zuverlässiger",
                    "Industriestandard-Ansatz",
                    "Keine zusätzlichen Passwörter zu merken",
                    "Erforderlich für Kontoerstellung auf den meisten Instanzen"
                ],
                button: "OAuth-Flow Demo"
            },
            directOption: {
                title: "Direkte Kontoerstellung (Konzept-Demo)",
                description: "Dies würde versuchen, Konten direkt auf Mastodon-Instanzen zu erstellen. In der Praxis benötigen die meisten Instanzen OAuth, aber dies zeigt das Konzept.",
                benefits: [
                    "Konzeptuelle Demonstration",
                    "Zeigt den beabsichtigten Benutzer-Flow",
                    "Würde auf Instanzen funktionieren, die es erlauben"
                ],
                button: "Direkte Erstellung Demo"
            },
            skipOption: {
                title: "Überspringen",
                description: "Fahre mit der App ohne Mastodon-Einrichtung fort",
                benefits: [
                    "Sofort fortfahren",
                    "Mastodon später einrichten",
                    "Zuerst auf andere Funktionen konzentrieren"
                ],
                button: "Mastodon-Einrichtung überspringen"
            },
            continueButton: "Fortfahren",
            backButton: "Zurück zum Login"
        }
    };

    const currentContent = content[language];

    const handleOptionSelect = (option) => {
        setSelectedOption(option);
    };

    const handleContinue = () => {
        if (!selectedOption) {
            console.log('❌ No option selected, cannot continue');
            return; // No option selected
        }

        console.log(`🚀 User selected option: ${selectedOption}`);
        console.log(`📋 Selection details:`, {
            option: selectedOption,
            userEmail: userData.email,
            timestamp: new Date().toISOString()
        });

        setIsLoading(true);
        
        // Store the user's choice
        localStorage.setItem(`mastodon_setup_choice_${userData.email}`, selectedOption);
        console.log(`💾 Mastodon setup choice stored: ${selectedOption}`);
        
        // Call onComplete with the selected option
        console.log(`🔄 Calling onComplete with option: ${selectedOption}`);
        onComplete(selectedOption);
    };

    const handleBackToLogin = () => {
        // Clear session and go back to login
        localStorage.removeItem('cached_token');
        localStorage.removeItem('cached_user');
        window.location.reload();
    };

    // Log when component mounts and when props change
    useEffect(() => {
        console.log('🚀 MastodonSetupChoice component mounted');
        console.log('📋 Component props:', {
            userData: userData,
            onComplete: onComplete,
            language: language,
            timestamp: new Date().toISOString()
        });
        console.log('📋 Initial state:', {
            selectedOption: selectedOption,
            isLoading: isLoading
        });
        
        // Check localStorage for this user
        const newUserFlag = localStorage.getItem(`new_user_${userData.email}`);
        const onboardingCompleted = localStorage.getItem(`onboarding_completed_${userData.email}`);
        const interests = localStorage.getItem(`interests_${userData.email}`);
        
        console.log('🔍 LocalStorage check for user:', {
            email: userData.email,
            newUserFlag: newUserFlag,
            onboardingCompleted: onboardingCompleted,
            interests: interests
        });
        
        // Validate props
        if (!userData || !userData.email) {
            console.error('❌ MastodonSetupChoice: Missing userData or userData.email');
        }
        if (!onComplete) {
            console.error('❌ MastodonSetupChoice: Missing onComplete function');
        }
    }, [userData, onComplete, language]);

    // Fallback display if props are missing
    if (!userData || !userData.email) {
        console.error('❌ MastodonSetupChoice: Cannot render without userData');
        return (
            <div className="mastodon-setup-choice-container">
                <div className="mastodon-setup-choice-card">
                    <div className="welcome-header">
                        <div className="welcome-icon">⚠️</div>
                        <h1 className="welcome-title">Error: Missing User Data</h1>
                        <p className="welcome-subtitle">The component cannot render without proper user data.</p>
                    </div>
                    <div className="debug-section">
                        <h4>🐛 Debug Information</h4>
                        <div className="debug-info">
                            <p><strong>userData:</strong> {JSON.stringify(userData)}</p>
                            <p><strong>onComplete:</strong> {typeof onComplete}</p>
                            <p><strong>language:</strong> {language}</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mastodon-setup-choice-container">
            <div className="mastodon-setup-choice-card">
                <div className="welcome-header">
                    <div className="welcome-icon">🎉</div>
                    <h1 className="welcome-title">{currentContent.title}</h1>
                    <p className="welcome-subtitle">{currentContent.subtitle}</p>
                    
                    {/* Warning Notice */}
                    <div className="warning-notice">
                        <div className="warning-icon">ℹ️</div>
                        <div className="warning-content">
                            <h4>Concept Demonstration</h4>
                            <p>
                                {language === 'en' 
                                    ? 'This is a low-fidelity prototype demonstrating the user experience flow for Mastodon account setup. The actual OAuth implementation and API calls are not functional in this demo version. This shows the intended user journey and interface design.'
                                    : 'Dies ist ein Low-Fidelity-Prototyp, der den Benutzererfahrungs-Flow für die Mastodon-Kontoeinrichtung demonstriert. Die eigentliche OAuth-Implementierung und API-Aufrufe sind in dieser Demo-Version nicht funktional. Dies zeigt die beabsichtigte Benutzerreise und das Interface-Design.'
                                }
                            </p>
                        </div>
                    </div>
                </div>

                <div className="setup-options">
                    {/* OAuth Option */}
                    <div 
                        className={`setup-option ${selectedOption === 'oauth' ? 'selected' : ''}`}
                        onClick={() => handleOptionSelect('oauth')}
                    >
                        <div className="option-header">
                            <div className="option-icon">🔐</div>
                            <h3 className="option-title">{currentContent.oauthOption.title}</h3>
                        </div>
                        <p className="option-description">{currentContent.oauthOption.description}</p>
                        <ul className="option-benefits">
                            {currentContent.oauthOption.benefits.map((benefit, index) => (
                                <li key={index}>✓ {benefit}</li>
                            ))}
                        </ul>
                        <div className="option-button">{currentContent.oauthOption.button}</div>
                    </div>

                    {/* Direct Option */}
                    <div 
                        className={`setup-option ${selectedOption === 'direct' ? 'selected' : ''}`}
                        onClick={() => handleOptionSelect('direct')}
                    >
                        <div className="option-header">
                            <div className="option-icon">⚡</div>
                            <h3 className="option-title">{currentContent.directOption.title}</h3>
                        </div>
                        <p className="option-description">{currentContent.directOption.description}</p>
                        <ul className="option-benefits">
                            {currentContent.directOption.benefits.map((benefit, index) => (
                                <li key={index}>✓ {benefit}</li>
                            ))}
                        </ul>
                        <div className="option-button">{currentContent.directOption.button}</div>
                    </div>

                    {/* Skip Option */}
                    <div 
                        className={`setup-option ${selectedOption === 'skip' ? 'selected' : ''}`}
                        onClick={() => handleOptionSelect('skip')}
                    >
                        <div className="option-header">
                            <div className="option-icon">⏭️</div>
                            <h3 className="option-title">{currentContent.skipOption.title}</h3>
                        </div>
                        <p className="option-description">{currentContent.skipOption.description}</p>
                        <ul className="option-benefits">
                            {currentContent.skipOption.benefits.map((benefit, index) => (
                                <li key={index}>✓ {benefit}</li>
                            ))}
                        </ul>
                        <div className="option-button">{currentContent.skipOption.button}</div>
                    </div>
                </div>

                <div className="choice-actions">
                    <button 
                        className="back-btn"
                        onClick={handleBackToLogin}
                        disabled={isLoading}
                    >
                        {currentContent.backButton}
                    </button>
                    <button 
                        className="continue-btn"
                        onClick={handleContinue}
                        disabled={!selectedOption || isLoading}
                    >
                        {isLoading ? 'Setting up...' : currentContent.continueButton}
                    </button>
                </div>

                {selectedOption && (
                    <div className="selection-summary">
                        <p>
                            <strong>Selected:</strong> {
                                selectedOption === 'oauth' ? 'OAuth Setup' :
                                selectedOption === 'direct' ? 'Direct Account Creation' :
                                'Skip Mastodon Setup'
                            }
                        </p>
                    </div>
                )}


            </div>
        </div>
    );
};

export default MastodonSetupChoice;
