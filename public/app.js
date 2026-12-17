// ---------- State ----------
let state = {
  token: localStorage.getItem("token") || null,
  user: null,
  properties: [],
  selectedProperty: null,
  tab: "tickets",
  ticketFilter: null, // status filter
  ticketOverdue: false,
  ticketMine: false,
};

// Anzeigetexte kommen aus public/i18n.js (DE/EN/SQ). Die internen Schlüssel
// (sanitaer, offen, hausmeister, …) bleiben im Backend unverändert.
const CATEGORY_KEYS = ["sanitaer", "elektrik", "moebel", "heizung_klima", "sonstiges"];
const catLabel = (k) => txOr(`cat.${k}`, k);
const statusLabel = (k) => txOr(`status.${k}`, k);
const roleLabel = (k) => txOr(`role.${k}`, k);

// ---------- API helper ----------
async function api(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json", "X-Lang": currentLang };
  if (state.token) headers["Authorization"] = `Bearer ${state.token}`;
  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || tx("requestError"));
  return data;
}

// ---------- Init ----------
async function init() {
  if (!state.token) return showLogin();
  try {
    const { user } = await api("/auth/me");
    state.user = user;
    await afterLogin();
  } catch {
    localStorage.removeItem("token");
    state.token = null;
    showLogin();
  }
}

function showLogin() {
  document.getElementById("login-screen").hidden = false;
  document.getElementById("app-screen").hidden = true;
}

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;
  const errEl = document.getElementById("login-error");
  errEl.hidden = true;
  try {
    const { token, user } = await api("/auth/login", { method: "POST", body: { username, password } });
    state.token = token;
    state.user = user;
    localStorage.setItem("token", token);
    // Hat der Admin für diesen Benutzer eine feste Sprache hinterlegt, gilt sie ab dem Login.
    if (user.language) setLang(user.language);
    await afterLogin();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.hidden = false;
  }
});

document.getElementById("logout-btn").addEventListener("click", async () => {
  try { await api("/auth/logout", { method: "POST" }); } catch {}
  localStorage.removeItem("token");
  state = { ...state, token: null, user: null };
  showLogin();
});

async function afterLogin() {
  document.getElementById("login-screen").hidden = true;
  document.getElementById("app-screen").hidden = false;
  document.getElementById("user-name").textContent = state.user.name;
  document.getElementById("user-role").textContent = roleLabel(state.user.role);

  state.properties = await api("/properties");
  state.selectedProperty = state.properties[0]?.code || null;
  renderPropertyPills();
  renderTabBar();
  renderTab();
}

// ---------- Header: property pills ----------
function renderPropertyPills() {
  const container = document.getElementById("property-pills");
  container.innerHTML = "";
  state.properties.forEach((p) => {
    const btn = document.createElement("button");
    btn.className = "pill" + (p.code === state.selectedProperty ? " active" : "");
    btn.textContent = p.code;
    btn.title = p.name;
    btn.onclick = () => { state.selectedProperty = p.code; renderPropertyPills(); renderTab(); };
    container.appendChild(btn);
  });
}

// ---------- Tab bar ----------
function renderTabBar() {
  const tabs = state.user.role === "admin"
    ? [["tickets", tx("tab.tickets")], ["ooo", tx("tab.ooo")], ["stats", tx("tab.stats")], ["users", tx("tab.users")]]
    : [["tickets", tx("tab.tickets")], ["ooo", tx("tab.ooo")]];

  const bar = document.getElementById("tab-bar");
  bar.innerHTML = "";
  tabs.forEach(([key, label]) => {
    const btn = document.createElement("button");
    btn.className = "tab-btn" + (state.tab === key ? " active" : "");
    btn.textContent = label;
    btn.onclick = () => { state.tab = key; renderTabBar(); renderTab(); };
    bar.appendChild(btn);
  });
}

function renderTab() {
  const main = document.getElementById("main-content");
  main.innerHTML = "";
  if (state.tab === "tickets") return renderTicketsTab(main);
  if (state.tab === "ooo") return renderOooTab(main);
  if (state.tab === "stats") return renderStatsTab(main);
  if (state.tab === "users") return renderUsersTab(main);
}

