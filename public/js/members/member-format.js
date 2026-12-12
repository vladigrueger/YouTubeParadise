import {
    isCalendarDate
} from "../database/model.js";

const currencyFormatter = new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR"
});

const dateFormatter = new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC"
});

export function localToday() {

    const now = new Date();

    const year = String(now.getFullYear()).padStart(4, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function formatDate(value) {

    if (!isCalendarDate(value)) {
        return "–";
    }

    return dateFormatter.format(
        new Date(`${value}T00:00:00Z`)
    );
}

export function formatMoney(cents) {

    if (!Number.isSafeInteger(cents)) {
        return "–";
    }

    return currencyFormatter.format(cents / 100);
}

export function parseMoney(value) {

    const normalized = String(value).trim();

    if (!/^\d{1,7}(?:[.,]\d{1,2})?$/.test(normalized)) {

        throw new Error(
            "Bitte gib einen gültigen Betrag ein, beispielsweise 24,99."
        );
    }

    const [whole, fraction = ""] =
        normalized.replace(",", ".").split(".");

    const cents =
        Number(whole) * 100 +
        Number(fraction.padEnd(2, "0"));

    if (
        !Number.isSafeInteger(cents) ||
        cents < 0 ||
        cents > 100000000
    ) {

        throw new Error(
            "Der Zahlungsbetrag liegt außerhalb des erlaubten Bereichs."
        );
    }

    return cents;
}

export function moneyInputValue(cents) {

    return (cents / 100)
        .toFixed(2)
        .replace(".", ",");
}

export function addCalendarYear(value) {

    if (!isCalendarDate(value)) {
        throw new Error("Ungültiges Kalenderdatum.");
    }

    const [year, month, day] =
        value.split("-").map(Number);

    const nextYear = year + 1;

    if (nextYear > 9999) {
        throw new Error("Das Datum liegt außerhalb des gültigen Bereichs.");
    }

    const lastDay = new Date(
        Date.UTC(nextYear, month, 0)
    ).getUTCDate();

    return [
        String(nextYear).padStart(4, "0"),
        String(month).padStart(2, "0"),
        String(Math.min(day, lastDay)).padStart(2, "0")
    ].join("-");
}

export function paymentStatus(dueDate, today = localToday()) {

    if (!isCalendarDate(dueDate)) {
        return "unknown";
    }

    if (dueDate < today) {
        return "overdue";
    }

    if (dueDate === today) {
        return "due";
    }

    return "current";
}

export function paymentStatusLabel(status) {

    switch (status) {

        case "overdue":
            return "Überfällig";

        case "due":
            return "Heute fällig";

        case "current":
            return "Nicht fällig";

        default:
            return "Unbekannt";
    }
}

export function memberInitials(name) {

    return String(name)
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => Array.from(part)[0] || "")
        .join("")
        .toLocaleUpperCase("de-DE");
}