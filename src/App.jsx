import React, { useState, useEffect } from "react";
import LoginPage from "./components/LoginPage";
import MultiSelect from "./components/MultiSelect";
import MastodonAccountCreation from './components/MastodonAccountCreation';
import MastodonOAuthCreation from './components/MastodonOAuthCreation';
import MastodonSetupChoice from './components/MastodonSetupChoice';
import MastodonService from "./services/mastodonService";
import mastodonFeedService from "./services/mastodonFeedService";
import { realMastodonAccounts, topicAccounts } from "./data/realMastodonAccounts";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./App.css";

function App() {
    const [screen, setScreen] = useState('login');
    const [selectedInterests, setSelectedInterests] = useState([]);
    const [interestDetails, setInterestDetails] = useState({});
    const [token, setToken] = useState(localStorage.getItem('jwt_token') || '');
    const [user, setUser] = useState(null);
    const [language, setLanguage] = useState('en'); // 'en' or 'de'
    const [accountPosts, setAccountPosts] = useState({}); // Store fetched real posts
    const [loadingPosts, setLoadingPosts] = useState(false);
    const [accountFeedback, setAccountFeedback] = useState({}); // Store like/dislike feedback

    // Language content
    const content = {
        en: {
            interests: {
                title: "What Interests You?",
                subtitle: "Select topics to help us find the best accounts for you to follow",
                continue: "Continue with",
                continueSingular: "Interest",
                continuePlural: "Interests"
            },
            details: {
                title: "Refine Your Preferences",
                subtitle: "Help us find the perfect accounts and content creators for you",
                topicLabel: "What specific",
                topicLabelEnd: "topics do you want to see?",
                hint: "Hold Ctrl/Cmd to select multiple topics",
                detailedTitle: "What types of accounts and content do you prefer?",
                back: "← Back to Interests",
                finish: "Find My Perfect Feed"
            },
            success: {
                title: "Perfect! We've created your personalized social media curation profile.",
                summary: "Summary:",
                mainInterests: "main interest areas",
                specificTopics: "specific topics selected",
                detailedPreferences: "detailed preferences chosen",
                description: "We'll use this to find the best accounts, creators, and content for your feed!",
                console: "Check the console for your complete profile data."
            }
        },
        de: {
            interests: {
                title: "Was interessiert dich?",
                subtitle: "Wähle Themen aus, um die besten Konten für dich zu finden",
                continue: "Weiter mit",
                continueSingular: "Interesse",
                continuePlural: "Interessen"
            },
            details: {
                title: "Verfeinere deine Präferenzen",
                subtitle: "Hilf uns, die perfekten Konten und Content Creator für dich zu finden",
                topicLabel: "Welche spezifischen",
                topicLabelEnd: "Themen möchtest du sehen?",
                hint: "Halte Strg/Cmd gedrückt, um mehrere Themen auszuwählen",
                detailedTitle: "Welche Arten von Konten und Inhalten bevorzugst du?",
                back: "← Zurück zu Interessen",
                finish: "Meinen perfekten Feed finden"
            },
            success: {
                title: "Perfekt! Wir haben dein personalisiertes Social-Media-Curation-Profil erstellt.",
                summary: "Zusammenfassung:",
                mainInterests: "Hauptinteressensbereiche",
                specificTopics: "spezifische Themen ausgewählt",
                detailedPreferences: "detaillierte Präferenzen gewählt",
                description: "Wir werden dies nutzen, um die besten Konten, Creator und Inhalte für deinen Feed zu finden!",
                console: "Überprüfe die Konsole für deine vollständigen Profildaten."
            }
        }
    };

    const currentContent = content[language];

    // Language toggle function
    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'de' : 'en');
    };

    // Check for existing cached login session
    const checkCachedSession = () => {
        const cachedToken = localStorage.getItem('cached_token');
        const cachedUser = localStorage.getItem('cached_user');
        
        if (cachedToken && cachedUser) {
            try {
                const user = JSON.parse(cachedUser);
                setToken(cachedToken);
                setUser(user);
                setScreen('interests');
                return true;
            } catch (error) {
                console.error('Error parsing cached user:', error);
                // Clear invalid cache
                localStorage.removeItem('cached_token');
                localStorage.removeItem('cached_user');
            }
        }
        return false;
    };

    // Test backend connection
    const testBackend = async () => {
        try {
            const response = await fetch('/api/test');
            if (response.ok) {
                const data = await response.json();
                console.log('Backend test successful:', data);
            } else {
                console.error('Backend test failed:', response.status);
            }
        } catch (error) {
            console.error('Backend test error:', error);
        }
    };

    // Test on component mount
    React.useEffect(() => {
        // Check for cached session first
        if (!checkCachedSession()) {
            testBackend();
        }
    }, []);

    // Handlers
    const handleGoogleLogin = (credentialResponse) => {
        alert("Google Login Success! " + JSON.stringify(credentialResponse));
        // Send JWT to your backend!
    };

    const handleFacebookLogin = (userInfo) => {
        alert("Facebook Login Success! " + JSON.stringify(userInfo));
        // Send token/info to your backend!
    };

    // Email login/register integration - Browser cache only
    const handleEmailLogin = async (form, isRegister, setError, closeModal) => {
        setError('');
        
        try {
            // Simulate a small delay for better UX
            await new Promise(resolve => setTimeout(resolve, 500));
            
            if (isRegister) {
                // Check if user already exists in cache
                const existingUsers = JSON.parse(localStorage.getItem('cached_users') || '[]');
                const userExists = existingUsers.find(user => user.email === form.email);
                
                if (userExists) {
                    setError(language === 'en' ? 'User already exists' : 'Benutzer existiert bereits');
                    return;
                }
                
                // Add new user to cache
                const newUser = {
                    email: form.email,
                    password: form.password, // In a real app, this would be hashed
                    createdAt: new Date().toISOString(),
                    id: Date.now().toString(),
                    isNewUser: true // Mark as new user
                };
                
                existingUsers.push(newUser);
                localStorage.setItem('cached_users', JSON.stringify(existingUsers));
                
                console.log('🆕 Registration successful for new user:', form.email);
                
                // Auto-login after registration
                const sessionToken = btoa(`${form.email}:${Date.now()}`);
                setToken(sessionToken);
                setUser({ email: form.email, isNewUser: true });
                
                // Cache session data for persistent login
                localStorage.setItem('cached_token', sessionToken);
                localStorage.setItem('cached_user', JSON.stringify({ email: form.email, isNewUser: true }));
                localStorage.setItem('cached_password', form.password); // Store password for Mastodon setup
                
                // Mark this as a new user who needs Mastodon setup
                localStorage.setItem(`new_user_${form.email}`, 'true');
                
                // Auto-setup Mastodon with login name on mastodon.social
                const mastodonUsername = form.email.split('@')[0]; // Use part before @ as username
                localStorage.setItem('mastodon_auto_setup', JSON.stringify({
                    username: mastodonUsername,
                    instance: 'https://mastodon.social',
                    method: 'oauth',
                    status: 'pending'
                }));
                
                closeModal();
                console.log('🆕 New user registered, auto-setting up Mastodon and proceeding to interests');
                setScreen('interests');
                return;
            }
            
            // Login - Check against cached users
            const cachedUsers = JSON.parse(localStorage.getItem('cached_users') || '[]');
            const user = cachedUsers.find(u => u.email === form.email && u.password === form.password);
            
            if (!user) {
                setError(language === 'en' ? 'Invalid email or password' : 'Ungültige E-Mail oder Passwort');
                return;
            }
            
            // Login successful
            console.log('✅ Login successful for:', form.email);
            
            // Create a simple token for session management
            const sessionToken = btoa(`${form.email}:${Date.now()}`);
            setToken(sessionToken);
            setUser({ email: form.email });
            
            // Cache session data for persistent login
            localStorage.setItem('cached_token', sessionToken);
            localStorage.setItem('cached_user', JSON.stringify({ email: form.email }));
            localStorage.setItem('cached_password', form.password); // Store password for Mastodon setup
            
            // Update last login time
            const updatedUsers = cachedUsers.map(u => 
                u.email === form.email 
                    ? { ...u, lastLogin: new Date().toISOString() }
                    : u
            );
            localStorage.setItem('cached_users', JSON.stringify(updatedUsers));
            
            closeModal();
            
            // Check if this is the user's first login (no interests selected yet)
            const hasInterests = localStorage.getItem(`interests_${form.email}`);
            const isNewUser = localStorage.getItem(`new_user_${form.email}`);
            const hasCompletedOnboarding = localStorage.getItem(`onboarding_completed_${form.email}`);
            
            console.log('🔍 First login check:', {
                email: form.email,
                hasInterests: hasInterests,
                isNewUser: isNewUser,
                hasCompletedOnboarding: hasCompletedOnboarding
            });
            
            if (!hasInterests && !hasCompletedOnboarding) {
                // First login - auto-setup Mastodon and go to interests
                console.log('🆕 First login detected, auto-setting up Mastodon and proceeding to interests');
                
                // Auto-setup Mastodon with login name on mastodon.social
                const mastodonUsername = form.email.split('@')[0]; // Use part before @ as username
                localStorage.setItem('mastodon_auto_setup', JSON.stringify({
                    username: mastodonUsername,
                    instance: 'https://mastodon.social',
                    method: 'oauth',
                    status: 'pending'
                }));
                
                setScreen('interests');
            } else {
                // Returning user - go to interests
                console.log('🔄 Returning user, proceeding to interests');
                setScreen('interests');
            }
            
            return;
            
        } catch (error) {
            console.error('Login error:', error);
            setError(language === 'en' ? 'An error occurred. Please try again.' : 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
        }
    };

    const handleOtherLogin = () => {
        setScreen('interests');
    };

    const handleZDFLogin = () => {
        setScreen('interests');
    };

    // Interest selection logic with emojis
    const interests = [
        { id: 'news', name: language === 'en' ? 'News & Politics' : 'Nachrichten & Politik', emoji: '📰', color: '#3b82f6' },
        { id: 'entertainment', name: language === 'en' ? 'Entertainment' : 'Unterhaltung', emoji: '🎭', color: '#8b5cf6' },
        { id: 'lifestyle', name: 'Lifestyle', emoji: '✨', color: '#ec4899' },
        { id: 'tech', name: language === 'en' ? 'Technology' : 'Technologie', emoji: '💻', color: '#06b6d4' },
        { id: 'sports', name: language === 'en' ? 'Sports' : 'Sport', emoji: '⚽', color: '#10b981' },
        { id: 'creative', name: language === 'en' ? 'Creative Arts' : 'Kreative Künste', emoji: '🎨', color: '#f59e0b' },
        { id: 'education', name: language === 'en' ? 'Education' : 'Bildung', emoji: '📚', color: '#84cc16' },
        { id: 'business', name: 'Business', emoji: '💼', color: '#6366f1' },
        { id: 'food', name: language === 'en' ? 'Food & Cooking' : 'Essen & Kochen', emoji: '🍳', color: '#ef4444' },
        { id: 'travel', name: language === 'en' ? 'Travel' : 'Reisen', emoji: '✈️', color: '#06b6d4' }
    ];

    // Real Mastodon accounts for each interest
    // These are actual accounts that exist on Mastodon - posts will be fetched live
    const exampleAccounts = realMastodonAccounts;

    // Fetch real posts from Mastodon when interests change
    useEffect(() => {
        if (selectedInterests.length === 0 || screen !== 'interests') {
            return;
        }

        const fetchPosts = async () => {
            setLoadingPosts(true);
            console.log('📥 Fetching real Mastodon posts for selected interests...');
            
            const accountsToFetch = [];
            selectedInterests.forEach(interestId => {
                const accounts = exampleAccounts[interestId] || [];
                accounts.forEach(account => {
                    accountsToFetch.push({
                        ...account,
                        interestId,
                        key: `${account.username}@${account.instance}`
                    });
                });
            });

            console.log(`📊 Fetching ${accountsToFetch.length} accounts...`);

            const results = {};
            for (const accountInfo of accountsToFetch) {
                try {
                    console.log(`🔄 Fetching ${accountInfo.key}...`);
                    const data = await mastodonFeedService.fetchAccountPosts(
                        accountInfo.instance,
                        accountInfo.username
                    );
                    
                    if (data) {
                        results[accountInfo.key] = data;
                        console.log(`✅ Fetched data for ${accountInfo.key}:`, {
                            hasAccount: !!data.account,
                            hasPost: !!data.latestPost,
                            postContent: data.latestPost?.content?.substring(0, 50) || 'No post'
                        });
                    } else {
                        console.warn(`⚠️ No data returned for ${accountInfo.key}`);
                    }
                } catch (error) {
                    console.error(`❌ Failed to fetch ${accountInfo.key}:`, error);
                }
            }

            setAccountPosts(results);
            setLoadingPosts(false);
            console.log(`✅ Finished fetching ${Object.keys(results).length} accounts out of ${accountsToFetch.length} requested`);
        };

        fetchPosts();
    }, [selectedInterests, screen]);

    // Fetch posts for topics and detailed options
    useEffect(() => {
        if (Object.keys(interestDetails).length === 0 || screen !== 'details') {
            return;
        }

        const fetchTopicPosts = async () => {
            console.log('📥 Fetching real Mastodon posts for topics and detailed options...');
            
            const accountsToFetch = [];
            
            // Collect all topics from interestDetails
            Object.entries(interestDetails).forEach(([interestId, details]) => {
                const selectedTopics = details.topics || [];
                selectedTopics.forEach(topic => {
                    const accounts = topicAccounts[topic] || [];
                    accounts.forEach(account => {
                        accountsToFetch.push({
                            ...account,
                            topicId: topic,
                            key: `${account.username}@${account.instance}`
                        });
                    });
                });
            });

            console.log(`📊 Fetching ${accountsToFetch.length} topic-related accounts...`);

            const results = { ...accountPosts }; // Keep existing posts
            for (const accountInfo of accountsToFetch) {
                // Skip if already fetched
                if (results[accountInfo.key]) {
                    console.log(`⏭️ Skipping already cached ${accountInfo.key}`);
                    continue;
                }
                
                try {
                    console.log(`🔄 Fetching topic account ${accountInfo.key}...`);
                    const data = await mastodonFeedService.fetchAccountPosts(
                        accountInfo.instance,
                        accountInfo.username
                    );
                    
                    if (data) {
                        results[accountInfo.key] = data;
                        console.log(`✅ Fetched topic data for ${accountInfo.key}:`, {
                            hasAccount: !!data.account,
                            hasPost: !!data.latestPost,
                            postContent: data.latestPost?.content?.substring(0, 50) || 'No post'
                        });
                    } else {
                        console.warn(`⚠️ No data returned for topic ${accountInfo.key}`);
                    }
                } catch (error) {
                    console.error(`❌ Failed to fetch topic ${accountInfo.key}:`, error);
                }
            }

            setAccountPosts(results);
            console.log(`✅ Finished fetching topic accounts: ${Object.keys(results).length} total`);
        };

        fetchTopicPosts();
    }, [interestDetails, screen]);

    const toggleInterest = (interestId) => {
        setSelectedInterests((prev) =>
            prev.includes(interestId)
                ? prev.filter((i) => i !== interestId)
                : [...prev, interestId]
        );
    };

    // Handle like/dislike feedback for accounts
    const handleAccountFeedback = (accountKey, feedbackType) => {
        setAccountFeedback(prev => {
            const currentFeedback = prev[accountKey];
            
            // If clicking the same button, toggle it off
            if (currentFeedback === feedbackType) {
                const newState = { ...prev };
                delete newState[accountKey];
                console.log(`🔄 Removed ${feedbackType} for ${accountKey}`);
                return newState;
            }
            
            // Otherwise, set the new feedback
            console.log(`${feedbackType === 'like' ? '👍' : '👎'} ${feedbackType} for ${accountKey}`);
            return {
                ...prev,
                [accountKey]: feedbackType
            };
        });
    };

    const handleInterestDetailChange = (interestId, field, value) => {
        setInterestDetails(prev => ({
            ...prev,
            [interestId]: {
                ...prev[interestId],
                [field]: value
            }
        }));
    };

    const handleContinueToDetails = () => {
        if (selectedInterests.length === 0) {
            alert(language === 'en' ? 'Please select at least one interest to continue.' : 'Bitte wählen Sie mindestens ein Interesse aus, um fortzufahren.');
            return;
        }
        setScreen('details');
    };

    const handleFinishOnboarding = () => {
        // User has completed onboarding, now show Mastodon setup choice
        console.log('🎉 Onboarding completed, proceeding to Mastodon setup choice');
        console.log('📋 User details:', {
            email: user.email,
            isNewUser: user.isNewUser,
            timestamp: new Date().toISOString()
        });
        
        // Store completion status
        localStorage.setItem(`onboarding_completed_${user.email}`, 'true');
        
        // Clear the new user flag since they've completed onboarding
        localStorage.removeItem(`new_user_${user.email}`);
        console.log('🧹 Cleared new user flag for:', user.email);
        
        // Navigate to Mastodon setup choice
        setScreen('mastodon-setup-choice');
    };

    const handleLogout = () => {
        // Clear all cached session data
        localStorage.removeItem('cached_token');
        localStorage.removeItem('cached_user');
        localStorage.removeItem('cached_email');
        localStorage.removeItem('cached_password');
        
        // Reset app state
        setToken('');
        setUser(null);
        setSelectedInterests([]);
        setInterestDetails({});
        setScreen('login');
        
        console.log('User logged out successfully');
    };

    // Helper function to get topic options for each interest
    const getTopicOptions = (interestId) => {
        const topicMap = {
            news: [
                { value: 'politics', label: language === 'en' ? 'Politics & Government' : 'Politik & Regierung' },
                { value: 'world', label: language === 'en' ? 'World News' : 'Weltnachrichten' },
                { value: 'business', label: language === 'en' ? 'Business & Economy' : 'Wirtschaft & Wirtschaft' },
                { value: 'technology', label: language === 'en' ? 'Tech News' : 'Technologie-Nachrichten' },
                { value: 'health', label: language === 'en' ? 'Health & Science' : 'Gesundheit & Wissenschaft' }
            ],
            entertainment: [
                { value: 'movies', label: language === 'en' ? 'Movies & TV' : 'Filme & TV' },
                { value: 'music', label: language === 'en' ? 'Music' : 'Musik' },
                { value: 'gaming', label: language === 'en' ? 'Gaming' : 'Gaming' },
                { value: 'celebrities', label: language === 'en' ? 'Celebrities' : 'Prominente' },
                { value: 'streaming', label: language === 'en' ? 'Streaming & Shows' : 'Streaming & Shows' }
            ],
            lifestyle: [
                { value: 'fashion', label: language === 'en' ? 'Fashion & Style' : 'Mode & Stil' },
                { value: 'beauty', label: language === 'en' ? 'Beauty & Wellness' : 'Schönheit & Wellness' },
                { value: 'fitness', label: language === 'en' ? 'Fitness & Health' : 'Fitness & Gesundheit' },
                { value: 'relationships', label: language === 'en' ? 'Relationships & Dating' : 'Beziehungen & Dating' },
                { value: 'parenting', label: language === 'en' ? 'Parenting & Family' : 'Elternschaft & Familie' }
            ],
            tech: [
                { value: 'software', label: language === 'en' ? 'Software & Apps' : 'Software & Apps' },
                { value: 'hardware', label: language === 'en' ? 'Hardware & Gadgets' : 'Hardware & Gadgets' },
                { value: 'ai', label: language === 'en' ? 'AI & Machine Learning' : 'KI & Maschinelles Lernen' },
                { value: 'startups', label: language === 'en' ? 'Startups & Innovation' : 'Startups & Innovation' },
                { value: 'cybersecurity', label: language === 'en' ? 'Cybersecurity' : 'Cybersicherheit' },
                { value: 'tech', label: language === 'en' ? 'General Technology' : 'Allgemeine Technologie' }
            ],
            sports: [
                { value: 'football', label: language === 'en' ? 'Football' : 'Fußball' },
                { value: 'basketball', label: language === 'en' ? 'Basketball' : 'Basketball' },
                { value: 'tennis', label: language === 'en' ? 'Tennis' : 'Tennis' },
                { value: 'olympics', label: language === 'en' ? 'Olympics & Athletics' : 'Olympische Spiele & Leichtathletik' },
                { value: 'esports', label: language === 'en' ? 'Esports' : 'E-Sport' }
            ],
            creative: [
                { value: 'art', label: language === 'en' ? 'Visual Arts' : 'Bildende Kunst' },
                { value: 'design', label: language === 'en' ? 'Design & Graphics' : 'Design & Grafik' },
                { value: 'photography', label: language === 'en' ? 'Photography' : 'Fotografie' },
                { value: 'writing', label: language === 'en' ? 'Writing & Literature' : 'Schreiben & Literatur' },
                { value: 'crafts', label: language === 'en' ? 'Crafts & DIY' : 'Handwerk & DIY' }
            ],
            education: [
                { value: 'academic', label: language === 'en' ? 'Academic & Research' : 'Akademisch & Forschung' },
                { value: 'skills', label: language === 'en' ? 'Skills & Learning' : 'Fähigkeiten & Lernen' },
                { value: 'languages', label: language === 'en' ? 'Languages' : 'Sprachen' },
                { value: 'career', label: language === 'en' ? 'Career Development' : 'Karriereentwicklung' },
                { value: 'personal', label: language === 'en' ? 'Personal Growth' : 'Persönliches Wachstum' }
            ],
            business: [
                { value: 'entrepreneurship', label: language === 'en' ? 'Entrepreneurship' : 'Unternehmertum' },
                { value: 'marketing', label: language === 'en' ? 'Marketing & Branding' : 'Marketing & Branding' },
                { value: 'finance', label: language === 'en' ? 'Finance & Investing' : 'Finanzen & Investieren' },
                { value: 'leadership', label: language === 'en' ? 'Leadership & Management' : 'Führung & Management' },
                { value: 'startups', label: language === 'en' ? 'Startups & Innovation' : 'Startups & Innovation' }
            ],
            food: [
                { value: 'cooking', label: language === 'en' ? 'Cooking & Recipes' : 'Kochen & Rezepte' },
                { value: 'restaurants', label: language === 'en' ? 'Restaurants & Dining' : 'Restaurants & Essen' },
                { value: 'nutrition', label: language === 'en' ? 'Nutrition & Health' : 'Ernährung & Gesundheit' },
                { value: 'baking', label: language === 'en' ? 'Baking & Desserts' : 'Backen & Desserts' },
                { value: 'international', label: language === 'en' ? 'International Cuisine' : 'Internationale Küche' }
            ],
            travel: [
                { value: 'destinations', label: language === 'en' ? 'Destinations' : 'Reiseziele' },
                { value: 'adventure', label: language === 'en' ? 'Adventure & Outdoor' : 'Abenteuer & Outdoor' },
                { value: 'culture', label: language === 'en' ? 'Culture & History' : 'Kultur & Geschichte' },
                { value: 'budget', label: language === 'en' ? 'Budget Travel' : 'Budget-Reisen' },
                { value: 'luxury', label: language === 'en' ? 'Luxury Travel' : 'Luxus-Reisen' }
            ]
        };
        return topicMap[interestId] || [];
    };

    const getDetailedOptions = (topic) => {
        const detailedMap = {
            // News topics - focused on content creators and accounts to follow
            politics: language === 'en' 
                ? ['Political Analysts', 'Government Officials', 'Policy Think Tanks', 'Political Journalists', 'Election Coverage', 'Political Commentators', 'Civic Organizations', 'Voting Rights Advocates', 'Political Satire', 'Local Politics']
                : ['Politikanalysten', 'Regierungsbeamte', 'Politik-Denkfabriken', 'Politikjournalisten', 'Wahlberichterstattung', 'Politikkommentatoren', 'Bürgerorganisationen', 'Wahlrechtsaktivisten', 'Politische Satire', 'Lokale Politik'],
            world: language === 'en'
                ? ['International Correspondents', 'Foreign Policy Experts', 'Global News Outlets', 'Regional Reporters', 'Conflict Zone Journalists', 'Diplomatic Sources', 'International Organizations', 'Cultural Correspondents', 'Economic Analysts', 'Human Rights Advocates']
                : ['Internationale Korrespondenten', 'Außenpolitikexperten', 'Globale Nachrichtenagenturen', 'Regionale Reporter', 'Konfliktzonen-Journalisten', 'Diplomatische Quellen', 'Internationale Organisationen', 'Kulturkorrespondenten', 'Wirtschaftsanalysten', 'Menschenrechtsaktivisten'],
            business: language === 'en'
                ? ['Business Journalists', 'Market Analysts', 'Startup Founders', 'Industry Experts', 'Economic Commentators', 'Business Leaders', 'Financial Advisors', 'Investment Analysts', 'Corporate News', 'Small Business Owners']
                : ['Wirtschaftsjournalisten', 'Marktanalysten', 'Startup-Gründer', 'Branchenexperten', 'Wirtschaftskommentatoren', 'Geschäftsführer', 'Finanzberater', 'Investmentanalysten', 'Unternehmensnachrichten', 'Kleinunternehmer'],
            technology: language === 'en'
                ? ['Tech Journalists', 'Tech Analysts', 'Industry Insiders', 'Product Reviewers', 'Tech Influencers', 'Developer Communities', 'Tech Companies', 'Innovation Labs', 'Tech Events', 'Digital Transformation']
                : ['Technologiejournalisten', 'Technologieanalysten', 'Brancheninsider', 'Produktbewerter', 'Tech-Influencer', 'Entwicklergemeinschaften', 'Technologieunternehmen', 'Innovationslabore', 'Tech-Events', 'Digitale Transformation'],
            health: language === 'en'
                ? ['Medical Professionals', 'Health Journalists', 'Research Scientists', 'Wellness Experts', 'Public Health Officials', 'Medical Researchers', 'Health Organizations', 'Mental Health Advocates', 'Nutrition Experts', 'Fitness Professionals']
                : ['Mediziner', 'Gesundheitsjournalisten', 'Forschungswissenschaftler', 'Wellness-Experten', 'Öffentliche Gesundheitsbeamte', 'Medizinforscher', 'Gesundheitsorganisationen', 'Psychische Gesundheit Aktivisten', 'Ernährungsexperten', 'Fitness-Profis'],
            
            // Entertainment topics - focused on creators and content
            movies: language === 'en'
                ? ['Film Critics', 'Movie Directors', 'Actors & Actresses', 'Film Studios', 'Movie Reviewers', 'Film Festivals', 'Cinema History', 'Movie News', 'Behind the Scenes', 'Film Analysis']
                : ['Filmkritiker', 'Filmregisseure', 'Schauspieler & Schauspielerinnen', 'Filmstudios', 'Filmrezensenten', 'Filmfestivals', 'Filmgeschichte', 'Filmnachrichten', 'Hinter den Kulissen', 'Filmanalyse'],
            music: language === 'en'
                ? ['Musicians', 'Music Producers', 'Music Journalists', 'Record Labels', 'Music Venues', 'Music Festivals', 'Music Critics', 'Genre Specialists', 'Music History', 'Live Performances']
                : ['Musiker', 'Musikproduzenten', 'Musikjournalisten', 'Plattenfirmen', 'Musikstätten', 'Musikfestivals', 'Musikkritiker', 'Genre-Spezialisten', 'Musikgeschichte', 'Live-Auftritte'],
            gaming: language === 'en'
                ? ['Gamers', 'Game Developers', 'Gaming Companies', 'Gaming Journalists', 'Esports Players', 'Gaming Streamers', 'Game Reviewers', 'Gaming Communities', 'Gaming Events', 'Gaming News']
                : ['Gamer', 'Spieleentwickler', 'Gaming-Unternehmen', 'Gaming-Journalisten', 'E-Sport-Spieler', 'Gaming-Streamer', 'Spielerezensenten', 'Gaming-Gemeinschaften', 'Gaming-Events', 'Gaming-Nachrichten'],
            celebrities: language === 'en'
                ? ['Celebrity News', 'Celebrity Interviews', 'Celebrity Lifestyle', 'Celebrity Fashion', 'Celebrity Relationships', 'Celebrity Business', 'Celebrity Philanthropy', 'Celebrity Travel', 'Celebrity Fitness', 'Celebrity Parenting']
                : ['Prominenten-Nachrichten', 'Prominenten-Interviews', 'Prominenten-Lifestyle', 'Prominenten-Mode', 'Prominenten-Beziehungen', 'Prominenten-Geschäft', 'Prominenten-Philanthropie', 'Prominenten-Reisen', 'Prominenten-Fitness', 'Prominenten-Elternschaft'],
            streaming: language === 'en'
                ? ['Streaming Services', 'TV Show Creators', 'Series Writers', 'Streaming News', 'Show Reviews', 'Binge-worthy Content', 'Streaming Recommendations', 'Original Content', 'Streaming Technology', 'Viewing Trends']
                : ['Streaming-Dienste', 'TV-Show-Schöpfer', 'Serienautoren', 'Streaming-Nachrichten', 'Show-Bewertungen', 'Binge-würdige Inhalte', 'Streaming-Empfehlungen', 'Original-Inhalte', 'Streaming-Technologie', 'Sehgewohnheiten'],
            
            // Lifestyle topics - focused on content creators and accounts to follow
            fashion: language === 'en'
                ? ['Fashion Designers', 'Fashion Bloggers', 'Style Influencers', 'Fashion Brands', 'Fashion Photographers', 'Fashion Editors', 'Sustainable Fashion', 'Street Style', 'Fashion Trends', 'Fashion Events']
                : ['Modedesigner', 'Modeblogger', 'Stil-Influencer', 'Modemarken', 'Modefotografen', 'Moderedakteure', 'Nachhaltige Mode', 'Street Style', 'Modetrends', 'Mode-Events'],
            beauty: language === 'en'
                ? ['Beauty Influencers', 'Makeup Artists', 'Skincare Experts', 'Beauty Brands', 'Beauty Bloggers', 'Hair Stylists', 'Beauty Reviews', 'Beauty Tips', 'Beauty Science', 'Beauty Trends']
                : ['Beauty-Influencer', 'Make-up-Künstler', 'Hautpflege-Experten', 'Beauty-Marken', 'Beauty-Blogger', 'Friseure', 'Beauty-Bewertungen', 'Beauty-Tipps', 'Beauty-Wissenschaft', 'Beauty-Trends'],
            fitness: language === 'en'
                ? ['Fitness Trainers', 'Athletes', 'Fitness Influencers', 'Gym Owners', 'Nutritionists', 'Wellness Coaches', 'Fitness Brands', 'Workout Videos', 'Health Tips', 'Fitness Challenges']
                : ['Fitnesstrainer', 'Athleten', 'Fitness-Influencer', 'Fitnessstudio-Besitzer', 'Ernährungsberater', 'Wellness-Coaches', 'Fitness-Marken', 'Workout-Videos', 'Gesundheitstipps', 'Fitness-Herausforderungen'],
            relationships: language === 'en'
                ? ['Relationship Coaches', 'Dating Experts', 'Marriage Counselors', 'Psychology Experts', 'Love & Romance', 'Communication Skills', 'Relationship Advice', 'Dating Apps', 'Couples Therapy', 'Relationship Science']
                : ['Beziehungs-Coaches', 'Dating-Experten', 'Eheberater', 'Psychologie-Experten', 'Liebe & Romantik', 'Kommunikationsfähigkeiten', 'Beziehungsberatung', 'Dating-Apps', 'Paartherapie', 'Beziehungswissenschaft'],
            parenting: language === 'en'
                ? ['Parenting Experts', 'Child Psychologists', 'Family Coaches', 'Parenting Bloggers', 'Child Development', 'Educational Resources', 'Family Activities', 'Parenting Tips', 'Special Needs', 'Family Wellness']
                : ['Elternschafts-Experten', 'Kinderpsychologen', 'Familien-Coaches', 'Elternschafts-Blogger', 'Kindesentwicklung', 'Bildungsressourcen', 'Familienaktivitäten', 'Elternschafts-Tipps', 'Besondere Bedürfnisse', 'Familien-Wellness'],
            
            // Technology topics - focused on content creators and accounts to follow
            software: language === 'en'
                ? ['Software Developers', 'Tech Companies', 'Open Source Projects', 'Developer Advocates', 'Tech Bloggers', 'Software Reviews', 'Coding Tutorials', 'Tech News', 'Developer Tools', 'Software Trends']
                : ['Softwareentwickler', 'Technologieunternehmen', 'Open-Source-Projekte', 'Entwickler-Advokaten', 'Tech-Blogger', 'Software-Bewertungen', 'Programmier-Tutorials', 'Tech-Nachrichten', 'Entwicklertools', 'Software-Trends'],
            hardware: language === 'en'
                ? ['Hardware Reviewers', 'Tech YouTubers', 'Computer Builders', 'Gadget Experts', 'Hardware Companies', 'Tech Specs', 'Build Guides', 'Hardware News', 'Component Reviews', 'Tech Comparisons']
                : ['Hardware-Rezensenten', 'Tech-YouTuber', 'Computer-Builder', 'Gadget-Experten', 'Hardware-Unternehmen', 'Tech-Spezifikationen', 'Build-Anleitungen', 'Hardware-Nachrichten', 'Komponenten-Bewertungen', 'Tech-Vergleiche'],
            ai: language === 'en'
                ? ['AI Researchers', 'Machine Learning Experts', 'AI Companies', 'Tech Innovators', 'AI Ethics', 'AI Applications', 'Neural Networks', 'Deep Learning', 'AI News', 'Future of AI']
                : ['KI-Forscher', 'Maschinelles Lernen Experten', 'KI-Unternehmen', 'Tech-Innovatoren', 'KI-Ethik', 'KI-Anwendungen', 'Neuronale Netze', 'Deep Learning', 'KI-Nachrichten', 'Zukunft der KI'],
            cybersecurity: language === 'en'
                ? ['Security Experts', 'Ethical Hackers', 'Security Researchers', 'Cybersecurity Companies', 'Security News', 'Threat Intelligence', 'Security Tools', 'Privacy Advocates', 'Security Training', 'Incident Response']
                : ['Sicherheitsexperten', 'Ethische Hacker', 'Sicherheitsforscher', 'Cybersicherheits-Unternehmen', 'Sicherheitsnachrichten', 'Bedrohungsintelligenz', 'Sicherheitstools', 'Datenschutzaktivisten', 'Sicherheitstraining', 'Vorfallreaktion'],
            
            // Sports topics - focused on content creators and accounts to follow
            football: language === 'en'
                ? ['Football Players', 'Sports Journalists', 'Football Clubs', 'Sports Analysts', 'Football Coaches', 'Sports News', 'Match Reports', 'Player Profiles', 'Transfer News', 'Football History']
                : ['Fußballspieler', 'Sportjournalisten', 'Fußballvereine', 'Sportanalysten', 'Fußballtrainer', 'Sportnachrichten', 'Spielberichte', 'Spielerprofile', 'Transfernachrichten', 'Fußballgeschichte'],
            basketball: language === 'en'
                ? ['Basketball Players', 'NBA Analysts', 'Basketball Coaches', 'Sports Commentators', 'Basketball Teams', 'Game Highlights', 'Player Stats', 'Basketball News', 'College Basketball', 'Basketball Culture']
                : ['Basketballspieler', 'NBA-Analysten', 'Basketballtrainer', 'Sportkommentatoren', 'Basketballteams', 'Spielhighlights', 'Spielerstatistiken', 'Basketballnachrichten', 'College-Basketball', 'Basketballkultur'],
            tennis: language === 'en'
                ? ['Tennis Players', 'Tennis Coaches', 'Tennis Analysts', 'Grand Slam Coverage', 'Tennis News', 'Player Rankings', 'Tennis Techniques', 'Tennis History', 'Tennis Equipment', 'Tennis Events']
                : ['Tennisspieler', 'Tennistrainer', 'Tennis-Analysten', 'Grand-Slam-Berichterstattung', 'Tennisnachrichten', 'Spielerranglisten', 'Tennistechniken', 'Tennisgeschichte', 'Tennisausrüstung', 'Tennis-Events'],
            olympics: language === 'en'
                ? ['Olympic Athletes', 'Sports Commentators', 'Olympic Coverage', 'Athletics Experts', 'Olympic History', 'Sports Photography', 'Olympic News', 'Athlete Stories', 'Olympic Sports', 'International Sports']
                : ['Olympische Athleten', 'Sportkommentatoren', 'Olympische Berichterstattung', 'Leichtathletik-Experten', 'Olympische Geschichte', 'Sportfotografie', 'Olympische Nachrichten', 'Athleten-Geschichten', 'Olympische Sportarten', 'Internationaler Sport'],
            esports: language === 'en'
                ? ['Esports Players', 'Gaming Teams', 'Esports Organizations', 'Gaming Commentators', 'Esports News', 'Tournament Coverage', 'Gaming Strategies', 'Esports Culture', 'Gaming Equipment', 'Esports Events']
                : ['E-Sport-Spieler', 'Gaming-Teams', 'E-Sport-Organisationen', 'Gaming-Kommentatoren', 'E-Sport-Nachrichten', 'Turnier-Berichterstattung', 'Gaming-Strategien', 'E-Sport-Kultur', 'Gaming-Ausrüstung', 'E-Sport-Events'],
            
            // Creative topics - focused on content creators and accounts to follow
            art: language === 'en'
                ? ['Visual Artists', 'Art Galleries', 'Art Critics', 'Art History', 'Contemporary Art', 'Art Techniques', 'Art Exhibitions', 'Art Collectors', 'Art Education', 'Art Movements']
                : ['Bildende Künstler', 'Kunstgalerien', 'Kunstkritiker', 'Kunstgeschichte', 'Zeitgenössische Kunst', 'Kunsttechniken', 'Kunstausstellungen', 'Kunstsammler', 'Kunstpädagogik', 'Kunstbewegungen'],
            design: language === 'en'
                ? ['Graphic Designers', 'UI/UX Designers', 'Design Agencies', 'Design Inspiration', 'Design Tools', 'Design Trends', 'Brand Design', 'Web Design', 'Print Design', 'Design Education']
                : ['Grafikdesigner', 'UI/UX-Designer', 'Design-Agenturen', 'Design-Inspiration', 'Design-Tools', 'Design-Trends', 'Markendesign', 'Webdesign', 'Printdesign', 'Design-Ausbildung'],
            photography: language === 'en'
                ? ['Photographers', 'Photojournalists', 'Photography Equipment', 'Photo Techniques', 'Photo Editing', 'Photography Workshops', 'Photo Contests', 'Photography Styles', 'Photo Stories', 'Photography Business']
                : ['Fotografen', 'Fotojournalisten', 'Fotografie-Ausrüstung', 'Foto-Techniken', 'Foto-Bearbeitung', 'Fotografie-Workshops', 'Foto-Wettbewerbe', 'Fotografie-Stile', 'Foto-Geschichten', 'Fotografie-Geschäft'],
            writing: language === 'en'
                ? ['Authors', 'Writers', 'Publishers', 'Literary Agents', 'Writing Workshops', 'Book Reviews', 'Writing Tips', 'Publishing Industry', 'Creative Writing', 'Writing Communities']
                : ['Autoren', 'Schriftsteller', 'Verleger', 'Literaturagenten', 'Schreibworkshops', 'Buchrezensionen', 'Schreibtipps', 'Verlagsbranche', 'Kreatives Schreiben', 'Schreibgemeinschaften'],
            crafts: language === 'en'
                ? ['Crafters', 'DIY Experts', 'Craft Supplies', 'Craft Tutorials', 'Handmade Items', 'Craft Communities', 'Craft Shows', 'Craft Techniques', 'Upcycling', 'Craft Business']
                : ['Bastler', 'DIY-Experten', 'Bastelbedarf', 'Bastel-Tutorials', 'Handgefertigte Artikel', 'Bastelgemeinschaften', 'Bastel-Shows', 'Basteltechniken', 'Upcycling', 'Bastel-Geschäft'],
            
            // Education topics - focused on content creators and accounts to follow
            academic: language === 'en'
                ? ['Researchers', 'Professors', 'Academic Institutions', 'Research Papers', 'Academic Conferences', 'Scientific Journals', 'Research Funding', 'Academic Careers', 'Peer Review', 'Academic Publishing']
                : ['Forscher', 'Professoren', 'Akademische Einrichtungen', 'Forschungspapiere', 'Akademische Konferenzen', 'Wissenschaftliche Zeitschriften', 'Forschungsfinanzierung', 'Akademische Karrieren', 'Peer Review', 'Akademisches Publizieren'],
            skills: language === 'en'
                ? ['Skill Coaches', 'Learning Platforms', 'Online Courses', 'Skill Development', 'Professional Training', 'Certification Programs', 'Skill Assessments', 'Learning Resources', 'Skill Communities', 'Career Skills']
                : ['Fähigkeiten-Coaches', 'Lernplattformen', 'Online-Kurse', 'Fähigkeitenentwicklung', 'Berufliche Ausbildung', 'Zertifizierungsprogramme', 'Fähigkeitenbewertungen', 'Lernressourcen', 'Fähigkeiten-Gemeinschaften', 'Karrierefähigkeiten'],
            languages: language === 'en'
                ? ['Language Teachers', 'Linguists', 'Language Schools', 'Language Apps', 'Cultural Exchange', 'Language Learning', 'Translation Services', 'Language Communities', 'Grammar Experts', 'Pronunciation Coaches']
                : ['Sprachlehrer', 'Linguisten', 'Sprachschulen', 'Sprach-Apps', 'Kulturaustausch', 'Sprachlernen', 'Übersetzungsdienste', 'Sprachgemeinschaften', 'Grammatik-Experten', 'Aussprache-Coaches'],
            career: language === 'en'
                ? ['Career Coaches', 'HR Professionals', 'Recruiters', 'Job Search Experts', 'Resume Writers', 'Interview Coaches', 'Career Development', 'Professional Networking', 'Industry Experts', 'Career Resources']
                : ['Karriere-Coaches', 'HR-Experten', 'Recruiter', 'Jobsuche-Experten', 'Lebenslauf-Schreiber', 'Interview-Coaches', 'Karriereentwicklung', 'Professionelles Networking', 'Branchenexperten', 'Karriere-Ressourcen'],
            personal: language === 'en'
                ? ['Life Coaches', 'Motivational Speakers', 'Personal Development', 'Mindfulness Experts', 'Goal Setting', 'Habit Formation', 'Self-Improvement', 'Personal Growth', 'Wellness Coaches', 'Life Balance']
                : ['Lebens-Coaches', 'Motivationsredner', 'Persönliche Entwicklung', 'Achtsamkeits-Experten', 'Zielsetzung', 'Gewohnheitsbildung', 'Selbstverbesserung', 'Persönliches Wachstum', 'Wellness-Coaches', 'Lebensbalance'],
            
            // Business topics - focused on content creators and accounts to follow
            entrepreneurship: language === 'en'
                ? ['Entrepreneurs', 'Business Coaches', 'Startup Mentors', 'Business Consultants', 'Small Business Owners', 'Business Strategies', 'Business Planning', 'Business Funding', 'Business Networks', 'Business Success Stories']
                : ['Unternehmer', 'Business-Coaches', 'Startup-Mentoren', 'Business-Berater', 'Kleinunternehmer', 'Geschäftsstrategien', 'Geschäftsplanung', 'Geschäftsfinanzierung', 'Geschäftsnetzwerke', 'Geschäftserfolgsgeschichten'],
            marketing: language === 'en'
                ? ['Marketing Experts', 'Digital Marketers', 'Brand Strategists', 'Social Media Managers', 'Content Creators', 'Marketing Agencies', 'SEO Specialists', 'Email Marketers', 'Marketing Consultants', 'Growth Hackers']
                : ['Marketing-Experten', 'Digital-Marketer', 'Markenstrategen', 'Social-Media-Manager', 'Content-Creator', 'Marketing-Agenturen', 'SEO-Spezialisten', 'E-Mail-Marketer', 'Marketing-Berater', 'Growth-Hacker'],
            finance: language === 'en'
                ? ['Financial Advisors', 'Investment Analysts', 'Personal Finance Bloggers', 'Stock Market Experts', 'Cryptocurrency Analysts', 'Financial Planners', 'Wealth Managers', 'Tax Advisors', 'Retirement Specialists', 'Financial Educators']
                : ['Finanzberater', 'Investmentanalysten', 'Persönliche-Finanz-Blogger', 'Börsenexperten', 'Kryptowährungs-Analysten', 'Finanzplaner', 'Vermögensverwalter', 'Steuerberater', 'Rentenspezialisten', 'Finanzpädagogen'],
            leadership: language === 'en'
                ? ['Leadership Coaches', 'Executive Coaches', 'Management Consultants', 'Business Leaders', 'Leadership Authors', 'Team Building Experts', 'Organizational Development', 'Change Management', 'Strategic Planning', 'Corporate Culture']
                : ['Leadership-Coaches', 'Executive-Coaches', 'Management-Berater', 'Geschäftsführer', 'Leadership-Autoren', 'Team-Building-Experten', 'Organisationsentwicklung', 'Change-Management', 'Strategische Planung', 'Unternehmenskultur'],
            startups: language === 'en'
                ? ['Startup Founders', 'Entrepreneurs', 'Venture Capitalists', 'Startup Mentors', 'Innovation Experts', 'Product Managers', 'Business Model Experts', 'Pitch Coaches', 'Startup Communities', 'Incubator Programs']
                : ['Startup-Gründer', 'Unternehmer', 'Venture-Capitalisten', 'Startup-Mentoren', 'Innovationsexperten', 'Produktmanager', 'Geschäftsmodell-Experten', 'Pitch-Coaches', 'Startup-Gemeinschaften', 'Inkubator-Programme'],
            
            // Food topics - focused on content creators and accounts to follow
            cooking: language === 'en'
                ? ['Chefs', 'Food Bloggers', 'Recipe Creators', 'Cooking Instructors', 'Food Photographers', 'Culinary Schools', 'Kitchen Equipment', 'Cooking Techniques', 'Food Science', 'Meal Planning']
                : ['Köche', 'Food-Blogger', 'Rezept-Ersteller', 'Kochlehrer', 'Food-Fotografen', 'Kochschulen', 'Küchenausstattung', 'Kochtechniken', 'Lebensmittelwissenschaft', 'Mahlzeitenplanung'],
            restaurants: language === 'en'
                ? ['Restaurant Critics', 'Food Reviewers', 'Restaurant Owners', 'Chef Profiles', 'Food Tours', 'Restaurant News', 'Dining Experiences', 'Food Culture', 'Restaurant Technology', 'Sustainable Dining']
                : ['Restaurantkritiker', 'Food-Rezensenten', 'Restaurantbesitzer', 'Koch-Profile', 'Food-Touren', 'Restaurant-Nachrichten', 'Dining-Erlebnisse', 'Esskultur', 'Restaurant-Technologie', 'Nachhaltiges Essen'],
            nutrition: language === 'en'
                ? ['Nutritionists', 'Dietitians', 'Health Coaches', 'Nutrition Scientists', 'Wellness Experts', 'Food Educators', 'Nutrition Research', 'Healthy Eating', 'Diet Plans', 'Nutrition Apps']
                : ['Ernährungsberater', 'Diätassistenten', 'Gesundheits-Coaches', 'Ernährungswissenschaftler', 'Wellness-Experten', 'Lebensmittel-Pädagogen', 'Ernährungsforschung', 'Gesunde Ernährung', 'Diätpläne', 'Ernährungs-Apps'],
            baking: language === 'en'
                ? ['Bakers', 'Pastry Chefs', 'Baking Bloggers', 'Cake Decorators', 'Baking Instructors', 'Baking Supplies', 'Baking Techniques', 'Dessert Recipes', 'Bread Making', 'Baking Science']
                : ['Bäcker', 'Konditoren', 'Back-Blogger', 'Kuchen-Dekorateure', 'Backlehrer', 'Backzubehör', 'Backtechniken', 'Dessert-Rezepte', 'Brotbacken', 'Backwissenschaft'],
            international: language === 'en'
                ? ['International Chefs', 'Cultural Food Experts', 'Global Cuisine', 'Food Travelers', 'Ethnic Food Bloggers', 'International Recipes', 'Food History', 'Cultural Exchange', 'Global Ingredients', 'World Food Tours']
                : ['Internationale Köche', 'Kulturelle Food-Experten', 'Globale Küche', 'Food-Reisende', 'Ethnische Food-Blogger', 'Internationale Rezepte', 'Essensgeschichte', 'Kultureller Austausch', 'Globale Zutaten', 'Welt-Food-Touren'],
            
            // Travel topics - focused on content creators and accounts to follow
            destinations: language === 'en'
                ? ['Travel Bloggers', 'Travel Photographers', 'Tourism Boards', 'Travel Guides', 'Destination Experts', 'Travel Vloggers', 'Travel Writers', 'Local Guides', 'Travel Agencies', 'Travel Planning']
                : ['Reiseblogger', 'Reisefotografen', 'Tourismusverbände', 'Reiseführer', 'Reiseziel-Experten', 'Reise-Vlogger', 'Reiseschriftsteller', 'Lokale Führer', 'Reisebüros', 'Reiseplanung'],
            adventure: language === 'en'
                ? ['Adventure Travelers', 'Outdoor Enthusiasts', 'Hiking Guides', 'Rock Climbing', 'Water Sports', 'Adventure Companies', 'Extreme Sports', 'Wilderness Experts', 'Adventure Gear', 'Adventure Stories']
                : ['Abenteuer-Reisende', 'Outdoor-Enthusiasten', 'Wanderführer', 'Klettern', 'Wassersport', 'Abenteuer-Unternehmen', 'Extremsport', 'Wildnis-Experten', 'Abenteuer-Ausrüstung', 'Abenteuer-Geschichten'],
            culture: language === 'en'
                ? ['Cultural Experts', 'History Guides', 'Museum Curators', 'Archaeologists', 'Cultural Tours', 'Local Traditions', 'Cultural Festivals', 'Historical Sites', 'Cultural Exchange', 'Heritage Preservation']
                : ['Kultur-Experten', 'Geschichtsführer', 'Museums-Kuratoren', 'Archäologen', 'Kulturtouren', 'Lokale Traditionen', 'Kulturfestivals', 'Historische Stätten', 'Kulturaustausch', 'Kulturerbe-Erhaltung'],
            budget: language === 'en'
                ? ['Budget Travelers', 'Travel Deals', 'Backpacking', 'Hostel Reviews', 'Budget Airlines', 'Money-Saving Tips', 'Affordable Destinations', 'Travel Hacks', 'Budget Planning', 'Cheap Travel']
                : ['Budget-Reisende', 'Reiseangebote', 'Backpacking', 'Hostel-Bewertungen', 'Billigfluggesellschaften', 'Geldspar-Tipps', 'Erschwingliche Reiseziele', 'Reise-Hacks', 'Budget-Planung', 'Günstiges Reisen'],
            luxury: language === 'en'
                ? ['Luxury Travel', 'High-End Hotels', 'Premium Airlines', 'Luxury Tours', 'Exclusive Destinations', 'VIP Services', 'Luxury Travel Agents', 'Premium Experiences', 'Luxury Brands', 'Elite Travel']
                : ['Luxus-Reisen', 'High-End-Hotels', 'Premium-Fluggesellschaften', 'Luxus-Touren', 'Exklusive Reiseziele', 'VIP-Services', 'Luxus-Reiseagenten', 'Premium-Erlebnisse', 'Luxus-Marken', 'Elite-Reisen']
        };
        return detailedMap[topic] || [];
    };

    // Main render function
    const renderScreen = () => {
        console.log(`🖥️ Rendering screen: ${screen}`);
        console.log(`📋 Current state:`, {
            screen: screen,
            user: user,
            selectedInterests: selectedInterests.length,
            timestamp: new Date().toISOString()
        });
        
        switch (screen) {
            case 'login':
                return (
                    <LoginPage
                        onGoogleLogin={handleGoogleLogin}
                        onFacebookLogin={handleFacebookLogin}
                        onEmailLogin={handleEmailLogin}
                        onOtherLogin={handleOtherLogin}
                        onZDFLogin={handleZDFLogin}
                        language={language}
                    />
                );
            
            case 'interests':
                return (
                    <div className="interests-container">
                        <div className="interests-layout three-column">
                            {/* Left Side - Mastodon Setup Overview */}
                            <div className="mastodon-overview-card">
                                <div className="mastodon-overview-header">
                                    <div className="mastodon-icon">🐘</div>
                                    <h3 className="mastodon-overview-title">
                                        {language === 'en' ? 'Mastodon Setup' : 'Mastodon-Einrichtung'}
                                    </h3>
                                </div>
                                
                                <div className="mastodon-overview-content">
                                    <div className="setup-status">
                                        <div className="status-indicator pending">
                                            <span className="status-dot"></span>
                                            <span className="status-text">
                                                {language === 'en' ? 'Setup Pending' : 'Einrichtung ausstehend'}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div className="setup-details">
                                        <div className="setup-detail">
                                            <span className="detail-label">
                                                {language === 'en' ? 'Username:' : 'Benutzername:'}
                                            </span>
                                            <span className="detail-value">
                                                @{user?.email?.split('@')[0] || 'user'}
                                            </span>
                                        </div>
                                        <div className="setup-detail">
                                            <span className="detail-label">
                                                {language === 'en' ? 'Instance:' : 'Instanz:'}
                                            </span>
                                            <span className="detail-value">mastodon.social</span>
                                        </div>
                                        <div className="setup-detail">
                                            <span className="detail-label">
                                                {language === 'en' ? 'Method:' : 'Methode:'}
                                            </span>
                                            <span className="detail-value">OAuth</span>
                                        </div>
                                    </div>
                                    
                                    <div className="setup-info">
                                        <p className="info-text">
                                            {language === 'en' 
                                                ? 'Your Mastodon account will be automatically set up after you complete your interests. This ensures a seamless onboarding experience.'
                                                : 'Dein Mastodon-Konto wird automatisch eingerichtet, nachdem du deine Interessen vervollständigt hast. Dies gewährleistet eine nahtlose Onboarding-Erfahrung.'
                                            }
                                        </p>
                                    </div>
                                    
                                    <div className="setup-progress">
                                        <div className="progress-bar">
                                            <div className="progress-fill" style={{width: '25%'}}></div>
                                        </div>
                                        <span className="progress-text">
                                            {language === 'en' ? 'Step 1 of 4' : 'Schritt 1 von 4'}
                                        </span>
                                    </div>
                                    
                                    {/* Selected Interests Summary */}
                                    {selectedInterests.length > 0 && (
                                        <div className="setup-summary">
                                            <h4 className="summary-title">
                                                {language === 'en' ? 'Selected Interests' : 'Ausgewählte Interessen'}
                                            </h4>
                                            <div className="selected-interests-list">
                                                {selectedInterests.map((interestId) => {
                                                    const interest = interests.find(i => i.id === interestId);
                                                    return (
                                                        <div key={interestId} className="selected-interest-item">
                                                            <span className="interest-emoji">{interest?.emoji}</span>
                                                            <span className="interest-name">{interest?.name}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                    
                                    {/* No Interests Selected Message */}
                                    {selectedInterests.length === 0 && (
                                        <div className="setup-summary empty">
                                            <h4 className="summary-title">
                                                {language === 'en' ? 'No Interests Selected' : 'Keine Interessen ausgewählt'}
                                            </h4>
                                            <p className="empty-message">
                                                {language === 'en' 
                                                    ? 'Select your interests from the right to see them here.'
                                                    : 'Wähle deine Interessen von rechts aus, um sie hier zu sehen.'
                                                }
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Middle - Interests Selection */}
                            <div className="interests-card">
                                <div className="interests-header">
                                    <h2 className="interests-title">{currentContent.interests.title}</h2>
                                </div>
                                <p className="interests-subtitle">{currentContent.interests.subtitle}</p>
                                <div className="interests-grid">
                                    {interests.map((interest) => (
                                        <button
                                            key={interest.id}
                                            onClick={() => toggleInterest(interest.id)}
                                            className={`interest-button ${selectedInterests.includes(interest.id) ? 'selected' : ''}`}
                                            style={{
                                                '--interest-color': interest.color,
                                                '--interest-color-light': `${interest.color}20`
                                            }}
                                        >
                                            <span className="interest-emoji">{interest.emoji}</span>
                                            <span className="interest-name">{interest.name}</span>
                                        </button>
                                    ))}
                                </div>
                                <button
                                    className="continue-button"
                                    onClick={handleContinueToDetails}
                                    disabled={selectedInterests.length === 0}
                                >
                                    {currentContent.interests.continue} {selectedInterests.length} {selectedInterests.length === 1 ? currentContent.interests.continueSingular : currentContent.interests.continuePlural}
                                </button>
                            </div>
                            
                            {/* Right Side - Example Accounts */}
                            <div className="example-accounts-card">
                                <div className="accounts-header">
                                    <h3 className="accounts-title">
                                        {language === 'en' ? 'Example Accounts' : 'Beispiel-Konten'}
                                        {loadingPosts && <span className="loading-badge">Loading...</span>}
                                    </h3>
                                    <p className="accounts-subtitle">
                                        {language === 'en' ? 'See what you could be following' : 'Sieh, was du folgen könntest'}
                                    </p>
                                    <p className="accounts-debug">
                                        {Object.keys(accountPosts).length} accounts loaded
                                    </p>
                                </div>
                                {selectedInterests.length > 0 ? (
                                    <div className="accounts-list">
                                        {selectedInterests.map((interestId) => {
                                            const interest = interests.find(i => i.id === interestId);
                                            const accounts = exampleAccounts[interestId] || [];
                                            return accounts.length > 0 ? (
                                                <div key={interestId} className="interest-accounts-group">
                                                    <div className="interest-accounts-header">
                                                        <span className="interest-emoji-small">{interest?.emoji}</span>
                                                        <h4 className="interest-accounts-title">{interest?.name}</h4>
                                                    </div>
                                                    <div className="accounts-items">
                                                        {accounts.map((account, idx) => {
                                                            const accountKey = `${account.username}@${account.instance}`;
                                                            const fetchedData = accountPosts[accountKey];
                                                            const accountUrl = fetchedData?.account?.url || `https://${account.instance}/@${account.username}`;
                                                            const displayHandle = `@${account.username}@${account.instance}`;
                                                            
                                                            return (
                                                                <div key={idx} className="account-preview-card">
                                                                    <a 
                                                                        href={accountUrl} 
                                                                        target="_blank" 
                                                                        rel="noopener noreferrer"
                                                                        className="account-link"
                                                                    >
                                                                        <div className="account-header">
                                                                            <span className="account-icon">@</span>
                                                                            <span className="account-handle">{displayHandle}</span>
                                                                        </div>
                                                                        
                                                                        {fetchedData?.latestPost ? (
                                                                            <>
                                                                                {/* Display media attachments if available */}
                                                                                {fetchedData.latestPost.mediaAttachments && fetchedData.latestPost.mediaAttachments.length > 0 && (
                                                                                    <div className="post-image-container">
                                                                                        <img 
                                                                                            src={fetchedData.latestPost.mediaAttachments[0].preview_url || fetchedData.latestPost.mediaAttachments[0].url} 
                                                                                            alt="Post media" 
                                                                                            className="post-image"
                                                                                            loading="lazy"
                                                                                        />
                                                                                    </div>
                                                                                )}
                                                                                
                                                                                <div className="account-post-preview">
                                                                                    <p className="post-text">{fetchedData.latestPost.content}</p>
                                                                                    <span className="post-timestamp">
                                                                                        {mastodonFeedService.formatRelativeTime(fetchedData.latestPost.createdAt, language)}
                                                                                    </span>
                                                                                </div>
                                                                            </>
                                                                        ) : (
                                                                            <div className="account-post-preview">
                                                                                <p className="post-text loading-text">
                                                                                    {loadingPosts ? (language === 'en' ? 'Loading post...' : 'Lade Beitrag...') : (language === 'en' ? 'No recent posts' : 'Keine aktuellen Beiträge')}
                                                                                </p>
                                                                            </div>
                                                                        )}
                                                                    </a>
                                                                    
                                                                    {/* Like/Dislike Buttons */}
                                                                    <div className="account-feedback-buttons">
                                                                        <button 
                                                                            className={`feedback-btn like-btn ${accountFeedback[accountKey] === 'like' ? 'active' : ''}`}
                                                                            onClick={(e) => {
                                                                                e.preventDefault();
                                                                                handleAccountFeedback(accountKey, 'like');
                                                                            }}
                                                                            title={language === 'en' ? 'Like this account' : 'Konto gefällt mir'}
                                                                        >
                                                                            👍
                                                                        </button>
                                                                        <button 
                                                                            className={`feedback-btn dislike-btn ${accountFeedback[accountKey] === 'dislike' ? 'active' : ''}`}
                                                                            onClick={(e) => {
                                                                                e.preventDefault();
                                                                                handleAccountFeedback(accountKey, 'dislike');
                                                                            }}
                                                                            title={language === 'en' ? 'Dislike this account' : 'Konto gefällt mir nicht'}
                                                                        >
                                                                            👎
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            ) : null;
                                        })}
                                    </div>
                                ) : (
                                    <div className="accounts-empty">
                                        <p className="empty-message">
                                            {language === 'en' 
                                                ? 'Select interests to see recommended accounts'
                                                : 'Wähle Interessen aus, um empfohlene Konten zu sehen'
                                            }
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            
            case 'details':
                return (
                    <div className="details-container">
                        <div className="details-layout three-column">
                            {/* Left Side - Mastodon Setup Overview */}
                            <div className="mastodon-overview-card">
                                <div className="mastodon-overview-header">
                                    <div className="mastodon-icon">🐘</div>
                                    <h3 className="mastodon-overview-title">
                                        {language === 'en' ? 'Mastodon Setup' : 'Mastodon-Einrichtung'}
                                    </h3>
                                </div>
                                
                                <div className="mastodon-overview-content">
                                    <div className="setup-status">
                                        <div className="status-indicator in-progress">
                                            <span className="status-dot"></span>
                                            <span className="status-text">
                                                {language === 'en' ? 'Setup In Progress' : 'Einrichtung läuft'}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div className="setup-details">
                                        <div className="setup-detail">
                                            <span className="detail-label">
                                                {language === 'en' ? 'Username:' : 'Benutzername:'}
                                            </span>
                                            <span className="detail-value">
                                                @{user?.email?.split('@')[0] || 'user'}
                                            </span>
                                        </div>
                                        <div className="setup-detail">
                                            <span className="detail-label">
                                                {language === 'en' ? 'Instance:' : 'Instanz:'}
                                            </span>
                                            <span className="detail-value">mastodon.social</span>
                                        </div>
                                        <div className="setup-detail">
                                            <span className="detail-label">
                                                {language === 'en' ? 'Method:' : 'Methode:'}
                                            </span>
                                            <span className="detail-value">OAuth</span>
                                        </div>
                                    </div>
                                    
                                    <div className="setup-info">
                                        <p className="info-text">
                                            {language === 'en' 
                                                ? 'Great! You\'ve selected your interests. Now let\'s get specific about what content you want to see. Your Mastodon account will be configured based on these preferences.'
                                                : 'Großartig! Du hast deine Interessen ausgewählt. Lass uns nun spezifisch werden, welche Inhalte du sehen möchtest. Dein Mastodon-Konto wird basierend auf diesen Präferenzen konfiguriert.'
                                            }
                                        </p>
                                    </div>
                                    
                                    <div className="setup-progress">
                                        <div className="progress-bar">
                                            <div className="progress-fill" style={{width: '50%'}}></div>
                                        </div>
                                        <span className="progress-text">
                                            {language === 'en' ? 'Step 2 of 4' : 'Schritt 2 von 4'}
                                        </span>
                                    </div>
                                    
                                    {/* Comprehensive Selection Summary */}
                                    <div className="setup-summary comprehensive">
                                        <h4 className="summary-title">
                                            {language === 'en' ? 'Your Selections' : 'Deine Auswahl'}
                                        </h4>
                                        
                                        {/* Selected Interests */}
                                        <div className="summary-section">
                                            <h5 className="section-title">
                                                {language === 'en' ? 'Interests' : 'Interessen'}
                                            </h5>
                                            <div className="selected-interests-list">
                                                {selectedInterests.map((interestId) => {
                                                    const interest = interests.find(i => i.id === interestId);
                                                    return (
                                                        <div key={interestId} className="selected-interest-item">
                                                            <span className="interest-emoji">{interest?.emoji}</span>
                                                            <span className="interest-name">{interest?.name}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        
                                        {/* Selected Topics */}
                                        {Object.keys(interestDetails).length > 0 && (
                                            <div className="summary-section">
                                                <h5 className="section-title">
                                                    {language === 'en' ? 'Topics' : 'Themen'}
                                                </h5>
                                                <div className="selected-topics-list">
                                                    {Object.entries(interestDetails).map(([interestId, details]) => {
                                                        const interest = interests.find(i => i.id === interestId);
                                                        const topics = details.topics || [];
                                                        if (topics.length === 0) return null;
                                                        
                                                        return (
                                                            <div key={interestId} className="topic-group">
                                                                <div className="topic-group-header">
                                                                    <span className="topic-interest-emoji">{interest?.emoji}</span>
                                                                    <span className="topic-interest-name">{interest?.name}</span>
                                                                </div>
                                                                <div className="topic-items">
                                                                    {topics.map(topic => {
                                                                        const topicOption = getTopicOptions(interestId).find(opt => opt.value === topic);
                                                                        return (
                                                                            <div key={topic} className="topic-item">
                                                                                <span className="topic-name">{topicOption?.label}</span>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                        
                                        {/* Selected Detailed Options */}
                                        {Object.keys(interestDetails).some(interestId => 
                                            interestDetails[interestId]?.detailedOptions && 
                                            Object.values(interestDetails[interestId].detailedOptions || {}).some(options => 
                                                options.some(selected => selected)
                                            )
                                        ) && (
                                            <div className="summary-section">
                                                <h5 className="section-title">
                                                    {language === 'en' ? 'Detailed Options' : 'Detaillierte Optionen'}
                                                </h5>
                                                <div className="selected-detailed-list">
                                                    {Object.entries(interestDetails).map(([interestId, details]) => {
                                                        const interest = interests.find(i => i.id === interestId);
                                                        const detailedOptions = details.detailedOptions || {};
                                                        const hasSelectedOptions = Object.values(detailedOptions).some(options => 
                                                            options.some(selected => selected)
                                                        );
                                                        
                                                        if (!hasSelectedOptions) return null;
                                                        
                                                        return (
                                                            <div key={interestId} className="detailed-group">
                                                                <div className="detailed-group-header">
                                                                    <span className="detailed-interest-emoji">{interest?.emoji}</span>
                                                                    <span className="detailed-interest-name">{interest?.name}</span>
                                                                </div>
                                                                <div className="detailed-items">
                                                                    {Object.entries(detailedOptions).map(([topic, options]) => {
                                                                        const selectedOptions = options
                                                                            .map((selected, index) => ({ selected, index }))
                                                                            .filter(({ selected }) => selected);
                                                                        
                                                                        if (selectedOptions.length === 0) return null;
                                                                        
                                                                        const topicOption = getTopicOptions(interestId).find(opt => opt.value === topic);
                                                                        const detailedOptions = getDetailedOptions(topic);
                                                                        
                                                                        return (
                                                                            <div key={topic} className="detailed-topic-group">
                                                                                <div className="detailed-topic-name">{topicOption?.label}</div>
                                                                                <div className="detailed-option-items">
                                                                                    {selectedOptions.map(({ index }) => (
                                                                                        <div key={index} className="detailed-option-item">
                                                                                            <span className="detailed-option-text">{detailedOptions[index]}</span>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                        
                                        {/* No Selections Message */}
                                        {Object.keys(interestDetails).length === 0 && (
                                            <div className="summary-section empty">
                                                <p className="empty-message">
                                                    {language === 'en' 
                                                        ? 'No detailed preferences selected yet. Use the form on the right to customize your content preferences.'
                                                        : 'Noch keine detaillierten Präferenzen ausgewählt. Verwende das Formular rechts, um deine Inhaltspräferenzen anzupassen.'
                                                    }
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            
                            {/* Right Side - Details Form */}
                            <div className="details-card">
                                <div className="details-header">
                                    <h2 className="details-title">{currentContent.details.title}</h2>
                                </div>
                                <p className="details-subtitle">{currentContent.details.subtitle}</p>
                                <div className="details-form">
                                    {selectedInterests.map((interestId) => {
                                        const interest = interests.find(i => i.id === interestId);
                                        const details = interestDetails[interestId] || {};
                                        return (
                                            <div key={interestId} className="interest-detail-section">
                                                <div className="interest-detail-header">
                                                    <span className="interest-detail-emoji">{interest.emoji}</span>
                                                    <h3 className="interest-detail-name">{interest.name}</h3>
                                                </div>
                                                <div className="detail-fields">
                                                    <div className="detail-field">
                                                        <label className="detail-label">{currentContent.details.topicLabel} {interest.name.toLowerCase()} {currentContent.details.topicLabelEnd}</label>
                                                        <MultiSelect
                                                            options={getTopicOptions(interest.id)}
                                                            value={details.topics || []}
                                                            onChange={(selected) => handleInterestDetailChange(interestId, 'topics', selected)}
                                                            placeholder={currentContent.details.hint}
                                                            language={language}
                                                        />
                                                    </div>
                                                    
                                                    {details.topics && details.topics.length > 0 && (
                                                        <div className="detailed-options">
                                                            <h4 className="detailed-options-title">{currentContent.details.detailedTitle}</h4>
                                                            
                                                            {details.topics.map(topic => {
                                                                const detailedOptions = getDetailedOptions(topic);
                                                                return (
                                                                    <div key={topic} className="detailed-topic-section">
                                                                        <h5 className="detailed-topic-name">{getTopicOptions(interest.id).find(opt => opt.value === topic)?.label}</h5>
                                                                        <div className="detailed-options-grid">
                                                                            {detailedOptions.map((option, index) => (
                                                                                <label key={index} className="detailed-option-checkbox">
                                                                                    <input
                                                                                        type="checkbox"
                                                                                        checked={details.detailedOptions?.[topic]?.[index] || false}
                                                                                        onChange={(e) => {
                                                                                            const currentDetailed = details.detailedOptions || {};
                                                                                            const currentTopic = currentDetailed[topic] || [];
                                                                                            currentTopic[index] = e.target.checked;
                                                                                            currentDetailed[topic] = currentTopic;
                                                                                            handleInterestDetailChange(interestId, 'detailedOptions', currentDetailed);
                                                                                        }}
                                                                                    />
                                                                                    <span className="detailed-option-text">{option}</span>
                                                                                </label>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="details-actions">
                                    <button
                                        className="back-button"
                                        onClick={() => setScreen('interests')}
                                    >
                                        {currentContent.details.back}
                                    </button>
                                    <button
                                        className="finish-button"
                                        onClick={() => window.open('https://mstdn.social', '_blank')}
                                    >
                                        {currentContent.details.finish}
                                    </button>
                                </div>
                            </div>
                            
                            {/* Right Side - Example Accounts for Topics */}
                            <div className="example-accounts-card">
                                <div className="accounts-header">
                                    <h3 className="accounts-title">
                                        {language === 'en' ? 'Recommended Accounts' : 'Empfohlene Konten'}
                                    </h3>
                                    <p className="accounts-subtitle">
                                        {language === 'en' ? 'Based on your topic selections' : 'Basierend auf deinen Themenwahlen'}
                                    </p>
                                </div>
                                {Object.keys(interestDetails).some(id => interestDetails[id]?.topics?.length > 0) ? (
                                    <div className="accounts-list">
                                        {Object.entries(interestDetails).flatMap(([interestId, details]) => {
                                            const interest = interests.find(i => i.id === interestId);
                                            const selectedTopics = details.topics || [];
                                            
                                            return selectedTopics.map(topic => {
                                                const accounts = topicAccounts[topic] || [];
                                                if (accounts.length === 0) return null;
                                                
                                                // Get topic label
                                                const topicOptions = getTopicOptions(interestId);
                                                const topicLabel = topicOptions.find(t => t.value === topic)?.label || topic;
                                                
                                                return (
                                                    <div key={`${interestId}-${topic}`} className="interest-accounts-group">
                                                        <div className="interest-accounts-header">
                                                            <span className="interest-emoji-small">{interest?.emoji}</span>
                                                            <h4 className="interest-accounts-title">{topicLabel}</h4>
                                                        </div>
                                                        <div className="accounts-items">
                                                            {accounts.map((account, idx) => {
                                                                const accountKey = `${account.username}@${account.instance}`;
                                                                const fetchedData = accountPosts[accountKey];
                                                                const accountUrl = fetchedData?.account?.url || `https://${account.instance}/@${account.username}`;
                                                                const displayHandle = `@${account.username}@${account.instance}`;
                                                                
                                                                return (
                                                                    <div key={idx} className="account-preview-card">
                                                                        <a 
                                                                            href={accountUrl} 
                                                                            target="_blank" 
                                                                            rel="noopener noreferrer"
                                                                            className="account-link"
                                                                        >
                                                                            <div className="account-header">
                                                                                <span className="account-icon">@</span>
                                                                                <span className="account-handle">{displayHandle}</span>
                                                                            </div>
                                                                            
                                                                            {fetchedData?.latestPost ? (
                                                                                <>
                                                                                    {fetchedData.latestPost.mediaAttachments && fetchedData.latestPost.mediaAttachments.length > 0 && (
                                                                                        <div className="post-image-container">
                                                                                            <img 
                                                                                                src={fetchedData.latestPost.mediaAttachments[0].preview_url || fetchedData.latestPost.mediaAttachments[0].url} 
                                                                                                alt="Post media" 
                                                                                                className="post-image"
                                                                                                loading="lazy"
                                                                                            />
                                                                                        </div>
                                                                                    )}
                                                                                    
                                                                                    <div className="account-post-preview">
                                                                                        <p className="post-text">{fetchedData.latestPost.content}</p>
                                                                                        <span className="post-timestamp">
                                                                                            {mastodonFeedService.formatRelativeTime(fetchedData.latestPost.createdAt, language)}
                                                                                        </span>
                                                                                    </div>
                                                                                </>
                                                                            ) : (
                                                                                <div className="account-post-preview">
                                                                                    <p className="post-text loading-text">
                                                                                        {loadingPosts ? (language === 'en' ? 'Loading post...' : 'Lade Beitrag...') : (language === 'en' ? 'No recent posts' : 'Keine aktuellen Beiträge')}
                                                                                    </p>
                                                                                </div>
                                                                            )}
                                                                        </a>
                                                                        
                                                                        {/* Like/Dislike Buttons */}
                                                                        <div className="account-feedback-buttons">
                                                                            <button 
                                                                                className={`feedback-btn like-btn ${accountFeedback[accountKey] === 'like' ? 'active' : ''}`}
                                                                                onClick={(e) => {
                                                                                    e.preventDefault();
                                                                                    handleAccountFeedback(accountKey, 'like');
                                                                                }}
                                                                                title={language === 'en' ? 'Like this account' : 'Konto gefällt mir'}
                                                                            >
                                                                                👍
                                                                            </button>
                                                                            <button 
                                                                                className={`feedback-btn dislike-btn ${accountFeedback[accountKey] === 'dislike' ? 'active' : ''}`}
                                                                                onClick={(e) => {
                                                                                    e.preventDefault();
                                                                                    handleAccountFeedback(accountKey, 'dislike');
                                                                                }}
                                                                                title={language === 'en' ? 'Dislike this account' : 'Konto gefällt mir nicht'}
                                                                            >
                                                                                👎
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                );
                                            });
                                        }).filter(Boolean)}
                                    </div>
                                ) : (
                                    <div className="accounts-empty">
                                        <p className="empty-message">
                                            {language === 'en' 
                                                ? 'Select topics to see recommended accounts'
                                                : 'Wähle Themen aus, um empfohlene Konten zu sehen'
                                            }
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            
            case 'mastodon-creation':
                return (
                    <MastodonAccountCreation
                        userData={user}
                        interests={selectedInterests.map(id => interests.find(i => i.id === id)?.name).filter(Boolean)}
                        onComplete={() => setScreen('details')}
                        language={language}
                    />
                );
            
            case 'mastodon-oauth':
                return (
                    <MastodonOAuthCreation
                        userData={user}
                        interests={selectedInterests.map(id => interests.find(i => i.id === id)?.name).filter(Boolean)}
                        onComplete={handleFinishOnboarding}
                        language={language}
                    />
                );
            
            case 'mastodon-setup-choice':
                return (
                    <MastodonSetupChoice
                        userData={user}
                        onComplete={(choice) => {
                            console.log(`🎯 MastodonSetupChoice onComplete called with choice: ${choice}`);
                            if (choice === 'oauth') setScreen('mastodon-oauth');
                            else if (choice === 'direct') setScreen('mastodon-creation');
                            else setScreen('interests');
                        }}
                        language={language}
                    />
                );
            
            default:
                return (
                    <LoginPage
                        onGoogleLogin={handleGoogleLogin}
                        onFacebookLogin={handleFacebookLogin}
                        onEmailLogin={handleEmailLogin}
                        onOtherLogin={handleOtherLogin}
                        onZDFLogin={handleZDFLogin}
                        language={language}
                    />
                );
        }
    };

    return (
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <div className="app">
                {/* Global Language Toggle */}
                <div className="language-toggle-container">
                    <div className="top-controls">
                        <button 
                            className="language-toggle-btn"
                            onClick={toggleLanguage}
                        >
                            {language === 'en' ? '🇩🇪 DE' : '🇬🇧 EN'}
                        </button>
                        {user && (
                            <button
                                className="global-logout-btn"
                                onClick={handleLogout}
                            >
                                {language === 'en' ? 'Logout' : 'Abmelden'}
                            </button>
                        )}
                    </div>
                </div>
                
                {screen === 'login' && (
                    <LoginPage
                        onGoogleLogin={handleGoogleLogin}
                        onFacebookLogin={handleFacebookLogin}
                        onEmailLogin={handleEmailLogin}
                        onOtherLogin={handleOtherLogin}
                        onZDFLogin={handleZDFLogin}
                        language={language}
                    />
                )}
                {screen !== 'login' && renderScreen()}
                
                {/* Minimalist Footer */}
                <footer className="app-footer">
                    <div className="footer-content">
                        <div className="footer-section">
                            <p className="footer-text">
                                {language === 'en' ? '© 2025 Mastodon Onboarding. Part of the Re-Invent Social Innitiative.' : '© 2025 Mastodon Onboarding. Personalisierte Social-Media-Kuration. Teil der Re-Invent Social Innitiative.'}
                            </p>
                        </div>
                        <div className="footer-section">
                            <div className="footer-links">
                                <a href="#" className="footer-link">
                                    {language === 'en' ? 'Privacy' : 'Datenschutz'}
                                </a>
                                <span className="footer-separator">•</span>
                                <a href="#" className="footer-link">
                                    {language === 'en' ? 'Terms' : 'AGB'}
                                </a>
                                <span className="footer-separator">•</span>
                                <a href="#" className="footer-link">
                                    {language === 'en' ? 'Help' : 'Hilfe'}
                                </a>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </GoogleOAuthProvider>
    );
}

export default App;