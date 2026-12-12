import {
    validateEnvelope,
    randomId
} from "../security/crypto.js";

const DATABASE_NAME = "YouTubeParadise";

const DATABASE_VERSION = 1;

const STORE_NAME = "vault";

const RECORD_KEY = "primary";

let connectionPromise = null;

function openDatabase() {

    if (!globalThis.indexedDB) {

        return Promise.reject(
            new Error("IndexedDB ist auf diesem Gerät nicht verfügbar.")
        );
    }

    if (connectionPromise) {
        return connectionPromise;
    }

    connectionPromise = new Promise((resolve, reject) => {

        const request = indexedDB.open(
            DATABASE_NAME,
            DATABASE_VERSION
        );

        let settled = false;

        const fail = error => {

            if (settled) {
                return;
            }

            settled = true;
            connectionPromise = null;
            reject(error);
        };

        request.onupgradeneeded = () => {

            const database = request.result;

            if (!database.objectStoreNames.contains(STORE_NAME)) {
                database.createObjectStore(STORE_NAME);
            }
        };

        request.onerror = () => {

            fail(
                request.error ||
                new Error("Die lokale Datenbank konnte nicht geöffnet werden.")
            );
        };

        request.onblocked = () => {

            fail(
                new Error(
                    "Die Datenbank wird von einer anderen App-Instanz blockiert."
                )
            );
        };

        request.onsuccess = () => {

            const database = request.result;

            if (settled) {
                database.close();
                return;
            }

            settled = true;

            database.onversionchange = () => {

                database.close();
                connectionPromise = null;
            };

            database.onclose = () => {
                connectionPromise = null;
            };

            resolve(database);
        };
    });

    return connectionPromise;
}

export async function readVault() {

    const database = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            STORE_NAME,
            "readonly"
        );

        const request = transaction
            .objectStore(STORE_NAME)
            .get(RECORD_KEY);

        let result = null;

        request.onsuccess = () => {
            result = request.result ?? null;
        };

        transaction.oncomplete = () => {
            resolve(result);
        };

        transaction.onerror = () => {

            reject(
                transaction.error ||
                new Error("Die Datenbank konnte nicht gelesen werden.")
            );
        };

        transaction.onabort = () => {

            reject(
                transaction.error ||
                new Error("Der Datenbankzugriff wurde abgebrochen.")
            );
        };
    });
}

export async function hasVault() {

    return (await readVault()) !== null;
}

export async function writeVault(envelope, expectedToken) {

    validateEnvelope(envelope);

    if (
        expectedToken !== null &&
        typeof expectedToken !== "string"
    ) {
        throw new Error("Ungültiger Speicherzustand.");
    }

    const database = await openDatabase();

    const newRecord = {
        token: randomId(),
        envelope
    };

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            STORE_NAME,
            "readwrite"
        );

        const store = transaction.objectStore(STORE_NAME);

        const request = store.get(RECORD_KEY);

        let conflict = false;

        request.onsuccess = () => {

            const existing = request.result ?? null;

            const actualToken = existing?.token ?? null;

            if (actualToken !== expectedToken) {

                conflict = true;
                transaction.abort();
                return;
            }

            store.put(newRecord, RECORD_KEY);
        };

        transaction.oncomplete = () => {

            resolve(newRecord.token);
        };

        transaction.onerror = () => {

            reject(
                transaction.error ||
                new Error("Die Datenbank konnte nicht gespeichert werden.")
            );
        };

        transaction.onabort = () => {

            reject(
                conflict
                    ? new Error(
                        "Der Datenbestand wurde zwischenzeitlich verändert. " +
                        "Bitte melde dich erneut an."
                    )
                    : transaction.error ||
                      new Error("Die Speicherung wurde abgebrochen.")
            );
        };
    });
}

export async function getStorageStatus() {

    const status = {
        persistent: null,
        usage: null,
        quota: null
    };

    try {

        if (navigator.storage?.persisted) {
            status.persistent = await navigator.storage.persisted();
        }

        if (navigator.storage?.estimate) {

            const estimate = await navigator.storage.estimate();

            status.usage = estimate.usage ?? null;
            status.quota = estimate.quota ?? null;
        }

    } catch {
        // Fehlende Speicherinformationen verhindern die Nutzung nicht.
    }

    return status;
}

export async function requestPersistentStorage() {

    try {

        if (navigator.storage?.persist) {
            return await navigator.storage.persist();
        }

    } catch {
        // Die Plattform kann eine dauerhafte Speicherung ablehnen.
    }

    return false;
}