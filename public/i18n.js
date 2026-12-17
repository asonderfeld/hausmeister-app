// ---------- Sprachen: Deutsch / English / Shqip ----------
// Alle sichtbaren Texte der App laufen über tx("schlüssel"). Die internen
// Werte (sanitaer, offen, in_arbeit, hausmeister, …) bleiben unverändert,
// übersetzt wird nur die Anzeige. Neue Texte immer in allen drei Sprachen
// ergänzen – fehlt ein Schlüssel, fällt die App auf Deutsch zurück.

const LANGS = {
  de: { label: "Deutsch", short: "DE", locale: "de-DE" },
  en: { label: "English", short: "EN", locale: "en-GB" },
  sq: { label: "Shqip", short: "SQ", locale: "sq-AL" },
};

const I18N = {
  de: {
    "brand.sub": "Haustechnik & Wartung",
    "lang.label": "Sprache",
    "login.username": "Benutzername",
    "login.password": "Passwort",
    "login.submit": "Anmelden",
    "header.logout": "Abmelden",
    "requestError": "Fehler bei der Anfrage.",

    "tab.tickets": "Aufträge",
    "tab.ooo": "Außer Betrieb",
    "tab.stats": "Statistik",
    "tab.users": "Benutzer",

    "cat.sanitaer": "Sanitär",
    "cat.elektrik": "Elektrik",
    "cat.moebel": "Möbel",
    "cat.heizung_klima": "Heizung/Klima",
    "cat.sonstiges": "Sonstiges",

    "status.offen": "Offen",
    "status.in_arbeit": "In Arbeit",
    "status.erledigt": "Erledigt",

    "role.admin": "Admin",
    "role.hausmeister": "Hausmeister",
    "role.frontoffice": "Frontoffice",

    "prio.normal": "Normal",
    "prio.dringend": "Dringend",

    "filter.all": "Alle",
    "filter.overdue": "Überfällig",
    "filter.mine": "Meine Aufgaben",

    "ticket.new": "+ Neuer Auftrag",
    "ticket.newTitle": "Neuer Auftrag",
    "ticket.none": "Keine Aufträge gefunden.",
    "ticket.reportedBy": "gemeldet von {name}",
    "ticket.reportedByOn": "Gemeldet von {name} am {date}",
    "ticket.overdueOn": "Überfällig: {date}",
    "ticket.dueOn": "Fällig: {date}",
    "ticket.started": "Begonnen: {date}",
    "ticket.completed": "Erledigt: {date}",
    "ticket.note": "Notiz: {text}",
    "ticket.progress": "Zwischenstand",
    "ticket.changeDueAssign": "Frist/Zuweisung ändern",
    "ticket.markInProgress": "Als 'In Arbeit' markieren",
    "ticket.addNote": "Foto/Kommentar hinzufügen",
    "ticket.markDone": "Als erledigt markieren",
    "ticket.completionPrompt": "Kurze Notiz zur Erledigung (optional):",
    "ticket.delete": "Auftrag löschen",
    "ticket.confirmDelete": "Auftrag wirklich löschen?",
    "assign.nobody": "Niemand",

    "form.property": "Objekt",
    "form.room": "Zimmer / Bereich",
    "form.roomPh": "z.B. 204 oder Lobby",
    "form.category": "Kategorie",
    "form.description": "Beschreibung",
    "form.descriptionPh": "Was ist los?",
    "form.photoOpt": "Foto (optional)",
    "form.dueOpt": "Zu erledigen bis (optional)",
    "form.assignOpt": "Zuweisen an (optional)",

    "btn.cancel": "Abbrechen",
    "btn.create": "Anlegen",
    "btn.save": "Speichern",
    "btn.add": "Hinzufügen",
    "photo.processing": "Foto wird verarbeitet…",

    "note.title": "Zwischenstand hinzufügen",
    "note.commentOpt": "Kommentar (optional)",
    "note.commentPh": "Was gibt es zu berichten?",
    "note.needOne": "Bitte Kommentar oder Foto angeben.",

    "ooo.add": "+ Melden",
    "ooo.hint": "Nur interne Markierung – sperrt das Zimmer nicht in Apaleo.",
    "ooo.none": "Keine offenen Meldungen.",
    "ooo.expectedUntil": "Voraussichtlich bis: {date}",
    "ooo.resolve": "Aufheben",
    "ooo.title": "Technisches Problem melden",
    "ooo.reason": "Grund",
    "ooo.reasonPh": "z.B. Wasserschaden, Renovierung",
    "ooo.expectedEndOpt": "Voraussichtliches Ende (optional)",
    "ooo.submit": "Melden",

    "stats.doneTotal": "Erledigt (gesamt)",
    "stats.avgTime": "Ø Bearbeitungszeit",
    "stats.byCategory": "Nach Kategorie",

    "user.add": "+ Neuer Benutzer",
    "user.newTitle": "Neuer Benutzer",
    "user.editTitle": "Benutzer bearbeiten",
    "user.noProperties": "keine Objekte",
    "user.name": "Name",
    "user.passwordKeep": "(leer lassen = unverändert)",
    "user.role": "Rolle",
    "user.language": "App-Sprache",
    "user.languageAuto": "Automatisch (Gerät)",
    "user.delete": "Benutzer löschen",
    "user.confirmDelete": "Benutzer \"{name}\" wirklich löschen?",
  },

  en: {
    "brand.sub": "Maintenance & Facilities",
    "lang.label": "Language",
    "login.username": "Username",
    "login.password": "Password",
    "login.submit": "Sign in",
    "header.logout": "Sign out",
    "requestError": "Request failed.",

    "tab.tickets": "Jobs",
    "tab.ooo": "Out of order",
    "tab.stats": "Statistics",
    "tab.users": "Users",

    "cat.sanitaer": "Plumbing",
    "cat.elektrik": "Electrical",
    "cat.moebel": "Furniture",
    "cat.heizung_klima": "Heating/AC",
    "cat.sonstiges": "Other",

    "status.offen": "Open",
    "status.in_arbeit": "In progress",
    "status.erledigt": "Done",

    "role.admin": "Admin",
    "role.hausmeister": "Maintenance",
    "role.frontoffice": "Front office",

    "prio.normal": "Normal",
    "prio.dringend": "Urgent",

    "filter.all": "All",
    "filter.overdue": "Overdue",
    "filter.mine": "My jobs",

    "ticket.new": "+ New job",
    "ticket.newTitle": "New job",
    "ticket.none": "No jobs found.",
    "ticket.reportedBy": "reported by {name}",
    "ticket.reportedByOn": "Reported by {name} on {date}",
    "ticket.overdueOn": "Overdue: {date}",
    "ticket.dueOn": "Due: {date}",
    "ticket.started": "Started: {date}",
    "ticket.completed": "Completed: {date}",
    "ticket.note": "Note: {text}",
    "ticket.progress": "Progress updates",
    "ticket.changeDueAssign": "Change due date/assignee",
    "ticket.markInProgress": "Mark as 'In progress'",
    "ticket.addNote": "Add photo/comment",
    "ticket.markDone": "Mark as done",
    "ticket.completionPrompt": "Short completion note (optional):",
    "ticket.delete": "Delete job",
    "ticket.confirmDelete": "Really delete this job?",
    "assign.nobody": "Nobody",

    "form.property": "Property",
    "form.room": "Room / area",
    "form.roomPh": "e.g. 204 or lobby",
    "form.category": "Category",
    "form.description": "Description",
    "form.descriptionPh": "What's the problem?",
    "form.photoOpt": "Photo (optional)",
    "form.dueOpt": "Due by (optional)",
    "form.assignOpt": "Assign to (optional)",

    "btn.cancel": "Cancel",
    "btn.create": "Create",
    "btn.save": "Save",
    "btn.add": "Add",
    "photo.processing": "Processing photo…",

    "note.title": "Add progress update",
    "note.commentOpt": "Comment (optional)",
    "note.commentPh": "Anything to report?",
    "note.needOne": "Please add a comment or a photo.",

    "ooo.add": "+ Report",
    "ooo.hint": "Internal flag only – does not block the room in Apaleo.",
    "ooo.none": "No open reports.",
    "ooo.expectedUntil": "Expected until: {date}",
    "ooo.resolve": "Resolve",
    "ooo.title": "Report technical issue",
    "ooo.reason": "Reason",
    "ooo.reasonPh": "e.g. water damage, renovation",
    "ooo.expectedEndOpt": "Expected end (optional)",
    "ooo.submit": "Report",

    "stats.doneTotal": "Done (total)",
    "stats.avgTime": "Avg. handling time",
    "stats.byCategory": "By category",

    "user.add": "+ New user",
    "user.newTitle": "New user",
    "user.editTitle": "Edit user",
    "user.noProperties": "no properties",
    "user.name": "Name",
    "user.passwordKeep": "(leave empty = unchanged)",
    "user.role": "Role",
    "user.language": "App language",
    "user.languageAuto": "Automatic (device)",
    "user.delete": "Delete user",
    "user.confirmDelete": "Really delete user \"{name}\"?",
  },

  sq: {
    "brand.sub": "Teknika & Mirëmbajtja",
    "lang.label": "Gjuha",
    "login.username": "Emri i përdoruesit",
    "login.password": "Fjalëkalimi",
    "login.submit": "Hyr",
    "header.logout": "Dil",
    "requestError": "Kërkesa dështoi.",

    "tab.tickets": "Detyrat",
    "tab.ooo": "Jashtë funksionit",
    "tab.stats": "Statistika",
    "tab.users": "Përdoruesit",

    "cat.sanitaer": "Hidraulikë",
    "cat.elektrik": "Elektrike",
    "cat.moebel": "Mobilje",
    "cat.heizung_klima": "Ngrohje/Klimë",
    "cat.sonstiges": "Të tjera",

    "status.offen": "Hapur",
    "status.in_arbeit": "Në punë",
    "status.erledigt": "Përfunduar",

    "role.admin": "Administrator",
    "role.hausmeister": "Mirëmbajtës",
    "role.frontoffice": "Recepsioni",

    "prio.normal": "Normal",
    "prio.dringend": "Urgjent",

    "filter.all": "Të gjitha",
    "filter.overdue": "Me vonesë",
    "filter.mine": "Detyrat e mia",

    "ticket.new": "+ Detyrë e re",
    "ticket.newTitle": "Detyrë e re",
    "ticket.none": "Nuk u gjet asnjë detyrë.",
    "ticket.reportedBy": "raportuar nga {name}",
    "ticket.reportedByOn": "Raportuar nga {name} më {date}",
    "ticket.overdueOn": "Me vonesë: {date}",
    "ticket.dueOn": "Afati: {date}",
    "ticket.started": "Filloi: {date}",
    "ticket.completed": "Përfundoi: {date}",
    "ticket.note": "Shënim: {text}",
    "ticket.progress": "Ecuria",
    "ticket.changeDueAssign": "Ndrysho afatin/caktimin",
    "ticket.markInProgress": "Shëno si 'Në punë'",
    "ticket.addNote": "Shto foto/koment",
    "ticket.markDone": "Shëno si të përfunduar",
    "ticket.completionPrompt": "Shënim i shkurtër për përfundimin (opsional):",
    "ticket.delete": "Fshi detyrën",
    "ticket.confirmDelete": "Jeni i sigurt që doni ta fshini këtë detyrë?",
    "assign.nobody": "Askush",

    "form.property": "Objekti",
    "form.room": "Dhoma / zona",
    "form.roomPh": "p.sh. 204 ose holli",
    "form.category": "Kategoria",
    "form.description": "Përshkrimi",
    "form.descriptionPh": "Cili është problemi?",
    "form.photoOpt": "Foto (opsionale)",
    "form.dueOpt": "Për t'u kryer deri më (opsionale)",
    "form.assignOpt": "Cakto te (opsionale)",

    "btn.cancel": "Anulo",
    "btn.create": "Krijo",
    "btn.save": "Ruaj",
    "btn.add": "Shto",
    "photo.processing": "Foto po përpunohet…",

    "note.title": "Shto ecurinë",
    "note.commentOpt": "Koment (opsional)",
    "note.commentPh": "Çfarë ka për të raportuar?",
    "note.needOne": "Ju lutem shtoni një koment ose një foto.",

    "ooo.add": "+ Raporto",
    "ooo.hint": "Vetëm shënim i brendshëm – nuk e bllokon dhomën në Apaleo.",
    "ooo.none": "Nuk ka raportime të hapura.",
    "ooo.expectedUntil": "Pritet deri më: {date}",
    "ooo.resolve": "Mbyll",
    "ooo.title": "Raporto problem teknik",
    "ooo.reason": "Arsyeja",
    "ooo.reasonPh": "p.sh. dëmtim nga uji, rinovim",
    "ooo.expectedEndOpt": "Përfundimi i pritshëm (opsional)",
    "ooo.submit": "Raporto",

    "stats.doneTotal": "Përfunduar (gjithsej)",
    "stats.avgTime": "Koha mesatare e punës",
    "stats.byCategory": "Sipas kategorisë",

    "user.add": "+ Përdorues i ri",
    "user.newTitle": "Përdorues i ri",
    "user.editTitle": "Ndrysho përdoruesin",
    "user.noProperties": "asnjë objekt",
    "user.name": "Emri",
    "user.passwordKeep": "(bosh = pa ndryshim)",
    "user.role": "Roli",
    "user.language": "Gjuha e aplikacionit",
    "user.languageAuto": "Automatike (pajisja)",
    "user.delete": "Fshi përdoruesin",
    "user.confirmDelete": "Jeni i sigurt që doni ta fshini përdoruesin \"{name}\"?",
  },
};

