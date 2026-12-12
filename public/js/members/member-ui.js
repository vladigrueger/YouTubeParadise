import {
    isUnlocked,
    getDatabaseSnapshot,
    getSessionGeneration
} from "../security/session.js";

import {
    isCalendarDate
} from "../database/model.js";

import {
    addMember,
    editMember,
    listMembers,
    findMember,
    listOutstandingMembers,
    listMemberPayments
} from "./member-service.js";

import {
    localToday,
    formatDate,
    formatMoney,
    parseMoney,
    moneyInputValue,
    addCalendarYear,
    paymentStatus,
    paymentStatusLabel,
    memberInitials
} from "./member-format.js";

let selectedMemberId = null;
let editor = null;
let saving = false;
let initialized = false;
let notify = () => {};

const steps = [
    {
        key: "name",
        title: "Wie heißt das Mitglied?",
        description: "Gib den Namen des Mitglieds ein.",
        type: "text",
        required: true,
        maxLength: 120,
        autocomplete: "off"
    },
    {
        key: "entryDate",
        title: "Wann ist das Mitglied eingetreten?",
        description: "Wähle das Eintrittsdatum.",
        type: "date",
        required: true
    },
    {
        key: "amount",
        title: "Wie hoch ist der Jahresbeitrag?",
        description: "Gib den jährlichen Zahlungsbetrag in Euro ein.",
        type: "text",
        inputMode: "decimal",
        required: true,
        maxLength: 10
    },
    {
        key: "dueDate",
        title: "Wann ist die nächste Zahlung fällig?",
        description: "Das vorgeschlagene Datum kann geändert werden.",
        type: "date",
        required: true
    },
    {
        key: "notes",
        title: "Zusätzliche Informationen",
        description: "Hier kannst du freiwillige Informationen hinterlegen.",
        type: "textarea",
        required: false,
        maxLength: 10000
    }
];

function element(id) {

    return document.getElementById(id);
}

function create(tag, className = "", text = "") {

    const node = document.createElement(tag);

    if (className) {
        node.className = className;
    }

    if (text) {
        node.textContent = text;
    }

    return node;
}

function setText(id, value) {

    element(id).textContent = value;
}

function makeButton(text, className, handler) {

    const button = create(
        "button",
        className,
        text
    );

    button.type = "button";

    button.addEventListener(
        "click",
        handler
    );

    return button;
}

function clearMemberDetails() {

    element("member-details").hidden = true;
    element("member-empty").hidden = false;

    for (const id of [
        "member-avatar",
        "member-name",
        "member-payment-status",
        "member-entry-date",
        "member-amount",
        "member-due-date",
        "member-last-payment",
        "member-notes",
        "payment-history"
    ]) {

        element(id).replaceChildren();
    }
}

function renderPaymentHistory(payments) {

    const container = element("payment-history");

    container.replaceChildren();

    if (payments.length === 0) {

        container.append(
            create(
                "p",
                "muted",
                "Noch keine Zahlungen erfasst."
            )
        );

        return;
    }

    for (const payment of payments) {

        const row = create(
            "div",
            "member-history-row"
        );

        const description = create(
            "div",
            "member-history-description"
        );

        description.append(
            create(
                "strong",
                "",
                formatDate(payment.paidDate)
            ),
            create(
                "small",
                "muted",
                `Fälligkeit: ${formatDate(payment.dueDate)}`
            )
        );

        row.append(
            description,
            create(
                "strong",
                "",
                formatMoney(payment.amountCents)
            )
        );

        container.append(row);
    }
}

function renderMemberDetails(database) {

    const member = findMember(
        selectedMemberId,
        database
    );

    if (!member) {

        clearMemberDetails();

        return;
    }

    element("member-empty").hidden = true;
    element("member-details").hidden = false;

    setText(
        "member-avatar",
        memberInitials(member.name)
    );

    setText(
        "member-name",
        member.name
    );

    setText(
        "member-entry-date",
        formatDate(member.entryDate)
    );

    setText(
        "member-amount",
        formatMoney(member.amountCents)
    );

    setText(
        "member-due-date",
        formatDate(member.dueDate)
    );

    setText(
        "member-notes",
        member.notes || "Keine Zusatzinformationen."
    );

    const status = paymentStatus(
        member.dueDate
    );

    const statusElement = element(
        "member-payment-status"
    );

    statusElement.textContent =
        paymentStatusLabel(status);

    statusElement.dataset.paymentState = status;

    const payments = listMemberPayments(
        member.id,
        database
    );

    setText(
        "member-last-payment",
        payments.length
            ? formatDate(payments[0].paidDate)
            : "Noch keine Zahlung"
    );

    renderPaymentHistory(payments);
}

