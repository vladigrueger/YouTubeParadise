import {
    hasVault,
    initializeVault,
    unlockVault
} from "../database/repository.js";

import {
    validatePassword,
    assertCryptoAvailable
} from "./crypto.js";

import {
    isUnlocked
} from "./session.js";

import {
    requestPersistentStorage
} from "../database/storage.js";

import {
    getTheme
} from "../ui/theme.js";

let mode = "login";
let busy = false;

let vaultExists = null;
let failures = 0;

function element(id) {

    return document.getElementById(id);
}

function message(text, type = "info") {

    const target = element("login-message");

    target.textContent = text;
    target.dataset.type = type;
}

function clearPasswords() {

    element("login-password").value = "";
    element("password-confirmation").value = "";

    element("login-password").type = "password";

    element("toggle-password").textContent = "Anzeigen";

    element("toggle-password").setAttribute(
        "aria-label",
        "Passwort anzeigen"
    );
}

function setBusy(value) {

    busy = value;

    element("login-form").setAttribute(
        "aria-busy",
        String(value)
    );

    element("login-password").disabled = value;

    element("password-confirmation").disabled =
        value || mode !== "setup";

    element("login-submit").disabled =
        value || vaultExists === null;

    element("setup-button").disabled = value;

    element("cancel-setup-button").disabled = value;

    element("receive-login-button").disabled = value;

    element("toggle-password").disabled = value;
}

function setMode(nextMode) {

    mode = nextMode;

    const setup = mode === "setup";

    clearPasswords();

    element("auth-title").textContent = setup
        ? "Passwort festlegen"
        : "Anmelden";

    element("auth-description").textContent = setup
        ? "Richte deine verschlüsselte lokale Datenbank ein."
        : vaultExists
            ? "Melde dich mit deinem Passwort an."
            : "Richte die App ein oder übernimm deine vorhandenen Daten.";

    element("login-submit").textContent = setup
        ? "Einrichtung abschließen"
        : "Anmelden";

    element("login-password").autocomplete = setup
        ? "new-password"
        : "current-password";

    element("password-confirmation-group").hidden = !setup;

    element("password-confirmation").required = setup;

    element("password-confirmation").disabled = !setup;

    element("setup-button").hidden =
        vaultExists !== false || setup;

    element("cancel-setup-button").hidden = !setup;

    element("login-form").hidden =
        !setup && vaultExists === false;

    message("");
}

export async function refreshAuthenticationState() {

    setBusy(true);

    try {

        assertCryptoAvailable();

        vaultExists = await hasVault();

        setMode("login");

    } catch (error) {

        vaultExists = null;

        message(
            error.message ||
            "Die lokale Datenbank konnte nicht geöffnet werden.",
            "error"
        );

        element("setup-button").hidden = true;

    } finally {

        setBusy(false);
    }
}

async function submitAuthentication(event) {

    event.preventDefault();

    if (busy || isUnlocked() || vaultExists === null) {
        return;
    }

    let password = element("login-password").value;

    let confirmation =
        element("password-confirmation").value;

    setBusy(true);

    message(
        mode === "setup"
            ? "Die verschlüsselte Datenbank wird eingerichtet …"
            : "Die Datenbank wird entschlüsselt …"
    );

    try {

        if (mode === "setup") {

            validatePassword(password);

            if (password !== confirmation) {

                throw new Error(
                    "Die eingegebenen Passwörter stimmen nicht überein."
                );
            }

            confirmation = "";

            await initializeVault(
                password,
                getTheme()
            );

            vaultExists = true;

            void requestPersistentStorage();

        } else {

            if (!vaultExists) {
                throw new Error("Bitte richte zuerst die Anwendung ein.");
            }

            await unlockVault(password);
        }

        failures = 0;

        clearPasswords();

        message("");

    } catch (error) {

        if (mode === "login") {

            failures += 1;

            const delay = Math.min(
                5000,
                failures * 500
            );

            await new Promise(
                resolve => setTimeout(resolve, delay)
            );
        }

        message(
            error.message ||
            "Die Anmeldung ist fehlgeschlagen.",
            "error"
        );

        clearPasswords();

    } finally {

        password = "";
        confirmation = "";

        setBusy(false);

        if (!isUnlocked()) {
            element("login-password").focus();
        }
    }
}

export function initializeAuthentication() {

    element("login-form").addEventListener(
        "submit",
        submitAuthentication
    );

    element("setup-button").addEventListener(
        "click",
        () => {

            if (!busy && vaultExists === false) {

                setMode("setup");

                element("login-password").focus();
            }
        }
    );

    element("cancel-setup-button").addEventListener(
        "click",
        () => {

            if (!busy) {
                setMode("login");
            }
        }
    );

    return refreshAuthenticationState();
}