// ---------- Tickets ----------
async function renderTicketsTab(main) {
  const header = document.createElement("div");
  header.className = "section-header";
  header.innerHTML = `<h2>${tx("tab.tickets")}</h2>`;
  const addBtn = document.createElement("button");
  addBtn.className = "fab-add";
  addBtn.textContent = tx("ticket.new");
  addBtn.onclick = openTicketForm;
  header.appendChild(addBtn);
  main.appendChild(header);

  const filterRow = document.createElement("div");
  filterRow.className = "filter-row";
  [["all", tx("filter.all")], ["offen", statusLabel("offen")], ["in_arbeit", statusLabel("in_arbeit")], ["erledigt", statusLabel("erledigt")]].forEach(([key, label]) => {
    const chip = document.createElement("button");
    chip.className = "chip" + ((state.ticketFilter || "all") === key ? " active" : "");
    chip.textContent = label;
    chip.onclick = () => { state.ticketFilter = key === "all" ? null : key; renderTab(); };
    filterRow.appendChild(chip);
  });
  main.appendChild(filterRow);

  const toggleRow = document.createElement("div");
  toggleRow.className = "filter-row";
  const overdueChip = document.createElement("button");
  overdueChip.className = "chip" + (state.ticketOverdue ? " active" : "");
  overdueChip.textContent = tx("filter.overdue");
  overdueChip.onclick = () => { state.ticketOverdue = !state.ticketOverdue; renderTab(); };
  toggleRow.appendChild(overdueChip);
  const mineChip = document.createElement("button");
  mineChip.className = "chip" + (state.ticketMine ? " active" : "");
  mineChip.textContent = tx("filter.mine");
  mineChip.onclick = () => { state.ticketMine = !state.ticketMine; renderTab(); };
  toggleRow.appendChild(mineChip);
  main.appendChild(toggleRow);

  const list = document.createElement("div");
  list.className = "card-list";
  main.appendChild(list);

  const params = new URLSearchParams();
  if (state.selectedProperty) params.set("property", state.selectedProperty);
  if (state.ticketFilter) params.set("status", state.ticketFilter);
  if (state.ticketOverdue) params.set("overdue", "true");
  if (state.ticketMine) params.set("mine", "true");
  const query = params.toString() ? `?${params.toString()}` : "";
  const tickets = await api(`/tickets${query}`);

  if (tickets.length === 0) {
    list.innerHTML = `<div class="empty-state">${tx("ticket.none")}</div>`;
    return;
  }

  tickets.forEach((t) => list.appendChild(renderTicketCard(t)));
}

function isOverdue(t) {
  return !!t.dueDate && t.status !== "erledigt" && new Date(t.dueDate).getTime() < Date.now();
}

function formatDueDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(currentLocale());
}

function renderTicketCard(t) {
  const card = document.createElement("div");
  card.className = `ticket-card status-${t.status}`;
  card.onclick = () => openTicketDetail(t);
  card.innerHTML = `
    <div class="card-top">
      <div>
        <div class="card-room">${t.propertyCode} · ${escapeHtml(t.room)}</div>
        <div class="card-meta">${formatDate(t.createdAt)} · ${tx("ticket.reportedBy", { name: escapeHtml(t.reportedBy.name) })}</div>
      </div>
      ${t.status === "in_arbeit" ? '<span class="pulse-dot"></span>' : ""}
    </div>
    <div class="card-desc">${escapeHtml(t.description)}</div>
    <div class="badge-row">
      <span class="badge badge-status-${t.status}">${statusLabel(t.status)}</span>
      <span class="badge badge-cat">${catLabel(t.category)}</span>
      ${t.priority === "dringend" ? `<span class="badge badge-urgent">${tx("prio.dringend")}</span>` : ""}
      ${isOverdue(t) ? `<span class="badge badge-overdue">${tx("ticket.overdueOn", { date: formatDueDate(t.dueDate) })}</span>` : (t.dueDate ? `<span class="badge badge-cat">${tx("ticket.dueOn", { date: formatDueDate(t.dueDate) })}</span>` : "")}
      ${t.assignedTo ? `<span class="badge badge-assigned">${escapeHtml(t.assignedTo.name)}</span>` : ""}
    </div>
  `;
  return card;
}

