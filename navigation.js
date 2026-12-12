
// =====================================
// SHARED HOME NAVIGATION
// =====================================

(function () {
    // Avoid adding the button twice
    if (document.getElementById("sharedHomeButton")) return;

    // Find the project homepage
    const script = document.currentScript;
    const homeURL = new URL("index.html", script.src).href;

    // Create button
    const homeButton = document.createElement("a");
    homeButton.id = "sharedHomeButton";
    homeButton.href = homeURL;
    homeButton.innerHTML = "⌂ <span>Home</span>";

    // Button design
    const style = document.createElement("style");
    style.textContent = `
        #sharedHomeButton {
            position: fixed;
            top: 22px;
            right: 22px;
            z-index: 99999;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 11px 18px;
            border-radius: 30px;
            background: #850611;
            color: #F5F5EB;
            text-decoration: none;
            font-family: Arial, sans-serif;
            font-size: 15px;
            font-weight: bold;
            box-shadow: 0 4px 14px rgba(0,0,0,0.16);
            border: 2px solid #E6C598;
            transition: 0.25s ease;
        }

        #sharedHomeButton:hover {
            background: #61140E;
            transform: translateY(-3px);
        }

        #sharedHomeButton span {
            display: inline;
        }

        @media (max-width: 600px) {
            #sharedHomeButton {
                top: 12px;
                right: 12px;
                padding: 10px 13px;
            }
        }
    `;

    document.head.appendChild(style);
    document.body.appendChild(homeButton);
})();
