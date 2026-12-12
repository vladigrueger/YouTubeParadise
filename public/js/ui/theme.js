const THEME_KEY = "ytp.theme";

const ALLOWED_THEMES = new Set([
    "light",
    "dark"
]);

export function getTheme() {

    try {

        const savedTheme = localStorage.getItem(THEME_KEY);

        if (ALLOWED_THEMES.has(savedTheme)) {
            return savedTheme;
        }

    } catch {
        // Die Darstellung bleibt auch ohne Local Storage nutzbar.
    }

    return "dark";
}

export function setTheme(theme) {

    if (!ALLOWED_THEMES.has(theme)) {
        return;
    }

    document.documentElement.dataset.theme = theme;

    const metaTheme = document.querySelector(
        'meta[name="theme-color"]'
    );

    if (metaTheme) {

        metaTheme.content = theme === "dark"
            ? "#101116"
            : "#f1f3f8";
    }

    document.querySelectorAll("[data-theme-choice]")
        .forEach(button => {

            button.setAttribute(
                "aria-pressed",
                String(button.dataset.themeChoice === theme)
            );
        });

    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch {
        // Die aktuelle Sitzung behält die Darstellung bei.
    }

    document.dispatchEvent(
        new CustomEvent("ytp:theme-changed", {
            detail: { theme }
        })
    );
}

export function initializeTheme() {

    setTheme(getTheme());

    document.querySelectorAll("[data-theme-choice]")
        .forEach(button => {

            button.addEventListener("click", () => {
                setTheme(button.dataset.themeChoice);
            });
        });
}