function assigneeOptions(list) {
  return `<option value="">${tx("assign.nobody")}</option>` +
    list.map((u) => `<option value="${u.id}">${escapeHtml(u.name)}</option>`).join("");
}

async function fetchAssignable(property) {
  if (!property) return [];
  try {
    return await api(`/users/assignable?property=${encodeURIComponent(property)}`);
  } catch {
    return [];
  }
}

async function openTicketForm() {
  const propsOptions = state.properties.map((p) => `<option value="${p.code}" ${p.code === state.selectedProperty ? "selected" : ""}>${p.code} – ${p.name}</option>`).join("");
  const defaultProperty = state.selectedProperty || (state.properties[0] && state.properties[0].code);
  const assignable = await fetchAssignable(defaultProperty);

  openModal(`
    <button class="close-x" data-close>&times;</button>
    <h3>${tx("ticket.newTitle")}</h3>
    <form id="ticket-form">
      <label>${tx("form.property")}
        <select name="propertyCode" id="ticket-form-property">${propsOptions}</select>
      </label>
      <label>${tx("form.room")}
        <input type="text" name="room" placeholder="${tx("form.roomPh")}" required />
      </label>
      <label>${tx("form.category")}
        <select name="category">
          ${CATEGORY_KEYS.map((k) => `<option value="${k}">${catLabel(k)}</option>`).join("")}
        </select>
      </label>
      <label>${tx("form.description")}
        <textarea name="description" placeholder="${tx("form.descriptionPh")}" required></textarea>
      </label>
      <label>${tx("form.photoOpt")}
        <input type="file" name="photo" accept="image/*" />
      </label>
      <label>${tx("form.dueOpt")}
        <input type="date" name="dueDate" />
      </label>
      <label>${tx("form.assignOpt")}
        <select name="assignedTo" id="ticket-form-assignee">${assigneeOptions(assignable)}</select>
      </label>
      <div class="toggle-row">
        <label><input type="radio" name="priority" value="normal" checked /><span>${tx("prio.normal")}</span></label>
        <label><input type="radio" name="priority" value="dringend" /><span>${tx("prio.dringend")}</span></label>
      </div>
      <p id="ticket-form-error" class="error-text" hidden></p>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" data-close>${tx("btn.cancel")}</button>
        <button type="submit" class="btn-primary">${tx("btn.create")}</button>
      </div>
    </form>
  `);

  document.getElementById("ticket-form-property").addEventListener("change", async (e) => {
    const list = await fetchAssignable(e.target.value);
    document.getElementById("ticket-form-assignee").innerHTML = assigneeOptions(list);
  });

  document.getElementById("ticket-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const errEl = document.getElementById("ticket-form-error");
    const fd = new FormData(form);
    const photoFile = fd.get("photo");
    let photo = null;
    const submitBtn = form.querySelector('button[type="submit"]');
    try {
      if (photoFile && photoFile.size > 0) {
        submitBtn.disabled = true;
        submitBtn.textContent = tx("photo.processing");
        photo = await resizeImage(photoFile);
        submitBtn.textContent = tx("btn.create");
      }
      const body = {
        propertyCode: fd.get("propertyCode"),
        room: fd.get("room"),
        category: fd.get("category"),
        description: fd.get("description"),
        priority: fd.get("priority"),
        photo,
        dueDate: fd.get("dueDate") || undefined,
        assignedTo: fd.get("assignedTo") || undefined,
      };
      await api("/tickets", { method: "POST", body });
      closeModal();
      renderTab();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = tx("btn.create");
    }
  });
}

