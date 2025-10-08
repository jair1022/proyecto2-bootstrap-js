// CRUD para la API de Todos (versión Bootstrap)
const API_URL = "https://todoapitest.juansegaliz.com/todos"; // minúscula para evitar errores

// Elementos del DOM
const form = document.getElementById("todo-form");
const listEl = document.getElementById("todo-list");
const msgEl = document.getElementById("messages");
const idField = document.getElementById("id");
const titleField = document.getElementById("title");
const descriptionField = document.getElementById("description");
const priorityField = document.getElementById("priority");
const dueAtField = document.getElementById("dueAt");
const searchIdField = document.getElementById("searchId");

// Función para mostrar mensajes
function flash(type, text) {
  if (!msgEl) return;
  const div = document.createElement("div");
  div.className = `msg msg-${type}`;
  div.textContent = text;
  msgEl.prepend(div);
  setTimeout(() => div.remove(), 4000);
}

// Escapar caracteres peligrosos
function escapeHtml(s) {
  return (s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

// Normalizar un registro
function normalize(todo) {
  return {
    id: todo.id ?? "",
    title: todo.title ?? "",
    description: todo.description ?? "",
    priority: todo.priority ?? "",
    dueAt: todo.dueAt ? new Date(todo.dueAt).toLocaleString() : "",
  };
}

// Helper de fetch con control de errores
async function fetchJSON(url, opts = {}, okStatus = [200, 201, 204]) {
  const res = await fetch(url, opts);
  if (!okStatus.includes(res.status)) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText} - ${text}`);
  }
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return null;
  return res.json();
}

// Cargar todos los registros
async function loadAll() {
  try {
    const data = await fetchJSON(API_URL);
    const todos = Array.isArray(data)
      ? data
      : Array.isArray(data.data)
      ? data.data
      : [];
    renderList(todos.map(normalize));
    flash("ok", "📋 Lista cargada correctamente");
  } catch (e) {
    flash("error", "No se pudo listar: " + e.message);
  }
}

// Renderizar tabla
function renderList(todos) {
  listEl.innerHTML = "";
  if (!todos.length) {
    listEl.innerHTML = "<tr><td colspan='6'>Sin registros</td></tr>";
    return;
  }
  for (const t of todos) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${t.id}</td>
      <td>${escapeHtml(t.title)}</td>
      <td>${escapeHtml(t.description)}</td>
      <td>${escapeHtml(String(t.priority))}</td>
      <td>${escapeHtml(t.dueAt)}</td>
      <td>
        <button class="btn btn-sm btn-outline-light me-1" data-act="edit" data-id="${t.id}">Editar</button>
        <button class="btn btn-sm btn-danger" data-act="del" data-id="${t.id}">Borrar</button>
      </td>`;
    listEl.appendChild(tr);
  }
}

// Guardar (crear o actualizar)
form?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const prioridad = priorityField.value.trim().toLowerCase();
  const prioridadNum =
    prioridad === "alta"
      ? 1
      : prioridad === "media"
      ? 2
      : prioridad === "baja"
      ? 3
      : parseInt(prioridad) || 1;

  const payload = {
    title: titleField.value.trim(),
    description: descriptionField.value.trim(),
    priority: prioridadNum,
    dueAt: dueAtField.value ? new Date(dueAtField.value).toISOString() : null,
  };

  if (!payload.title) return flash("warn", "El título es obligatorio");

  try {
    if (idField.value) {
      await fetchJSON(`${API_URL}/${idField.value}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      flash("ok", "✅ Tarea actualizada correctamente");
    } else {
      await fetchJSON(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      flash("ok", "✅ Tarea creada correctamente");
    }

    form.reset();
    idField.value = "";
    loadAll();
  } catch (e) {
    flash("error", "Error guardando: " + e.message);
  }
});

// Editar / Eliminar
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  const id = btn.dataset.id;
  const act = btn.dataset.act;

  if (act === "edit") {
    try {
      const data = await fetchJSON(`${API_URL}/${id}`);
      const todo = data?.data || data;
      const t = normalize(todo);
      idField.value = t.id;
      titleField.value = t.title;
      descriptionField.value = t.description;
      priorityField.value = t.priority;
      dueAtField.value = todo.dueAt
        ? new Date(todo.dueAt).toISOString().slice(0, 16)
        : "";
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      flash("error", "No se pudo cargar el item: " + e.message);
    }
  } else if (act === "del") {
    if (!confirm("¿Borrar este item?")) return;
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      flash("ok", "🗑️ Eliminado correctamente");
      loadAll();
    } catch (e) {
      flash("error", "No se pudo borrar: " + e.message);
    }
  }
});

// Buscar por ID
document.getElementById("btn-search")?.addEventListener("click", async () => {
  const id = searchIdField.value.trim();
  if (!id) return flash("warn", "Ingresa un ID para consultar");
  try {
    const data = await fetchJSON(`${API_URL}/${id}`);
    const todo = data?.data || data;
    if (todo && todo.id) {
      renderList([normalize(todo)]);
      flash("ok", "🔍 Resultado encontrado");
    } else {
      renderList([]);
      flash("warn", "No encontrado");
    }
  } catch {
    renderList([]);
    flash("error", "No encontrado o error en la API");
  }
});

// Ver todos
document.getElementById("btn-all")?.addEventListener("click", loadAll);

// Cargar al inicio
loadAll();