function renderOutstanding(database) {

    const outstanding = listOutstandingMembers(
        database
    );

    setText(
        "overdue-count",
        String(outstanding.length)
    );

    const container = element("overdue-list");

    container.replaceChildren();

    if (!outstanding.length) {

        const empty = create(
            "div",
            "empty-state"
        );

        empty.append(
            create(
                "div",
                "empty-icon success",
                "✓"
            ),
            create(
                "strong",
                "",
                "Alles auf dem aktuellen Stand"
            ),
            create(
                "p",
                "",
                "Keine fälligen oder überfälligen Zahlungen."
            )
        );

        container.append(empty);

        return;
    }

    for (const member of outstanding) {

        const row = create(
            "div",
            "outstanding-member"
        );

        const information = create(
            "div",
            "outstanding-member-information"
        );

        const status = paymentStatus(
            member.dueDate
        );

        information.append(
            create(
                "strong",
                "",
                member.name
            ),
            create(
                "small",
                "muted",
                `${paymentStatusLabel(status)} · ${formatDate(member.dueDate)}`
            )
        );

        const button = makeButton(
            "Anzeigen",
            "button button-ghost member-open-button",
            () => {

                selectMember(member.id);

                element("member-details").scrollIntoView({
                    behavior: "smooth",
                    block: "nearest"
                });
            }
        );

        row.append(
            information,
            create(
                "strong",
                "outstanding-amount",
                formatMoney(member.amountCents)
            ),
            button
        );

        container.append(row);
    }
}

export function getSelectedMemberId() {

    return selectedMemberId;
}

export function selectMember(id) {

    if (!isUnlocked()) {
        return;
    }

    const database = getDatabaseSnapshot();

    selectedMemberId = findMember(id, database)
        ? id
        : null;

    element("member-select").value =
        selectedMemberId ?? "";

    renderMemberDetails(database);
}

export function renderMembers() {

    if (!isUnlocked()) {
        return;
    }

    const database = getDatabaseSnapshot();

    const members = listMembers(database);

    const select = element("member-select");

    if (
        selectedMemberId &&
        !findMember(selectedMemberId, database)
    ) {

        selectedMemberId = null;
    }

    select.replaceChildren(
        new Option(
            members.length
                ? "Mitglied auswählen"
                : "Noch keine Mitglieder vorhanden",
            ""
        )
    );

    for (const member of members) {

        const duplicates = members.filter(
            entry => entry.name === member.name
        );

        const label = duplicates.length > 1
            ? `${member.name} · ${formatDate(member.entryDate)} · ${member.id.slice(0, 6)}`
            : member.name;

        select.append(
            new Option(label, member.id)
        );
    }

    select.value = selectedMemberId ?? "";

    select.disabled = members.length === 0;

    renderMemberDetails(database);
    renderOutstanding(database);
}

function showEditorError(message) {

    const target = element("member-editor-error");

    if (target) {
        target.textContent = message;
        target.hidden = !message;
    }
}

function captureStep() {

    const field = element("member-editor-input");

    if (!editor || !field) {
        throw new Error("Der Eingabeassistent ist nicht verfügbar.");
    }

    const step = steps[editor.step];

    const value = field.value.trim();

    if (step.key === "name") {

        if (!value || value.length > 120) {
            throw new Error("Bitte gib einen gültigen Namen ein.");
        }
    }

    if (step.key === "entryDate") {

        if (!isCalendarDate(value)) {
            throw new Error("Bitte wähle ein gültiges Eintrittsdatum.");
        }

        if (
            editor.mode === "add" &&
            !editor.dueDateManuallyChanged
        ) {

            editor.values.dueDate =
                addCalendarYear(value);
        }
    }

    if (step.key === "amount") {

        parseMoney(value);
    }

    if (step.key === "dueDate") {

        if (!isCalendarDate(value)) {
            throw new Error("Bitte wähle ein gültiges Bezahldatum.");
        }

        if (value < editor.values.entryDate) {

            throw new Error(
                "Das Bezahldatum darf nicht vor dem Eintrittsdatum liegen."
            );
        }

        editor.dueDateManuallyChanged = true;
    }

    if (step.key === "notes" && value.length > 10000) {

        throw new Error(
            "Die Zusatzinformationen sind zu lang."
        );
    }

    editor.values[step.key] = value;
}