async function openTicketDetail(t) {
  // Die Liste liefert weder Fotos noch den vollen Notiz-Text (Performance).
  // Beim Öffnen der Detailansicht wird der komplette Auftrag nachgeladen.
  if (t.notes === undefined) {
    try {
      t = await api(`/tickets/${t.id}`);
    } catch (err) {
      // ignore – zeigt Detail dann eben mit den vorhandenen (ggf. unvollständigen) Daten
    }
  }
  const notes = t.notes || [];
  openModal(`
    <button class="close-x" data-close>&times;</button>
    <h3>${t.propertyCode} · ${escapeHtml(t.room)}</h3>
    <div class="badge-row" style="margin-bottom:10px;">
      <span class="badge badge-status-${t.status}">${statusLabel(t.status)}</span>
      <span class="badge badge-cat">${catLabel(t.category)}</span>
      ${t.priority === "dringend" ? `<span class="badge badge-urgent">${tx("prio.dringend")}</span>` : ""}
      ${isOverdue(t) ? `<span class="badge badge-overdue">${tx("ticket.overdueOn", { date: formatDueDate(t.dueDate) })}</span>` : (t.dueDate ? `<span class="badge badge-cat">${tx("ticket.dueOn", { date: formatDueDate(t.dueDate) })}</span>` : "")}
      ${t.assignedTo ? `<span class="badge badge-assigned">${escapeHtml(t.assignedTo.name)}</span>` : ""}
    </div>
    <p>${escapeHtml(t.description)}</p>
    ${t.photo ? `<img src="${t.photo}" style="width:100%;border-radius:8px;margin-bottom:10px;" />` : ""}
    <p class="card-meta">${tx("ticket.reportedByOn", { name: escapeHtml(t.reportedBy.name), date: formatDate(t.createdAt) })}</p>
    ${t.startedAt ? `<p class="card-meta">${tx("ticket.started", { date: formatDate(t.startedAt) })}</p>` : ""}
    ${t.completedAt ? `<p class="card-meta">${tx("ticket.completed", { date: formatDate(t.completedAt) })}</p>` : ""}
    ${t.completionNote ? `<p class="card-desc">${tx("ticket.note", { text: escapeHtml(t.completionNote) })}</p>` : ""}
    ${notes.length ? `
      <div style="margin-top:14px; display:flex; flex-direction:column; gap:10px;">
        <strong style="font-size:13px;">${tx("ticket.progress")}</strong>
        ${notes.map((n) => `
          <div style="border:1px solid var(--border, #ddd); border-radius:8px; padding:8px;">
            ${n.text ? `<p style="margin:0 0 6px;">${escapeHtml(n.text)}</p>` : ""}
            ${n.photo ? `<img src="${n.photo}" style="width:100%;border-radius:8px;margin-bottom:6px;" />` : ""}
            <p class="card-meta" style="margin:0;">${escapeHtml(n.by.name)} · ${formatDate(n.createdAt)}</p>
          </div>
        `).join("")}
      </div>
    ` : ""}
    <div id="ticket-actions" style="margin-top:14px; display:flex; flex-direction:column; gap:8px;"></div>
  `);

  const actions = document.getElementById("ticket-actions");
  if (t.status !== "erledigt") {
    actions.appendChild(actionButton(tx("ticket.changeDueAssign"), "btn-secondary", () => {
      openTicketAssignForm(t);
    }));
  }
  if (t.status === "offen") {
    actions.appendChild(actionButton(tx("ticket.markInProgress"), "btn-primary", async () => {
      await api(`/tickets/${t.id}/status`, { method: "PATCH", body: { status: "in_arbeit" } });
      closeModal(); renderTab();
    }));
  }
  if (t.status === "in_arbeit") {
    actions.appendChild(actionButton(tx("ticket.addNote"), "btn-secondary", () => {
      openTicketNoteForm(t);
    }));
    actions.appendChild(actionButton(tx("ticket.markDone"), "btn-primary", async () => {
      const note = prompt(tx("ticket.completionPrompt")) || undefined;
      await api(`/tickets/${t.id}/status`, { method: "PATCH", body: { status: "erledigt", completionNote: note } });
      closeModal(); renderTab();
    }));
  }
  if (state.user.role === "admin") {
    actions.appendChild(actionButton(tx("ticket.delete"), "btn-secondary", async () => {
      if (!confirm(tx("ticket.confirmDelete"))) return;
      await api(`/tickets/${t.id}`, { method: "DELETE" });
      closeModal(); renderTab();
    }));
  }
}

