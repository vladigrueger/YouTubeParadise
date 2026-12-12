import { randomId } from "../security/crypto.js";

export const SCHEMA_VERSION = 1;

const ID_PATTERN = /^[a-f0-9]{32}$/;

function assert(condition, message) {

    if (!condition) {
        throw new Error(message);
    }
}

function validId(value) {

    return typeof value === "string" &&
        ID_PATTERN.test(value);
}

function validTimestamp(value) {

    return typeof value === "string" &&
        !Number.isNaN(Date.parse(value));
}

export function isCalendarDate(value) {

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

export function cloneDatabase(database) {

    return JSON.parse(
        JSON.stringify(database)
    );
}

export function createDatabase(theme = "dark") {

    const timestamp = new Date().toISOString();

    const revisionId = randomId();

    const database = {
        databaseId: randomId(),
        schemaVersion: SCHEMA_VERSION,

        revision: 1,
        revisionId,
        parentRevisionId: null,
        revisionHistory: [revisionId],

        createdAt: timestamp,
        updatedAt: timestamp,

        members: [],
        payments: [],

        settings: {
            theme: theme === "light" ? "light" : "dark"
        }
    };

    validateDatabase(database);

    return database;
}

export function validateDatabase(database) {

    assert(
        database &&
        typeof database === "object" &&
        !Array.isArray(database),
        "Ungültige Datenbank."
    );

    assert(
        database.schemaVersion === SCHEMA_VERSION,
        "Nicht unterstützte Datenbankversion."
    );

    assert(
        validId(database.databaseId),
        "Ungültige Datenbankidentität."
    );

    assert(
        Number.isSafeInteger(database.revision) &&
        database.revision >= 1,
        "Ungültige Datenrevision."
    );

    assert(
        validId(database.revisionId),
        "Ungültige Revisionsidentität."
    );

    assert(
        Array.isArray(database.revisionHistory) &&
        database.revisionHistory.length === database.revision,
        "Ungültiger Revisionsverlauf."
    );

    assert(
        database.revisionHistory.every(validId),
        "Beschädigter Revisionsverlauf."
    );

    assert(
        new Set(database.revisionHistory).size ===
        database.revisionHistory.length,
        "Doppelte Revisionsidentität."
    );

    assert(
        database.revisionHistory.at(-1) === database.revisionId,
        "Revisionsverlauf stimmt nicht überein."
    );

    const expectedParent = database.revision === 1
        ? null
        : database.revisionHistory.at(-2);

    assert(
        database.parentRevisionId === expectedParent,
        "Ungültiger Revisionsvorgänger."
    );

    assert(
        validTimestamp(database.createdAt) &&
        validTimestamp(database.updatedAt),
        "Ungültige Datenbankzeitpunkte."
    );

    assert(
        Array.isArray(database.members),
        "Ungültige Mitgliederliste."
    );

    assert(
        Array.isArray(database.payments),
        "Ungültige Zahlungsliste."
    );

    assert(
        database.settings &&
        ["light", "dark"].includes(database.settings.theme),
        "Ungültige Darstellungseinstellung."
    );

    const memberIds = new Set();

    for (const member of database.members) {

        assert(
            member &&
            validId(member.id) &&
            !memberIds.has(member.id),
            "Ungültige oder doppelte Mitglieds-ID."
        );

        memberIds.add(member.id);

        assert(
            typeof member.name === "string" &&
            member.name.trim().length > 0 &&
            member.name.length <= 120,
            "Ungültiger Mitgliedsname."
        );

        assert(
            isCalendarDate(member.entryDate),
            "Ungültiges Eintrittsdatum."
        );

        assert(
            isCalendarDate(member.dueDate),
            "Ungültiges Bezahldatum."
        );

        assert(
            member.dueDate >= member.entryDate,
            "Bezahldatum liegt vor dem Eintrittsdatum."
        );

        assert(
            Number.isSafeInteger(member.amountCents) &&
            member.amountCents >= 0 &&
            member.amountCents <= 100000000,
            "Ungültiger Zahlungsbetrag."
        );

        assert(
            typeof member.notes === "string" &&
            member.notes.length <= 10000,
            "Ungültige Zusatzinformationen."
        );

        assert(
            validTimestamp(member.createdAt) &&
            validTimestamp(member.updatedAt),
            "Ungültige Mitgliedszeitpunkte."
        );
    }

    const paymentIds = new Set();
    const paymentPeriods = new Set();

    for (const payment of database.payments) {

        assert(
            payment &&
            validId(payment.id) &&
            !paymentIds.has(payment.id),
            "Ungültige oder doppelte Zahlungs-ID."
        );

        paymentIds.add(payment.id);

        assert(
            validId(payment.memberId) &&
            memberIds.has(payment.memberId),
            "Zahlung besitzt kein gültiges Mitglied."
        );

        assert(
            Number.isSafeInteger(payment.amountCents) &&
            payment.amountCents >= 0 &&
            payment.amountCents <= 100000000,
            "Ungültiger historischer Zahlungsbetrag."
        );

        assert(
            isCalendarDate(payment.paidDate) &&
            isCalendarDate(payment.dueDate),
            "Ungültiges Zahlungsdatum."
        );

        assert(
            validTimestamp(payment.createdAt),
            "Ungültiger Zahlungszeitpunkt."
        );

        const period =
            `${payment.memberId}:${payment.dueDate}`;

        assert(
            !paymentPeriods.has(period),
            "Doppelte Zahlung für denselben Zeitraum."
        );

        paymentPeriods.add(period);
    }

    return true;
}

export function advanceRevision(database) {

    validateDatabase(database);

    const previousRevision = database.revisionId;

    const revisionId = randomId();

    database.revision += 1;
    database.parentRevisionId = previousRevision;
    database.revisionId = revisionId;
    database.revisionHistory.push(revisionId);
    database.updatedAt = new Date().toISOString();

    validateDatabase(database);

    return database;
}

export function compareDatabaseRevisions(local, incoming) {

    validateDatabase(local);
    validateDatabase(incoming);

    if (local.databaseId !== incoming.databaseId) {
        return "different-database";
    }

    if (local.revisionId === incoming.revisionId) {

        return JSON.stringify(local) === JSON.stringify(incoming)
            ? "identical"
            : "conflict";
    }

    const localHistory = local.revisionHistory;
    const incomingHistory = incoming.revisionHistory;

    const commonLength = Math.min(
        localHistory.length,
        incomingHistory.length
    );

    for (let index = 0; index < commonLength; index++) {

        if (localHistory[index] !== incomingHistory[index]) {
            return "conflict";
        }
    }

    if (incoming.revision > local.revision) {
        return "incoming-newer";
    }

    if (incoming.revision < local.revision) {
        return "incoming-older";
    }

    return "conflict";
}