import { useState, useEffect } from "react";
import "./InstallButton.css";

const InstallButton = () => {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        // Detect if app is already installed (PWA)
        const checkInstalled = () => {
            const standalone =
                window.matchMedia("(display-mode: standalone)").matches ||
                window.navigator.standalone === true;
            setIsInstalled(standalone);
            if (!standalone) setIsVisible(true);
        };

        checkInstalled();

        // Listen for beforeinstallprompt event (fires only once)
        const handler = (e) => {
            e.preventDefault(); // prevent default Chrome banner
            setDeferredPrompt(e);
            setIsVisible(true);
        };

        window.addEventListener("beforeinstallprompt", handler);

        // Listen for appinstalled event
        const onAppInstalled = () => {
            setIsInstalled(true);
            setIsVisible(false);
        };
        window.addEventListener("appinstalled", onAppInstalled);

        return () => {
            window.removeEventListener("beforeinstallprompt", handler);
            window.removeEventListener("appinstalled", onAppInstalled);
        };
    }, []);

    const handleInstallClick = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt(); // Show native install prompt
            const choiceResult = await deferredPrompt.userChoice;
            console.log("User choice:", choiceResult.outcome);
            setDeferredPrompt(null);
            setIsVisible(false);
        } else {
            // Fallback for browsers that don't support beforeinstallprompt
            alert(
                "To install this app, open the browser menu and select 'Add to Home Screen'"
            );
        }
    };

    if (!isVisible || isInstalled) return null;

    return (
        <button
            className="btn btn-danger install-btn"
            onClick={handleInstallClick}
        >
            <i className="bi bi-cloud-download-fill me-2"></i> Install App
        </button>
    );
};

export default InstallButton;