// Foto/Kommentar während der Bearbeitung nachtragen (nur solange "in Arbeit").
function openTicketNoteForm(t) {
  openModal(`
    <button class="close-x" data-close>&times;</button>
    <h3>${tx("note.title")}</h3>
    <form id="ticket-note-form">
      <label>${tx("note.commentOpt")}
        <textarea name="text" placeholder="${tx("note.commentPh")}"></textarea>
      </label>
      <label>${tx("form.photoOpt")}
        <input type="file" name="photo" accept="image/*" />
      </label>
      <p id="ticket-note-form-error" class="error-text" hidden></p>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" data-close>${tx("btn.cancel")}</button>
        <button type="submit" class="btn-primary">${tx("btn.add")}</button>
      </div>
    </form>
  `);

  document.getElementById("ticket-note-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const errEl = document.getElementById("ticket-note-form-error");
    const fd = new FormData(form);
    const text = fd.get("text")?.trim() || undefined;
    const photoFile = fd.get("photo");
    let photo;
    const submitBtn = form.querySelector('button[type="submit"]');
    if (!text && (!photoFile || photoFile.size === 0)) {
      errEl.textContent = tx("note.needOne");
      errEl.hidden = false;
      return;
    }
    try {
      if (photoFile && photoFile.size > 0) {
        submitBtn.disabled = true;
        submitBtn.textContent = tx("photo.processing");
        photo = await resizeImage(photoFile);
        submitBtn.textContent = tx("btn.add");
      }
      await api(`/tickets/${t.id}/notes`, { method: "POST", body: { text, photo } });
      closeModal();
      renderTab();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = tx("btn.add");
    }
  });
}

