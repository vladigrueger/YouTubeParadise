export const CRYPTO_VERSION = 1;

export const KDF_ITERATIONS = 600000;

export const MIN_PASSWORD_LENGTH = 8;

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

export function assertCryptoAvailable() {

    if (
        !globalThis.crypto ||
        !globalThis.crypto.subtle ||
        !globalThis.crypto.getRandomValues
    ) {
        throw new Error(
            "Die sichere Verschlüsselung benötigt HTTPS oder localhost."
        );
    }
}

export function randomBytes(length) {

    assertCryptoAvailable();

    return crypto.getRandomValues(
        new Uint8Array(length)
    );
}

export function randomId() {

    const bytes = randomBytes(16);

    return Array.from(
        bytes,
        byte => byte.toString(16).padStart(2, "0")
    ).join("");
}

export function toBase64(bytes) {

    let binary = "";

    const chunkSize = 8192;

    for (let offset = 0; offset < bytes.length; offset += chunkSize) {

        binary += String.fromCharCode(
            ...bytes.subarray(offset, offset + chunkSize)
        );
    }

    return btoa(binary);
}

export function fromBase64(value) {

    if (typeof value !== "string") {
        throw new Error("Ungültige Base64-Daten.");
    }

    const binary = atob(value);

    return Uint8Array.from(
        binary,
        character => character.charCodeAt(0)
    );
}

export function validatePassword(password) {

    if (typeof password !== "string") {
        throw new Error("Ungültiges Passwort.");
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
        throw new Error(
            `Das Passwort muss mindestens ${MIN_PASSWORD_LENGTH} Zeichen enthalten.`
        );
    }

    if (password.length > 1024) {
        throw new Error("Das Passwort ist zu lang.");
    }
}

export async function deriveKey(password, salt, iterations) {

    assertCryptoAvailable();

    if (
        typeof password !== "string" ||
        password.length === 0 ||
        password.length > 1024
    ) {
        throw new Error("Ungültiges Passwort.");
    }

    if (!(salt instanceof Uint8Array) || salt.length !== 32) {
        throw new Error("Ungültiges Verschlüsselungs-Salt.");
    }

    if (
        !Number.isSafeInteger(iterations) ||
        iterations < KDF_ITERATIONS ||
        iterations > 2000000
    ) {
        throw new Error("Ungültige Schlüsselableitung.");
    }

    const passwordBytes = encoder.encode(password);

    try {

        const material = await crypto.subtle.importKey(
            "raw",
            passwordBytes,
            "PBKDF2",
            false,
            ["deriveKey"]
        );

        return await crypto.subtle.deriveKey(
            {
                name: "PBKDF2",
                salt,
                iterations,
                hash: "SHA-256"
            },
            material,
            {
                name: "AES-GCM",
                length: 256
            },
            false,
            ["encrypt", "decrypt"]
        );

    } finally {

        passwordBytes.fill(0);
    }
}

export function validateEnvelope(envelope) {

    if (!envelope || typeof envelope !== "object") {
        throw new Error("Ungültiger verschlüsselter Datenbestand.");
    }

    if (envelope.cryptoVersion !== CRYPTO_VERSION) {
        throw new Error("Nicht unterstützte Verschlüsselungsversion.");
    }

    if (
        envelope.algorithm !== "AES-GCM" ||
        envelope.kdf !== "PBKDF2-SHA-256"
    ) {
        throw new Error("Nicht unterstützte Verschlüsselung.");
    }

    if (
        !Number.isSafeInteger(envelope.iterations) ||
        envelope.iterations < KDF_ITERATIONS ||
        envelope.iterations > 2000000
    ) {
        throw new Error("Ungültige Schlüsselableitung.");
    }

    if (
        typeof envelope.salt !== "string" ||
        envelope.salt.length > 64 ||
        typeof envelope.iv !== "string" ||
        envelope.iv.length > 32 ||
        typeof envelope.ciphertext !== "string" ||
        envelope.ciphertext.length > 20000000
    ) {
        throw new Error("Ungültige verschlüsselte Daten.");
    }

    if (fromBase64(envelope.salt).length !== 32) {
        throw new Error("Ungültiges Salt.");
    }

    if (fromBase64(envelope.iv).length !== 12) {
        throw new Error("Ungültiger Initialisierungsvektor.");
    }

    if (fromBase64(envelope.ciphertext).length < 16) {
        throw new Error("Unvollständige verschlüsselte Daten.");
    }
}

function authenticatedMetadata(envelope) {

    return encoder.encode(
        JSON.stringify([
            "YouTube Paradise",
            envelope.cryptoVersion,
            envelope.algorithm,
            envelope.kdf,
            envelope.iterations,
            envelope.salt
        ])
    );
}

export async function encryptDatabase(
    database,
    key,
    salt,
    iterations = KDF_ITERATIONS
) {

    assertCryptoAvailable();

    const iv = randomBytes(12);

    const envelope = {
        cryptoVersion: CRYPTO_VERSION,
        algorithm: "AES-GCM",
        kdf: "PBKDF2-SHA-256",
        iterations,
        salt: toBase64(salt),
        iv: toBase64(iv)
    };

    const plaintext = encoder.encode(
        JSON.stringify(database)
    );

    try {

        const encrypted = await crypto.subtle.encrypt(
            {
                name: "AES-GCM",
                iv,
                additionalData: authenticatedMetadata(envelope),
                tagLength: 128
            },
            key,
            plaintext
        );

        envelope.ciphertext = toBase64(
            new Uint8Array(encrypted)
        );

        validateEnvelope(envelope);

        return envelope;

    } finally {

        plaintext.fill(0);
    }
}

export async function decryptDatabase(envelope, key) {

    validateEnvelope(envelope);

    let plaintext;

    try {

        plaintext = new Uint8Array(
            await crypto.subtle.decrypt(
                {
                    name: "AES-GCM",
                    iv: fromBase64(envelope.iv),
                    additionalData: authenticatedMetadata(envelope),
                    tagLength: 128
                },
                key,
                fromBase64(envelope.ciphertext)
            )
        );

    } catch {

        throw new Error(
            "Das Passwort ist falsch oder die Datenbank ist beschädigt."
        );
    }

    try {

        return JSON.parse(
            decoder.decode(plaintext)
        );

    } finally {

        plaintext.fill(0);
    }
}

export async function unlockEnvelope(envelope, password) {

    validateEnvelope(envelope);

    const salt = fromBase64(envelope.salt);

    const key = await deriveKey(
        password,
        salt,
        envelope.iterations
    );

    const database = await decryptDatabase(
        envelope,
        key
    );

    return {
        database,
        key,
        salt,
        iterations: envelope.iterations
    };
}