function detectLang() {
  try {
    const stored = localStorage.getItem("lang");
    if (stored && LANGS[stored]) return stored;
  } catch {}
  const prefs = navigator.languages || [navigator.language || "de"];
  for (const p of prefs) {
    const code = String(p).slice(0, 2).toLowerCase();
    if (LANGS[code]) return code;
  }
  return "de";
}

let currentLang = detectLang();

// Übersetzt einen Schlüssel; {platzhalter} werden aus vars ersetzt.
// Achtung: vars werden NICHT escaped – für innerHTML vorher escapeHtml().
function tx(key, vars) {
  const dict = I18N[currentLang] || I18N.de;
  let s = dict[key] ?? I18N.de[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
  return s;
}

function txOr(key, fallback) {
  const dict = I18N[currentLang] || I18N.de;
  return dict[key] ?? I18N.de[key] ?? fallback;
}

function currentLocale() {
  return (LANGS[currentLang] || LANGS.de).locale;
}

// Feste Texte in index.html (data-i18n / data-i18n-title) aktualisieren.
function applyStaticTranslations() {
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = tx(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = tx(el.dataset.i18nTitle); });
  document.querySelectorAll(".lang-select").forEach((s) => {
    s.value = currentLang;
    s.setAttribute("aria-label", tx("lang.label"));
  });
}

function setLang(lang) {
  if (!LANGS[lang]) return;
  currentLang = lang;
  try { localStorage.setItem("lang", lang); } catch {}
  applyStaticTranslations();
}