function captureDraft() {

    if (!editor) {
        return;
    }

    const field = element("member-editor-input");

    if (!field) {
        return;
    }

    const step = steps[editor.step];

    editor.values[step.key] = field.value;

    if (step.key === "dueDate") {
        editor.dueDateManuallyChanged = true;
    }
}

function editorPayload() {

    return {
        name: editor.values.name,
        entryDate: editor.values.entryDate,
        amountCents: parseMoney(editor.values.amount),
        dueDate: editor.values.dueDate,
        notes: editor.values.notes
    };
}

async function saveEditor() {

    if (!editor || saving || !isUnlocked()) {
        return;
    }

    const activeEditor = editor;

    const generation = getSessionGeneration();

    try {

        const payload = editorPayload();

        saving = true;

        renderEditor();

        const id = activeEditor.mode === "add"
            ? await addMember(payload)
            : await editMember(
                activeEditor.memberId,
                payload
            );

        if (
            !isUnlocked() ||
            generation !== getSessionGeneration() ||
            editor !== activeEditor
        ) {

            return;
        }

        if (!id) {
            throw new Error("Die Speicherung konnte nicht bestätigt werden.");
        }

        selectedMemberId = id;

        closeEditor();

        renderMembers();

        notify(
            activeEditor.mode === "add"
                ? "Mitglied erfolgreich hinzugefügt."
                : "Mitgliedsdaten gespeichert."
        );

    } catch (error) {

        if (editor === activeEditor && isUnlocked()) {

            saving = false;

            renderEditor();

            showEditorError(
                error.message ||
                "Die Speicherung ist fehlgeschlagen."
            );
        }

    } finally {

        saving = false;
    }
}

function renderSummary(container) {

    const payload = editorPayload();

    const summary = create(
        "dl",
        "member-editor-summary"
    );

    const entries = [
        ["Name", payload.name],
        ["Eintrittsdatum", formatDate(payload.entryDate)],
        ["Jahresbeitrag", formatMoney(payload.amountCents)],
        ["Nächste Zahlung", formatDate(payload.dueDate)],
        ["Zusatzinformationen", payload.notes || "Keine"]
    ];

    for (const [label, value] of entries) {

        const row = create(
            "div",
            "member-summary-row"
        );

        row.append(
            create("dt", "", label),
            create("dd", "", value)
        );

        summary.append(row);
    }

    container.append(summary);
}

function renderEditor() {

    if (!editor || !isUnlocked()) {
        return;
    }

    const container = element(
        "member-form-fields"
    );

    container.replaceChildren();

    const summary = editor.step === steps.length;

    const total = steps.length + 1;

    const current = editor.step + 1;

    const heading = create(
        "h3",
        "member-editor-title",
        summary
            ? "Angaben überprüfen"
            : steps[editor.step].title
    );

    const progressText = create(
        "p",
        "member-editor-progress-text",
        `Schritt ${current} von ${total}`
    );

    const progress = create(
        "progress",
        "member-editor-progress"
    );

    progress.max = total;
    progress.value = current;

    progress.setAttribute(
        "aria-label",
        "Fortschritt der Mitgliedereingabe"
    );

    container.append(
        progressText,
        progress,
        heading
    );

    if (summary) {

        renderSummary(container);

    } else {

        const step = steps[editor.step];

        const description = create(
            "p",
            "muted",
            step.description
        );

        const label = create(
            "label",
            "member-editor-label",
            step.title
        );

        label.htmlFor = "member-editor-input";

        const input = create(
            step.type === "textarea"
                ? "textarea"
                : "input",
            "member-editor-input"
        );

        input.id = "member-editor-input";

        if (step.type !== "textarea") {

            input.type = step.type;

        } else {

            input.rows = 5;
        }

        input.required = step.required;

        if (step.maxLength) {
            input.maxLength = step.maxLength;
        }

        if (step.inputMode) {
            input.inputMode = step.inputMode;
        }

        if (step.autocomplete) {
            input.autocomplete = step.autocomplete;
        }

        if (step.key === "dueDate") {
            input.min = editor.values.entryDate;
        }

        input.value = editor.values[step.key] ?? "";

        input.disabled = saving;

        input.addEventListener("keydown", event => {

            if (
                event.key === "Enter" &&
                step.type !== "textarea"
            ) {

                event.preventDefault();

                nextStep();
            }
        });

        container.append(
            description,
            label,
            input
        );
    }

    const error = create(
        "p",
        "member-editor-error"
    );

    error.id = "member-editor-error";
    error.hidden = true;

    error.setAttribute("role", "alert");

    const actions = create(
        "div",
        "member-editor-actions"
    );

    const back = makeButton(
        editor.step === 0
            ? "Abbrechen"
            : "Zurück",
        "button button-ghost",
        () => {

            if (saving || !editor) {
                return;
            }

            if (editor.step === 0) {

                closeEditor();

            } else {

                captureDraft();

                editor.step -= 1;

                renderEditor();
            }
        }
    );

    const next = makeButton(
        saving
            ? "Wird gespeichert …"
            : summary
                ? "Speichern"
                : "Weiter",
        "button button-primary",
        () => {

            if (summary) {

                void saveEditor();

            } else {

                nextStep();
            }
        }
    );

    back.disabled = saving;
    next.disabled = saving;

    actions.append(back, next);

    container.append(error, actions);
}

