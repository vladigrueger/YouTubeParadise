import {
    randomBytes,
    deriveKey,
    encryptDatabase,
    unlockEnvelope,
    validatePassword,
    KDF_ITERATIONS
} from "../security/crypto.js";

import {
    readVault,
    writeVault,
    hasVault
} from "./storage.js";

import {
    createDatabase,
    validateDatabase,
    advanceRevision,
    cloneDatabase
} from "./model.js";

import {
    startSession,
    getSessionContext,
    getSessionGeneration,
    updateSessionDatabase,
    isUnlocked
} from "../security/session.js";

let operationQueue = Promise.resolve();

function serialize(operation) {

    const result = operationQueue.then(operation);

    operationQueue = result.catch(() => {});

    return result;
}

export { hasVault };

export function initializeVault(password, theme) {

    return serialize(async () => {

        validatePassword(password);

        if (await hasVault()) {
            throw new Error("Es existiert bereits eine Datenbank.");
        }

        const generation = getSessionGeneration();

        const salt = randomBytes(32);

        const key = await deriveKey(
            password,
            salt,
            KDF_ITERATIONS
        );

        const database = createDatabase(theme);

        const envelope = await encryptDatabase(
            database,
            key,
            salt,
            KDF_ITERATIONS
        );

        const token = await writeVault(
            envelope,
            null
        );

        if (generation !== getSessionGeneration()) {
            return null;
        }

        startSession({
            database,
            key,
            salt,
            iterations: KDF_ITERATIONS,
            token
        });

        return cloneDatabase(database);
    });
}

export function unlockVault(password) {

    return serialize(async () => {

        const generation = getSessionGeneration();

        const record = await readVault();

        if (!record) {
            throw new Error("Es wurde noch keine Datenbank eingerichtet.");
        }

        const unlocked = await unlockEnvelope(
            record.envelope,
            password
        );

        validateDatabase(unlocked.database);

        const currentRecord = await readVault();

        if (currentRecord?.token !== record.token) {

            throw new Error(
                "Die Datenbank wurde während der Anmeldung verändert."
            );
        }

        if (generation !== getSessionGeneration()) {
            return null;
        }

        startSession({
            ...unlocked,
            token: record.token
        });

        return cloneDatabase(unlocked.database);
    });
}

export function mutateDatabase(mutator) {

    if (!isUnlocked()) {

        return Promise.reject(
            new Error("Die Anwendung ist gesperrt.")
        );
    }

    const requestedGeneration = getSessionGeneration();

    return serialize(async () => {

        if (requestedGeneration !== getSessionGeneration()) {
            throw new Error("Die Sitzung wurde zwischenzeitlich beendet.");
        }

        const context = getSessionContext();

        const database = cloneDatabase(
            context.database
        );

        const protectedFields = JSON.stringify([
            database.databaseId,
            database.schemaVersion,
            database.revision,
            database.revisionId,
            database.parentRevisionId,
            database.revisionHistory,
            database.createdAt,
            database.updatedAt
        ]);

        const result = mutator(database);

        if (result && typeof result.then === "function") {

            throw new Error(
                "Datenbankänderungen müssen synchron vorbereitet werden."
            );
        }

        if (protectedFields !== JSON.stringify([
            database.databaseId,
            database.schemaVersion,
            database.revision,
            database.revisionId,
            database.parentRevisionId,
            database.revisionHistory,
            database.createdAt,
            database.updatedAt
        ])) {

            throw new Error(
                "Geschützte Datenbankmetadaten wurden verändert."
            );
        }

        validateDatabase(database);

        if (
            JSON.stringify(database) ===
            JSON.stringify(context.database)
        ) {
            return cloneDatabase(database);
        }

        advanceRevision(database);

        const envelope = await encryptDatabase(
            database,
            context.key,
            context.salt,
            context.iterations
        );

        if (context.generation !== getSessionGeneration()) {

            throw new Error(
                "Die Sitzung wurde vor der Speicherung beendet."
            );
        }

        const token = await writeVault(
            envelope,
            context.token
        );

        const active = updateSessionDatabase(
            database,
            token,
            context.generation
        );

        if (active) {

            document.dispatchEvent(
                new CustomEvent("ytp:database-changed")
            );

            return cloneDatabase(database);
        }

        return null;
    });
}

export function updateDatabaseTheme(theme) {

    if (!["light", "dark"].includes(theme)) {

        return Promise.reject(
            new Error("Ungültige Darstellungseinstellung.")
        );
    }

    return mutateDatabase(database => {

        database.settings.theme = theme;
    });
}

export function getEncryptedTransferRecord() {

    return serialize(async () => {

        const context = getSessionContext();

        const record = await readVault();

        if (
            !record ||
            record.token !== context.token ||
            context.generation !== getSessionGeneration()
        ) {

            throw new Error(
                "Der aktuelle Datenbestand ist nicht mehr verfügbar."
            );
        }

        return JSON.parse(
            JSON.stringify(record.envelope)
        );
    });
}