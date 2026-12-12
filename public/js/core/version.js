export const APP_VERSION = "0.4.0";

export const APP_NAME = "YouTube Paradise";

export const RELEASE_CHANNEL = "development";

export const UPDATE_URL = new URL(
    "../../version.json",
    import.meta.url
);

export function compareVersions(first, second) {

    const validVersion = /^\d+\.\d+\.\d+$/;

    if (!validVersion.test(first) || !validVersion.test(second)) {
        throw new Error("Ungültiges Versionsformat.");
    }

    const a = first.split(".").map(Number);
    const b = second.split(".").map(Number);

    if (![...a, ...b].every(Number.isSafeInteger)) {
        throw new Error("Ungültige Versionsnummer.");
    }

    for (let index = 0; index < 3; index++) {

        if (a[index] > b[index]) {
            return 1;
        }

        if (a[index] < b[index]) {
            return -1;
        }
    }

    return 0;
}