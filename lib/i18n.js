// Übersetzung der API-Fehlermeldungen. Die Routen schreiben ihre Fehler
// weiterhin auf Deutsch; diese Middleware tauscht sie anhand des Headers
// "X-Lang" (de | en | sq, gesetzt von public/app.js) beim Senden aus.
// Neue Fehlermeldung in einer Route → hier EN + SQ ergänzen, sonst kommt
// sie auf Deutsch beim Nutzer an.

const LANGUAGES = ["de", "en", "sq"];

const ERRORS = {
  "Benutzername und Passwort erforderlich.": {
    en: "Username and password are required.",
    sq: "Emri i përdoruesit dhe fjalëkalimi janë të detyrueshëm.",
  },
  "Benutzername oder Passwort falsch.": {
    en: "Wrong username or password.",
    sq: "Emri i përdoruesit ose fjalëkalimi është i gabuar.",
  },
  "propertyCode, room und reason sind erforderlich.": {
    en: "Property, room and reason are required.",
    sq: "Objekti, dhoma dhe arsyeja janë të detyrueshme.",
  },
  "Kein Zugriff auf dieses Objekt.": {
    en: "No access to this property.",
    sq: "Nuk keni qasje në këtë objekt.",
  },
  "Eintrag nicht gefunden.": {
    en: "Entry not found.",
    sq: "Regjistrimi nuk u gjet.",
  },
  "Auftrag nicht gefunden.": {
    en: "Job not found.",
    sq: "Detyra nuk u gjet.",
  },
  "propertyCode, room, category und description sind erforderlich.": {
    en: "Property, room, category and description are required.",
    sq: "Objekti, dhoma, kategoria dhe përshkrimi janë të detyrueshme.",
  },
  "Zugewiesener Benutzer nicht gefunden.": {
    en: "Assigned user not found.",
    sq: "Përdoruesi i caktuar nuk u gjet.",
  },
  "text oder photo ist erforderlich.": {
    en: "A comment or photo is required.",
    sq: "Kërkohet një koment ose një foto.",
  },
  "Foto/Kommentar können nur hinzugefügt werden, während der Auftrag in Arbeit ist.": {
    en: "Photos/comments can only be added while the job is in progress.",
    sq: "Fotot/komentet mund të shtohen vetëm kur detyra është në punë.",
  },
  "username, password, name und role sind erforderlich.": {
    en: "Username, password, name and role are required.",
    sq: "Emri i përdoruesit, fjalëkalimi, emri dhe roli janë të detyrueshëm.",
  },
  "role muss admin, hausmeister oder frontoffice sein.": {
    en: "Role must be admin, hausmeister or frontoffice.",
    sq: "Roli duhet të jetë admin, hausmeister ose frontoffice.",
  },
  "language muss de, en oder sq sein.": {
    en: "Language must be de, en or sq.",
    sq: "Gjuha duhet të jetë de, en ose sq.",
  },
  "Benutzername bereits vergeben.": {
    en: "Username already taken.",
    sq: "Ky emër përdoruesi është i zënë.",
  },
  "Benutzer nicht gefunden.": {
    en: "User not found.",
    sq: "Përdoruesi nuk u gjet.",
  },
  "Du kannst dich nicht selbst löschen.": {
    en: "You cannot delete yourself.",
    sq: "Nuk mund ta fshini veten.",
  },
  "Nicht eingeloggt.": {
    en: "Not signed in.",
    sq: "Nuk jeni i identifikuar.",
  },
  "Sitzung abgelaufen oder ungültig.": {
    en: "Session expired or invalid.",
    sq: "Seanca ka skaduar ose është e pavlefshme.",
  },
  "Nur für Admins.": {
    en: "Admins only.",
    sq: "Vetëm për administratorët.",
  },
  "Serverfehler.": {
    en: "Server error.",
    sq: "Gabim në server.",
  },
};

// Meldungen mit variablem Teil, z.B. "category muss eine von: sanitaer, …"
const PATTERNS = [
  {
    re: /^(\w+) muss eine von: (.*)$/,
    en: (m) => `${m[1]} must be one of: ${m[2]}`,
    sq: (m) => `${m[1]} duhet të jetë një nga: ${m[2]}`,
  },
];

function translateError(message, lang) {
  if (lang === "de" || typeof message !== "string") return message;
  const hit = ERRORS[message];
  if (hit && hit[lang]) return hit[lang];
  for (const p of PATTERNS) {
    const m = message.match(p.re);
    if (m && p[lang]) return p[lang](m);
  }
  return message;
}

function translateErrors(req, res, next) {
  const lang = String(req.headers["x-lang"] || "de").slice(0, 2).toLowerCase();
  if (!LANGUAGES.includes(lang) || lang === "de") return next();
  const json = res.json.bind(res);
  res.json = (body) => {
    if (body && typeof body.error === "string") {
      body = { ...body, error: translateError(body.error, lang) };
    }
    return json(body);
  };
  next();
}

module.exports = { LANGUAGES, translateError, translateErrors };
