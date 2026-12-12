import {
    APP_VERSION,
    APP_NAME,
    UPDATE_URL,
    compareVersions
} from "./version.js";

const LAST_CHECK_KEY = "ytp.last-update-check";

let checking = false;

let availableVersion = null;

function element(id) {
    return document.getElementById(id);
}

function showMessage(message, type = "info") {

    const target = element("update-message");

    target.textContent = message;
    target.dataset.type = type;
}

function formatDate(value) {

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Noch nie";
    }

    return new Intl.DateTimeFormat("de-DE", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(date);
}

function saveLastCheck() {

    const timestamp = new Date().toISOString();

    try {
        localStorage.setItem(LAST_CHECK_KEY, timestamp);
    } catch {
        // Die Update-Suche funktioniert auch ohne Speicherung.
    }

    element("last-update-check").textContent =
        formatDate(timestamp);
}

function resetUpdateState() {

    availableVersion = null;

    element("available-version").textContent = "Nicht verfügbar";

    element("install-update-button").hidden = true;
}

export async function checkForUpdates() {

    if (checking) {
        return;
    }

    checking = true;

    const button = element("check-update-button");

    button.disabled = true;
    button.textContent = "Suche läuft …";

    resetUpdateState();

    element("update-server-status").textContent = "Wird geprüft";

    showMessage("GitHub Pages wird nach einer neuen Version durchsucht.");

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 12000);

    try {

        if (location.protocol !== "https:" &&
            location.hostname !== "localhost" &&
            location.hostname !== "127.0.0.1") {

            throw new Error(
                "Die Update-Suche benötigt eine HTTPS-Installation."
            );
        }

        const url = new URL(UPDATE_URL);

        url.searchParams.set(
            "ytp-update-check",
            Date.now().toString()
        );

        const response = await fetch(url, {
            method: "GET",
            cache: "no-store",
            credentials: "omit",
            redirect: "error",
            signal: controller.signal,
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {

            throw new Error(
                `Update-Server nicht erreichbar (HTTP ${response.status}).`
            );
        }

        const contentType = response.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
            throw new Error("Der Update-Server lieferte keine Versionsdatei.");
        }

        const release = await response.json();

        if (
            !release ||
            release.name !== APP_NAME ||
            typeof release.version !== "string"
        ) {
            throw new Error("Die Versionsdatei ist ungültig.");
        }

        const comparison = compareVersions(
            release.version,
            APP_VERSION
        );

        element("update-server-status").textContent = "Erreichbar";

        element("available-version").textContent = release.version;

        if (comparison > 0) {

            availableVersion = release.version;

            const registration =
                "serviceWorker" in navigator
                    ? await navigator.serviceWorker.getRegistration()
                    : null;

            if (registration) {

                element("install-update-button").hidden = false;

                showMessage(
                    `Version ${release.version} ist verfügbar.`,
                    "success"
                );

            } else {

                showMessage(
                    `Version ${release.version} ist verfügbar. ` +
                    "Die integrierte Installation benötigt einen aktiven Service Worker."
                );
            }

        } else if (comparison === 0) {

            showMessage(
                "Du verwendest bereits die aktuelle Version.",
                "success"
            );

        } else {

            showMessage(
                "Die installierte Version ist neuer als die veröffentlichte Version. " +
                "Es wird kein Downgrade durchgeführt."
            );
        }

    } catch (error) {

        resetUpdateState();

        element("update-server-status").textContent =
            "Nicht erreichbar";

        const reason = error.name === "AbortError"
            ? "Zeitüberschreitung bei der Verbindung."
            : error.message;

        showMessage(
            "Die Update-Suche war nicht erfolgreich. " +
            "GitHub Pages könnte deaktiviert sein oder es besteht " +
            "keine Internetverbindung. " +
            reason,
            "error"
        );

    } finally {

        clearTimeout(timeout);

        saveLastCheck();

        checking = false;

        button.disabled = false;
        button.textContent = "Nach Updates suchen";
    }
}

export function initializeUpdates() {

    element("installed-version").textContent = APP_VERSION;

    try {

        const lastCheck = localStorage.getItem(LAST_CHECK_KEY);

        if (lastCheck) {

            element("last-update-check").textContent =
                formatDate(lastCheck);
        }

    } catch {
        // Die Update-Suche bleibt verfügbar.
    }

    element("check-update-button")
        .addEventListener("click", checkForUpdates);

    element("install-update-button")
        .addEventListener("click", () => {

            if (!availableVersion) {
                return;
            }

            document.dispatchEvent(
                new CustomEvent("ytp:install-update-requested", {
                    detail: {
                        version: availableVersion
                    }
                })
            );

            showMessage(
                "Die Update-Installation wird durch die " +
                "Service-Worker-Verwaltung übernommen."
            );
        });
}