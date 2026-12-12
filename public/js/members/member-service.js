import {
    randomId
} from "../security/crypto.js";

import {
    isCalendarDate
} from "../database/model.js";

import {
    mutateDatabase
} from "../database/repository.js";

import {
    getDatabaseSnapshot
} from "../security/session.js";

import {
    localToday,
    paymentStatus
} from "./member-format.js";

export function normalizeMember(input) {

    const member = {
        name: String(input.name ?? "").trim(),
        entryDate: String(input.entryDate ?? ""),
        dueDate: String(input.dueDate ?? ""),
        amountCents: input.amountCents,
        notes: String(input.notes ?? "").trim()
    };

    if (
        member.name.length < 1 ||
        member.name.length > 120
    ) {

        throw new Error(
            "Der Name muss zwischen 1 und 120 Zeichen enthalten."
        );
    }

    if (!isCalendarDate(member.entryDate)) {
        throw new Error("Bitte gib ein gültiges Eintrittsdatum ein.");
    }

    if (!isCalendarDate(member.dueDate)) {
        throw new Error("Bitte gib ein gültiges Bezahldatum ein.");
    }

    if (member.dueDate < member.entryDate) {

        throw new Error(
            "Das Bezahldatum darf nicht vor dem Eintrittsdatum liegen."
        );
    }

    if (
        !Number.isSafeInteger(member.amountCents) ||
        member.amountCents < 0 ||
        member.amountCents > 100000000
    ) {

        throw new Error("Ungültiger Zahlungsbetrag.");
    }

    if (member.notes.length > 10000) {

        throw new Error(
            "Zusatzinformationen dürfen höchstens 10.000 Zeichen enthalten."
        );
    }

    return member;
}

export async function addMember(input) {

    const normalized = normalizeMember(input);

    const id = randomId();

    const timestamp = new Date().toISOString();

    const result = await mutateDatabase(database => {

        database.members.push({
            id,
            ...normalized,
            createdAt: timestamp,
            updatedAt: timestamp
        });
    });

    return result ? id : null;
}

export async function editMember(id, input) {

    const normalized = normalizeMember(input);

    const result = await mutateDatabase(database => {

        const member = database.members.find(
            entry => entry.id === id
        );

        if (!member) {
            throw new Error("Das Mitglied wurde nicht gefunden.");
        }

        const unchanged = Object.entries(normalized)
            .every(([key, value]) => member[key] === value);

        if (unchanged) {
            return;
        }

        Object.assign(
            member,
            normalized,
            {
                updatedAt: new Date().toISOString()
            }
        );
    });

    return result ? id : null;
}

export function listMembers(database = getDatabaseSnapshot()) {

    return [...database.members].sort((first, second) => {

        return first.name.localeCompare(
            second.name,
            "de-DE",
            { sensitivity: "base" }
        ) || first.id.localeCompare(second.id);
    });
}

export function findMember(
    id,
    database = getDatabaseSnapshot()
) {

    return database.members.find(
        member => member.id === id
    ) ?? null;
}

export function listOutstandingMembers(
    database = getDatabaseSnapshot(),
    today = localToday()
) {

    return database.members
        .filter(member => {

            const status = paymentStatus(
                member.dueDate,
                today
            );

            return status === "overdue" ||
                status === "due";
        })
        .sort((first, second) => {

            return first.dueDate.localeCompare(second.dueDate) ||
                first.name.localeCompare(second.name, "de-DE");
        });
}

export function listMemberPayments(
    memberId,
    database = getDatabaseSnapshot()
) {

    return database.payments
        .filter(payment => payment.memberId === memberId)
        .sort((first, second) => {

            return second.paidDate.localeCompare(first.paidDate) ||
                second.createdAt.localeCompare(first.createdAt);
        });
}