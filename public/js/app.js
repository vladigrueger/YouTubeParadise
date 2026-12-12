import {
    initializeMembers
} from "./members/member-ui.js";

import { APP_VERSION } from "./core/version.js";

import {
    initializeTheme,
    setTheme,
    getTheme
} from "./ui/theme.js";

import {
    initializeUpdates
} from "./core/updates.js";

import {
    initializeAuthentication,
    refreshAuthenticationState
} from "./security/auth.js";

import {
    initializeSessionMonitoring,
    isUnlocked,
    lockSession,
    getDatabaseSnapshot
} from "./security/session.js";

import {
    updateDatabaseTheme
} from "./database/repository.js";

function element(id) {

    return document.getElementById(id);
}

let applyingDatabaseTheme = false;

export function showToast(message) {

    const toast = document.createElement("div");

    toast.className = "toast";
    toast.textContent = message;

    element("toast-container").append(toast);

    setTimeout(() => {
        toast.remove();
    }, 4500);
}

export function showLoginMessage(message, type = "info") {

    const target = element("login-message");

    target.textContent = message;
    target.dataset.type = type;
}

function clearPrivateInterface() {

    for (const id of [
        "member-avatar",
        "member-name",
        "member-payment-status",
        "member-entry-date",
        "member-amount",
        "member-due-date",
        "member-last-payment",
        "member-notes",
        "payment-history",
        "member-form-fields",
        "transfer-content",
        "confirmation-text",
        "toast-container"
    ]) {

        element(id).replaceChildren();
    }

    element("member-select").replaceChildren(
        new Option("Bitte auswählen", "")
    );

    element("member-details").hidden = true;

    element("member-empty").hidden = false;

    element("current-revenue").textContent = "0,00 €";
    element("previous-revenue").textContent = "0,00 €";

    element("overdue-count").textContent = "0";

    element("overdue-list").replaceChildren();

    document.querySelectorAll("dialog[open]")
        .forEach(dialog => dialog.close());

    document.querySelectorAll('input[type="password"]')
        .forEach(input => {
            input.value = "";
        });
}

export function showLogin() {

    element("app-screen").hidden = true;

    clearPrivateInterface();

    element("login-screen").hidden = false;

    element("login-form").reset();

    element("login-password").type = "password";

    element("toggle-password").textContent = "Anzeigen";

    showLoginMessage("");
}

function renderEmptyDatabase() {

    const empty = document.createElement("div");

    empty.className = "empty-state";

    const icon = document.createElement("div");

    icon.className = "empty-icon success";
    icon.textContent = "✓";

    const title = document.createElement("strong");

    title.textContent = "Alles auf dem aktuellen Stand";

    const description = document.createElement("p");

    description.textContent =
        "Keine überfälligen Zahlungen vorhanden.";

    empty.append(icon, title, description);

    element("overdue-list").replaceChildren(empty);
}

export function showDashboard() {

    if (!isUnlocked()) {
        return;
    }

    const database = getDatabaseSnapshot();

    applyingDatabaseTheme = true;

    try {

        setTheme(database.settings.theme);

    } finally {

        applyingDatabaseTheme = false;
    }

    element("login-screen").hidden = true;
    element("app-screen").hidden = false;

    element("login-form").reset();

    refreshCalendarYears();

    if (database.members.length === 0) {
        renderEmptyDatabase();
    }

    document.dispatchEvent(
        new CustomEvent("ytp:dashboard-ready")
    );
}

export function refreshCalendarYears() {

    const year = new Date().getFullYear();

    element("current-year").textContent = year;
    element("previous-year").textContent = year - 1;
}

export function openDialog(id) {

    const dialog = element(id);

    if (dialog && !dialog.open) {
        dialog.showModal();
    }
}

export function closeDialog(id) {

    const dialog = element(id);

    if (dialog && dialog.open) {
        dialog.close();
    }
}

function initializeDialogs() {

    document.querySelectorAll("[data-close-dialog]")
        .forEach(button => {

            button.addEventListener("click", () => {

                closeDialog(
                    button.dataset.closeDialog
                );
            });
        });

    element("settings-button")
        .addEventListener("click", () => {

            if (isUnlocked()) {
                openDialog("settings-dialog");
            }
        });

    element("confirmation-cancel")
        .addEventListener("click", () => {

            closeDialog("confirmation-dialog");
        });
}

function initializePasswordVisibility() {

    const password = element("login-password");

    const button = element("toggle-password");

    button.addEventListener("click", () => {

        const visible = password.type === "password";

        password.type = visible
            ? "text"
            : "password";

        button.textContent = visible
            ? "Verbergen"
            : "Anzeigen";

        button.setAttribute(
            "aria-label",
            visible
                ? "Passwort verbergen"
                : "Passwort anzeigen"
        );
    });
}

function initializePendingFeatures() {

    element("receive-login-button").addEventListener(
        "click",
        () => {

            showLoginMessage(
                "Die verschlüsselte Geräteübertragung folgt in Phase 08."
            );
        }
    );

    const pending = {

        "member-paid-button":
            "Die Zahlungsverwaltung folgt in Phase 05.",

        "send-data-button":
            "Die Geräteübertragung folgt in Phase 08.",

        "receive-data-button":
            "Die Geräteübertragung folgt in Phase 08."
    };

    for (const [id, message] of Object.entries(pending)) {

        element(id).addEventListener("click", () => {

            if (isUnlocked()) {
                showToast(message);
            }
        });
    }
}

function initializeSecurityEvents() {

    document.addEventListener(
        "ytp:session-unlocked",
        showDashboard
    );

    document.addEventListener(
        "ytp:session-locked",
        async event => {

            showLogin();

            await refreshAuthenticationState();

            if (
                event.detail.reason === "idle-timeout" ||
                event.detail.reason === "background-timeout"
            ) {

                showLoginMessage(
                    "Die App wurde aus Sicherheitsgründen gesperrt."
                );
            }
        }
    );

    element("logout-button").addEventListener(
        "click",
        () => {

            lockSession("manual");
        }
    );

    document.addEventListener(
        "ytp:theme-changed",
        async event => {

            if (
                applyingDatabaseTheme ||
                !isUnlocked()
            ) {
                return;
            }

            const requestedTheme = event.detail.theme;

            try {

                await updateDatabaseTheme(
                    requestedTheme
                );

            } catch (error) {

                if (isUnlocked()) {

                    applyingDatabaseTheme = true;

                    try {

                        setTheme(
                            getDatabaseSnapshot().settings.theme
                        );

                    } finally {

                        applyingDatabaseTheme = false;
                    }

                    showToast(
                        "Darstellung konnte nicht gespeichert werden: " +
                        error.message
                    );
                }
            }
        }
    );
}

async function initialize() {

    initializeTheme();

    initializeDialogs();

    initializePasswordVisibility();

    initializeUpdates();

    initializePendingFeatures();

    initializeMembers({
        notify: showToast
    });

    initializeSecurityEvents();

    initializeSessionMonitoring();

    refreshCalendarYears();

    document.querySelectorAll("[data-app-version]")
        .forEach(target => {

            target.textContent = `Version ${APP_VERSION}`;
        });

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {
                refreshCalendarYears();
            }
        }
    );

    showLogin();

    await initializeAuthentication();
}

initialize().catch(error => {

    showLogin();

    showLoginMessage(
        error.message ||
        "Die Anwendung konnte nicht gestartet werden.",
        "error"
    );
});