import {
    cloneDatabase,
    validateDatabase
} from "../database/model.js";

export const IDLE_TIMEOUT = 5 * 60 * 1000;

export const BACKGROUND_TIMEOUT = 60 * 1000;

let session = null;
let generation = 0;

let lastActivity = 0;
let hiddenSince = null;

let timer = null;
let initialized = false;

export function isUnlocked() {

    return session !== null;
}

export function getSessionGeneration() {

    return generation;
}

export function startSession({
    database,
    key,
    salt,
    iterations,
    token
}) {

    validateDatabase(database);

    generation += 1;

    session = {
        database: cloneDatabase(database),
        key,
        salt: new Uint8Array(salt),
        iterations,
        token
    };

    lastActivity = Date.now();

    hiddenSince = document.hidden
        ? Date.now()
        : null;

    document.dispatchEvent(
        new CustomEvent("ytp:session-unlocked")
    );
}

export function getSessionContext() {

    if (!session) {
        throw new Error("Die Anwendung ist gesperrt.");
    }

    return {
        database: cloneDatabase(session.database),
        key: session.key,
        salt: new Uint8Array(session.salt),
        iterations: session.iterations,
        token: session.token,
        generation
    };
}

export function getDatabaseSnapshot() {

    return getSessionContext().database;
}

export function updateSessionDatabase(
    database,
    token,
    expectedGeneration
) {

    if (!session || generation !== expectedGeneration) {
        return false;
    }

    validateDatabase(database);

    session.database = cloneDatabase(database);
    session.token = token;

    return true;
}

export function lockSession(reason = "manual") {

    if (!session) {
        return;
    }

    session.salt.fill(0);

    session = null;

    generation += 1;

    lastActivity = 0;
    hiddenSince = null;

    document.dispatchEvent(
        new CustomEvent("ytp:session-locked", {
            detail: { reason }
        })
    );
}

function checkTimeout() {

    if (!session) {
        return;
    }

    const now = Date.now();

    if (
        hiddenSince !== null &&
        now - hiddenSince >= BACKGROUND_TIMEOUT
    ) {

        lockSession("background-timeout");
        return;
    }

    if (now - lastActivity >= IDLE_TIMEOUT) {

        lockSession("idle-timeout");
    }
}

function recordActivity() {

    if (!session || document.hidden) {
        return;
    }

    checkTimeout();

    if (session) {
        lastActivity = Date.now();
    }
}

export function initializeSessionMonitoring() {

    if (initialized) {
        return;
    }

    initialized = true;

    for (const eventName of [
        "pointerdown",
        "keydown",
        "touchstart",
        "scroll"
    ]) {

        document.addEventListener(
            eventName,
            recordActivity,
            {
                passive: true,
                capture: true
            }
        );
    }

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!session) {
                return;
            }

            if (document.hidden) {

                hiddenSince = Date.now();

            } else {

                checkTimeout();

                hiddenSince = null;
            }
        }
    );

    window.addEventListener(
        "pagehide",
        () => lockSession("page-hidden")
    );

    window.addEventListener(
        "pageshow",
        checkTimeout
    );

    timer = setInterval(
        checkTimeout,
        1000
    );
}