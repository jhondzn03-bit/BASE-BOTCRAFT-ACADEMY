const $ = (selector) => document.querySelector(selector);

const state = {
  commands: [],
  categories: [],
  category: 'all',
  query: '',
  uptimeBase: 0,
  uptimeAt: Date.now(),
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatUptime = (seconds = 0) => {
  const total = Math.max(0, Math.floor(seconds));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (days) return `${days}d ${hours}h`;
  if (hours) return `${hours}h ${minutes}m`;
  if (minutes) return `${minutes}m ${secs}s`;
  return `${secs}s`;
};

const currentUptime = () =>
  state.uptimeBase + Math.floor((Date.now() - state.uptimeAt) / 1000);

function showToast(message) {
  let toast = $('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 1800);
}

async function copyCommand(command) {
  const text = command.usage || `.${command.name}`;
  try {
    await navigator.clipboard.writeText(text);
    showToast(`Copiado: ${text}`);
  } catch {
    showToast(text);
  }
}

function renderStatus(status) {
  $('#statCommands').textContent = status.commands;
  $('#statCategories').textContent = status.categories;
  $('#statUptime').textContent = formatUptime(status.uptimeSeconds);
  $('#statSession').textContent = status.mainSession ? 'Vinculada' : 'Pendiente';
  $('#statSession').classList.toggle('ok', status.mainSession);

  $('#statusName').textContent = status.name;
  $('#statusVersion').textContent = status.version;
  $('#statusNode').textContent = status.node;
  $('#statusPrefix').textContent = status.prefix;
  $('#statusUptime').textContent = formatUptime(status.uptimeSeconds);
  $('#statusApi').textContent = status.apiLabel || 'En línea';

  state.uptimeBase = status.uptimeSeconds || 0;
  state.uptimeAt = Date.now();

  const repoLink = $('#repoLink');
  if (status.repoUrl) {
    repoLink.href = status.repoUrl;
    repoLink.hidden = false;
  } else {
    repoLink.hidden = true;
  }

  document.title = `${status.name} · ${status.developer}`;
}

function renderCategories() {
  const container = $('#categoryChips');
  const options = [
    { key: 'all', label: 'Todos', count: state.commands.length },
    ...state.categories.map((category) => ({
      key: category.key,
      label: `${category.emoji} ${category.title}`,
      count: category.commands.length,
    })),
  ];
  container.innerHTML = options
    .map(
      (option) =>
        `<button class="chip ${option.key === state.category ? 'active' : ''}" type="button" data-category="${escapeHtml(option.key)}">` +
        `${escapeHtml(option.label)} <span class="chip-count">${option.count}</span></button>`,
    )
    .join('');
}

function filteredCommands() {
  const query = state.query.trim().toLowerCase();
  return state.commands.filter((command) => {
    if (state.category !== 'all' && command.category !== state.category) return false;
    if (!query) return true;
    return [command.name, command.category, command.desc, command.usage, ...(command.aliases || [])]
      .join(' ')
      .toLowerCase()
      .includes(query);
  });
}

function renderCommands() {
  const grid = $('#commandGrid');
  const empty = $('#commandEmpty');
  const commands = filteredCommands();
  empty.hidden = commands.length > 0;
  grid.innerHTML = commands
    .map((command) => {
      const badges = (command.badges || [])
        .map((badge) => `<span class="badge">${escapeHtml(badge)}</span>`)
        .join('');
      return `<article class="command-card" tabindex="0" role="button" data-command="${escapeHtml(command.name)}" aria-label="Copiar uso de ${escapeHtml(command.name)}">
        <div class="command-top">
          <h3 class="command-name">.${escapeHtml(command.name)}</h3>
          <div class="badges">${badges}</div>
        </div>
        <p class="command-desc">${escapeHtml(command.desc || 'Sin descripción')}</p>
        <p class="command-usage">${escapeHtml(command.usage || `.${command.name}`)}</p>
      </article>`;
    })
    .join('');

  grid.querySelectorAll('.command-card').forEach((card) => {
    const command = state.commands.find((item) => item.name === card.dataset.command);
    const activate = () => command && copyCommand(command);
    card.addEventListener('click', activate);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activate();
      }
    });
  });
}

async function load() {
  if (window.BOTCRAFT_DATA) {
    const data = window.BOTCRAFT_DATA;
    state.commands = data.commands;
    state.categories = data.categories;
    renderStatus(data.status);
    renderCategories();
    renderCommands();
    document.documentElement.dataset.ready = 'true';
    return;
  }
  try {
    const [statusResponse, commandsResponse] = await Promise.all([
      fetch('/api/status'),
      fetch('/api/commands'),
    ]);
    if (!statusResponse.ok || !commandsResponse.ok) throw new Error('API no disponible');
    const status = await statusResponse.json();
    const data = await commandsResponse.json();
    state.commands = data.commands;
    state.categories = data.categories;
    renderStatus(status);
    renderCategories();
    renderCommands();
    document.documentElement.dataset.ready = 'true';
  } catch (error) {
    $('#statusApi').textContent = 'Sin conexión';
    $('#statusApi').classList.remove('ok');
    $('#commandGrid').innerHTML =
      '<p class="loading">No se pudo cargar el panel. Ejecuta <code>npm run web</code>.</p>';
    console.error(error);
  }
}

$('#commandSearch')?.addEventListener('input', (event) => {
  state.query = event.target.value;
  renderCommands();
});

$('#categoryChips')?.addEventListener('click', (event) => {
  const chip = event.target.closest('[data-category]');
  if (!chip) return;
  state.category = chip.dataset.category;
  renderCategories();
  renderCommands();
});

$('.nav-toggle')?.addEventListener('click', (event) => {
  const button = event.currentTarget;
  const nav = $('#main-nav');
  const open = nav.classList.toggle('open');
  button.setAttribute('aria-expanded', String(open));
});

$('#footerYear').textContent = String(new Date().getFullYear());

setInterval(() => {
  $('#statUptime').textContent = formatUptime(currentUptime());
  $('#statusUptime').textContent = formatUptime(currentUptime());
}, 1000);

load();