function nextStep() {

    if (!editor || saving) {
        return;
    }

    try {

        captureStep();

        editor.step += 1;

        renderEditor();

    } catch (error) {

        showEditorError(error.message);
    }
}

function openEditor(member = null) {

    if (!isUnlocked() || saving) {
        return;
    }

    const today = localToday();

    editor = {
        mode: member ? "edit" : "add",
        memberId: member?.id ?? null,
        step: 0,
        dueDateManuallyChanged: Boolean(member),
        values: member
            ? {
                name: member.name,
                entryDate: member.entryDate,
                amount: moneyInputValue(member.amountCents),
                dueDate: member.dueDate,
                notes: member.notes
            }
            : {
                name: "",
                entryDate: today,
                amount: "",
                dueDate: addCalendarYear(today),
                notes: ""
            }
    };

    const dialog = element("member-dialog");

    const heading = dialog.querySelector("h2");

    if (heading) {

        heading.textContent = member
            ? "Mitglied bearbeiten"
            : "Mitglied hinzufügen";
    }

    renderEditor();

    if (!dialog.open) {
        dialog.showModal();
    }
}

function closeEditor() {

    const dialog = element("member-dialog");

    editor = null;

    element("member-form-fields").replaceChildren();

    if (dialog.open) {
        dialog.close();
    }
}

export function initializeMembers(options = {}) {

    if (initialized) {
        return;
    }

    initialized = true;

    notify = typeof options.notify === "function"
        ? options.notify
        : () => {};

    element("member-select").addEventListener(
        "change",
        event => {

            selectMember(event.target.value);
        }
    );

    element("add-member-button").addEventListener(
        "click",
        () => openEditor()
    );

    element("edit-member-button").addEventListener(
        "click",
        () => {

            if (!isUnlocked()) {
                return;
            }

            const member = findMember(
                selectedMemberId
            );

            if (member) {
                openEditor(member);
            }
        }
    );

    const dialog = element("member-dialog");

    dialog.addEventListener(
        "submit",
        event => {

            event.preventDefault();

            if (!editor || saving) {
                return;
            }

            if (editor.step === steps.length) {

                void saveEditor();

            } else {

                nextStep();
            }
        }
    );

    dialog.addEventListener(
        "cancel",
        event => {

            if (saving) {
                event.preventDefault();
            }
        }
    );

    dialog.addEventListener(
        "close",
        () => {

            editor = null;

            element("member-form-fields")
                .replaceChildren();
        }
    );

    document.addEventListener(
        "ytp:dashboard-ready",
        renderMembers
    );

    document.addEventListener(
        "ytp:database-changed",
        renderMembers
    );

    document.addEventListener(
        "ytp:session-locked",
        () => {

            selectedMemberId = null;

            editor = null;

            closeEditor();
        }
    );

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden && isUnlocked()) {
                renderMembers();
            }
        }
    );

    let previousDay = localToday();

    setInterval(() => {

        const today = localToday();

        if (today !== previousDay) {

            previousDay = today;

            if (isUnlocked()) {
                renderMembers();
            }
        }

    }, 30000);
}