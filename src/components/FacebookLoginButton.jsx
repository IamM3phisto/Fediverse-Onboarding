import React, { useEffect } from "react";
import { FacebookLoginButton } from "react-social-login-buttons";

const FacebookLoginCustomButton = ({ onLogin }) => {
    useEffect(() => {
        // Initialize FB SDK
        window.fbAsyncInit = function () {
            window.FB.init({
                appId: import.meta.env.VITE_FACEBOOK_APP_ID, // Secure! See .env setup below
                cookie: true,
                xfbml: true,
                version: "v19.0",
            });
        };
    }, []);

    const handleFBLogin = () => {
        window.FB.login(
            function (response) {
                if (response.authResponse) {
                    window.FB.api(
                        "/me",
                        { fields: "name,email,picture" },
                        function (userInfo) {
                            onLogin({ ...userInfo, ...response.authResponse });
                        }
                    );
                }
            },
            { scope: "email,public_profile" }
        );
    };

    return (
        <FacebookLoginButton onClick={handleFBLogin} className="facebook-login-btn">
            Login with Facebook
        </FacebookLoginButton>
    );
};

export default FacebookLoginCustomButton;