// Frist ("Zu erledigen bis") und Zuweisung an einen Hausmeister nachträglich
// ändern.
async function openTicketAssignForm(t) {
  const assignable = await fetchAssignable(t.propertyCode);
  const dueValue = t.dueDate ? new Date(t.dueDate).toISOString().slice(0, 10) : "";

  openModal(`
    <button class="close-x" data-close>&times;</button>
    <h3>${tx("ticket.changeDueAssign")}</h3>
    <form id="ticket-assign-form">
      <label>${tx("form.dueOpt")}
        <input type="date" name="dueDate" value="${dueValue}" />
      </label>
      <label>${tx("form.assignOpt")}
        <select name="assignedTo">${assigneeOptions(assignable)}</select>
      </label>
      <p id="ticket-assign-form-error" class="error-text" hidden></p>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" data-close>${tx("btn.cancel")}</button>
        <button type="submit" class="btn-primary">${tx("btn.save")}</button>
      </div>
    </form>
  `);

  const select = document.querySelector('#ticket-assign-form select[name="assignedTo"]');
  if (t.assignedTo) select.value = String(t.assignedTo.userId);

  document.getElementById("ticket-assign-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const errEl = document.getElementById("ticket-assign-form-error");
    const fd = new FormData(form);
    try {
      await api(`/tickets/${t.id}`, {
        method: "PATCH",
        body: {
          dueDate: fd.get("dueDate") || null,
          assignedTo: fd.get("assignedTo") ? Number(fd.get("assignedTo")) : null,
        },
      });
      closeModal();
      renderTab();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
}

// ---------- Außer Betrieb (intern, keine Apaleo-Anbindung) ----------
async function renderOooTab(main) {
  const header = document.createElement("div");
  header.className = "section-header";
  header.innerHTML = `<h2>${tx("tab.ooo")}</h2>`;
  const addBtn = document.createElement("button");
  addBtn.className = "fab-add";
  addBtn.textContent = tx("ooo.add");
  addBtn.onclick = openOooForm;
  header.appendChild(addBtn);
  main.appendChild(header);

  const note = document.createElement("p");
  note.className = "card-meta";
  note.style.marginBottom = "12px";
  note.textContent = tx("ooo.hint");
  main.appendChild(note);

  const list = document.createElement("div");
  list.className = "card-list";
  main.appendChild(list);

  const query = state.selectedProperty ? `?property=${state.selectedProperty}&active=true` : "?active=true";
  const entries = await api(`/outoforder${query}`);

  if (entries.length === 0) {
    list.innerHTML = `<div class="empty-state">${tx("ooo.none")}</div>`;
    return;
  }

  entries.forEach((e) => {
    const card = document.createElement("div");
    card.className = "ooo-card";
    card.innerHTML = `
      <div class="card-top">
        <div>
          <div class="card-room">${e.propertyCode} · ${escapeHtml(e.room)}</div>
          <div class="card-meta">${tx("ticket.reportedByOn", { name: escapeHtml(e.createdBy.name), date: formatDate(e.createdAt) })}</div>
        </div>
      </div>
      <div class="card-desc">${escapeHtml(e.reason)}</div>
      ${e.expectedEnd ? `<div class="card-meta">${tx("ooo.expectedUntil", { date: escapeHtml(formatDueDate(e.expectedEnd)) })}</div>` : ""}
    `;
    const resolveBtn = actionButton(tx("ooo.resolve"), "btn-secondary", async () => {
      await api(`/outoforder/${e.id}/resolve`, { method: "PATCH" });
      renderTab();
    });
    resolveBtn.style.marginTop = "10px";
    card.appendChild(resolveBtn);
    list.appendChild(card);
  });
}

function openOooForm() {
  const propsOptions = state.properties.map((p) => `<option value="${p.code}" ${p.code === state.selectedProperty ? "selected" : ""}>${p.code} – ${p.name}</option>`).join("");
  openModal(`
    <button class="close-x" data-close>&times;</button>
    <h3>${tx("ooo.title")}</h3>
    <form id="ooo-form">
      <label>${tx("form.property")}
        <select name="propertyCode">${propsOptions}</select>
      </label>
      <label>${tx("form.room")}
        <input type="text" name="room" required />
      </label>
      <label>${tx("ooo.reason")}
        <textarea name="reason" placeholder="${tx("ooo.reasonPh")}" required></textarea>
      </label>
      <label>${tx("ooo.expectedEndOpt")}
        <input type="date" name="expectedEnd" />
      </label>
      <p id="ooo-form-error" class="error-text" hidden></p>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" data-close>${tx("btn.cancel")}</button>
        <button type="submit" class="btn-primary">${tx("ooo.submit")}</button>
      </div>
    </form>
  `);

  document.getElementById("ooo-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const errEl = document.getElementById("ooo-form-error");
    try {
      await api("/outoforder", {
        method: "POST",
        body: {
          propertyCode: fd.get("propertyCode"),
          room: fd.get("room"),
          reason: fd.get("reason"),
          expectedEnd: fd.get("expectedEnd") || null,
        },
      });
      closeModal();
      renderTab();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
}

// ---------- Statistik (Admin) ----------
async function renderStatsTab(main) {
  main.innerHTML = `<div class="section-header"><h2>${tx("tab.stats")}</h2></div>`;
  const tickets = await api("/tickets");
  const relevant = state.selectedProperty ? tickets.filter((t) => t.propertyCode === state.selectedProperty) : tickets;

  const open = relevant.filter((t) => t.status === "offen").length;
  const inProgress = relevant.filter((t) => t.status === "in_arbeit").length;
  const done = relevant.filter((t) => t.status === "erledigt");
  const avgMinutes = done.length
    ? Math.round(done.reduce((sum, t) => {
        if (!t.startedAt || !t.completedAt) return sum;
        return sum + (new Date(t.completedAt) - new Date(t.startedAt)) / 60000;
      }, 0) / done.length)
    : null;

  const grid = document.createElement("div");
  grid.className = "stat-grid";
  grid.innerHTML = `
    <div class="stat-box"><div class="stat-num">${open}</div><div class="stat-label">${statusLabel("offen")}</div></div>
    <div class="stat-box"><div class="stat-num">${inProgress}</div><div class="stat-label">${statusLabel("in_arbeit")}</div></div>
    <div class="stat-box"><div class="stat-num">${done.length}</div><div class="stat-label">${tx("stats.doneTotal")}</div></div>
    <div class="stat-box"><div class="stat-num">${avgMinutes !== null ? avgMinutes + " min" : "–"}</div><div class="stat-label">${tx("stats.avgTime")}</div></div>
  `;
  main.appendChild(grid);

  const byCategory = {};
  relevant.forEach((t) => { byCategory[t.category] = (byCategory[t.category] || 0) + 1; });
  const catList = document.createElement("div");
  catList.className = "card-list";
  catList.innerHTML = `<h3 style="font-size:15px;color:var(--petrol);margin-bottom:6px;">${tx("stats.byCategory")}</h3>`;
  Object.entries(byCategory).forEach(([cat, count]) => {
    const row = document.createElement("div");
    row.className = "ticket-card";
    row.style.cursor = "default";
    row.innerHTML = `<div class="card-top"><span>${catLabel(cat)}</span><strong>${count}</strong></div>`;
    catList.appendChild(row);
  });
  main.appendChild(catList);
}

// ---------- Benutzer (Admin) ----------
async function renderUsersTab(main) {
  const header = document.createElement("div");
  header.className = "section-header";
  header.innerHTML = `<h2>${tx("tab.users")}</h2>`;
  const addBtn = document.createElement("button");
  addBtn.className = "fab-add";
  addBtn.textContent = tx("user.add");
  addBtn.onclick = () => openUserForm();
  header.appendChild(addBtn);
  main.appendChild(header);

  const list = document.createElement("div");
  list.className = "card-list";
  main.appendChild(list);

  const users = await api("/users");
  users.forEach((u) => {
    const card = document.createElement("div");
    card.className = "user-card";
    card.innerHTML = `
      <div class="card-top">
        <div>
          <div class="card-room">${escapeHtml(u.name)} <span class="card-meta">(${escapeHtml(u.username)})</span></div>
          <div class="card-meta">${roleLabel(u.role)} · ${u.properties.join(", ") || tx("user.noProperties")}${u.language ? ` · ${LANGS[u.language]?.short || u.language}` : ""}</div>
        </div>
      </div>
    `;
    card.onclick = () => openUserForm(u);
    list.appendChild(card);
  });
}

function openUserForm(existing) {
  const propsCheckboxes = state.properties.map((p) => `
    <label style="flex-direction:row; align-items:center; gap:8px;">
      <input type="checkbox" name="properties" value="${p.code}" ${existing?.properties?.includes(p.code) ? "checked" : ""} />
      <span style="font-weight:400;">${p.code} – ${p.name}</span>
    </label>
  `).join("");

  openModal(`
    <button class="close-x" data-close>&times;</button>
    <h3>${existing ? tx("user.editTitle") : tx("user.newTitle")}</h3>
    <form id="user-form">
      <label>${tx("login.username")}
        <input type="text" name="username" value="${existing?.username || ""}" ${existing ? "disabled" : ""} required />
      </label>
      <label>${tx("user.name")}
        <input type="text" name="name" value="${existing?.name || ""}" required />
      </label>
      <label>${tx("login.password")} ${existing ? tx("user.passwordKeep") : ""}
        <input type="password" name="password" ${existing ? "" : "required"} />
      </label>
      <label>${tx("user.role")}
        <select name="role">
          <option value="hausmeister" ${existing?.role === "hausmeister" ? "selected" : ""}>${roleLabel("hausmeister")}</option>
          <option value="frontoffice" ${existing?.role === "frontoffice" ? "selected" : ""}>${roleLabel("frontoffice")}</option>
          <option value="admin" ${existing?.role === "admin" ? "selected" : ""}>${roleLabel("admin")}</option>
        </select>
      </label>
      <label>${tx("user.language")}
        <select name="language">
          <option value="">${tx("user.languageAuto")}</option>
          ${Object.entries(LANGS).map(([code, l]) => `<option value="${code}" ${existing?.language === code ? "selected" : ""}>${l.label}</option>`).join("")}
        </select>
      </label>
      <div>${propsCheckboxes}</div>
      <p id="user-form-error" class="error-text" hidden></p>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" data-close>${tx("btn.cancel")}</button>
        <button type="submit" class="btn-primary">${existing ? tx("btn.save") : tx("btn.create")}</button>
      </div>
      ${existing ? `<button type="button" id="delete-user-btn" class="btn-secondary" style="margin-top:8px; border-color:var(--red-strong); color:var(--red-strong);">${tx("user.delete")}</button>` : ""}
    </form>
  `);

  document.getElementById("user-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const errEl = document.getElementById("user-form-error");
    const properties = fd.getAll("properties");
    try {
      if (existing) {
        const body = { name: fd.get("name"), role: fd.get("role"), properties, language: fd.get("language") || null };
        if (fd.get("password")) body.password = fd.get("password");
        await api(`/users/${existing.id}`, { method: "PUT", body });
      } else {
        await api("/users", {
          method: "POST",
          body: { username: fd.get("username"), password: fd.get("password"), name: fd.get("name"), role: fd.get("role"), properties, language: fd.get("language") || null },
        });
      }
      closeModal();
      renderTab();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });

  if (existing) {
    document.getElementById("delete-user-btn").addEventListener("click", async () => {
      const errEl = document.getElementById("user-form-error");
      if (!confirm(tx("user.confirmDelete", { name: existing.name }))) return;
      try {
        await api(`/users/${existing.id}`, { method: "DELETE" });
        closeModal();
        renderTab();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });
  }
}

// ---------- Modal helpers ----------
function openModal(html) {
  const backdrop = document.getElementById("modal-backdrop");
  const modal = document.getElementById("modal");
  modal.style.position = "relative";
  modal.innerHTML = html;
  backdrop.hidden = false;
  modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
}
function closeModal() {
  document.getElementById("modal-backdrop").hidden = true;
}
document.getElementById("modal-backdrop").addEventListener("click", (e) => {
  if (e.target.id === "modal-backdrop") closeModal();
});

function actionButton(label, cls, onClick) {
  const btn = document.createElement("button");
  btn.className = cls;
  btn.textContent = label;
  btn.onclick = onClick;
  return btn;
}

// ---------- Utils ----------
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(currentLocale()) + " " + d.toLocaleTimeString(currentLocale(), { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Handyfotos sind oft 3-10MB groß – als Base64 unkomprimiert hochgeladen
// sprengt das schnell das Request-Limit der API (und macht jede einzelne
// Aufträge-Liste riesig und langsam). Deshalb hier vor dem Hochladen auf
// max. 1280px Kantenlänge verkleinern und als JPEG mit Qualität 0.7
// komprimieren – das reicht für die Vorschau im Auftrag völlig aus und
// landet meist deutlich unter 300KB.
function resizeImage(file, maxDim = 1280, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ---------- Sprache umschalten (Login + Header) ----------
function setupLangSelect(sel, short) {
  sel.innerHTML = Object.entries(LANGS)
    .map(([code, l]) => `<option value="${code}">${short ? l.short : l.label}</option>`)
    .join("");
  sel.value = currentLang;
  sel.addEventListener("change", () => {
    setLang(sel.value);
    // App neu zeichnen, damit Tabs, Listen und Badges die neue Sprache zeigen.
    if (state.user && !document.getElementById("app-screen").hidden) {
      closeModal();
      document.getElementById("user-role").textContent = roleLabel(state.user.role);
      renderTabBar();
      renderTab();
    }
  });
}
setupLangSelect(document.getElementById("login-lang"), false);
setupLangSelect(document.getElementById("header-lang"), true);
applyStaticTranslations();

init();
