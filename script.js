const lines = [
    {
        id: '101',
        name: 'Terminal Central – Bairro Norte',
        vehicles: [
            {
                id: '101-A',
                n: 18,
                cap: 60,
                eta: 6
            },
            {
                id: '101-B',
                n: 48,
                cap: 60,
                eta: 14
            },
            {
                id: '101-C',
                n: 32,
                cap: 60,
                eta: 22
            }
        ]
    },
    {
        id: '205',
        name: 'Estação Sul – Universidade',
        vehicles: [
            {
                id: '205-A',
                n: 35,
                cap: 40,
                eta: 4
            },
            {
                id: '205-B',
                n: 12,
                cap: 40,
                eta: 16
            }
        ]
    },
    {
        id: '310',
        name: 'Terminal Leste – Centro',
        vehicles: [
            {
                id: '310-A',
                n: 27,
                cap: 55,
                eta: 9
            },
            {
                id: '310-B',
                n: 39,
                cap: 55,
                eta: 18
            }
        ]
    }
];
const stops = [
    {
        name: 'Terminal Central',
        usage: 92
    },
    {
        name: 'Praça da Cidade',
        usage: 68
    },
    {
        name: 'Universidade',
        usage: 81
    },
    {
        name: 'Estação Sul',
        usage: 46
    }
];
let page = 'home', selected = null, filter = 'all', query = '', updated = new Date(), saved = {};
try {
    saved = JSON.parse(localStorage.getItem('simob') || '{}');
}
catch { }
let favorites = saved.favorites || [], profile = saved.profile || {
    name: '',
    email: ''
};
const $ = s => document.querySelector(s), screen = $('#screen');
const esc = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

function save() {
    try {
        localStorage.setItem('simob', JSON.stringify({
            favorites,
            profile
        }));
    }
    catch { }
}

function pct(v) {
    return Math.round(v.n / v.cap * 100);
}

function level(v) {
    let p = pct(v);
    return p < 50 ? 'low' : p < 80 ? 'mid' : 'high';
}

function label(v) {
    return {
        low: 'Baixa',
        mid: 'Moderada',
        high: 'Alta'
    }[level(v)];
}

function pointLevel(usage) {
    return usage < 55 ? 'low' : usage < 80 ? 'mid' : 'high';
}

function bar(v) {
    return (`<div class="bar" role="meter" aria-label="Ocupação" aria-valuenow="${pct(v)}" aria-valuemin="0" aria-valuemax="100">` +
        `<span class="${level(v)}" style="width:${pct(v)}%">` +
        `</span>` +
        `</div>`);
}

function lineCard(l) {
    let v = l.vehicles[0];
    return (`<article class="card line-card">` +
        `<div class="row">` +
        `<div>` +
        `<div class="line">Linha ${l.id}</div>` +
        `<div class="sub">${l.name}</div>` +
        `</div>` +
        `<button class="fav" data-fav="${l.id}" aria-label="${favorites.includes(l.id) ? 'Remover' : 'Adicionar'} favorito">${favorites.includes(l.id) ? '★' : '☆'}</button>` +
        `</div>` +
        `<div class="metrics">` +
        `<div class="metric">` +
        `<small>Próximo ônibus</small>` +
        `<strong>${v.eta} min</strong>` +
        `</div>` +
        `<div class="metric">` +
        `<small>Lotação do próximo</small>` +
        `<strong>${pct(v)}%</strong>` +
        `</div>` +
        `<div class="metric">` +
        `<small>Veículos</small>` +
        `<strong>${l.vehicles.length}</strong>` +
        `</div>` +
        `</div>` +
        `<div class="row">` +
        `<span class="chip ${level(v)}">Lotação ${label(v).toLowerCase()}</span>` +
        `<button class="action cta-inline" data-line="${l.id}">Ver ônibus ›</button>` +
        `</div>` +
        `</article>`);
}

function home() {
    screen.innerHTML = (`<div class="section-label">Consulta de transporte</div>` +
        `<h1>Encontre seu ônibus</h1>` +
        `<p>Consulte a lotação antes de embarcar.</p>` +
        `<label for="search">Buscar linha de ônibus</label>` +
        `<input id="search" type="search" placeholder="Número, bairro ou destino" value="${esc(query)}">` +
        `<div class="row">` +
        `<h2>Linhas disponíveis</h2>` +
        `<span class="muted">Dados fictícios</span>` +
        `</div>` +
        `<div id="results">` +
        `</div>`);
    function results() {
        $('#results').innerHTML = lines.filter(l => (l.id + ' ' + l.name).toLowerCase().includes(query.toLowerCase())).map(lineCard).join('') || '<p class="empty">Nenhuma linha encontrada.</p>';
    }
    results();
    $('#search').oninput = e => {
        query = e.target.value;
        results();
    };
}

function details() {
    let l = lines.find(x => x.id === selected);
    screen.innerHTML = (`<button class="back" data-tab="home">‹ Voltar às linhas</button>` +
        `<h1>Linha ${l.id}</h1>` +
        `<p>${l.name}</p>` +
        `<div class="notice">Ocupação e previsão simuladas · ${updated.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
    })}</div>` +
        `<h2>Veículos disponíveis (${l.vehicles.length})</h2>` +
        `<div class="filter">` +
        `<button data-filter="all" class="${filter === 'all' ? 'selected' : ''}">Todos</button>` +
        `<button data-filter="low" class="${filter === 'low' ? 'selected' : ''}">Baixa lotação</button>` +
        `<button data-filter="mid" class="${filter === 'mid' ? 'selected' : ''}">Moderada</button>` +
        `<button data-filter="high" class="${filter === 'high' ? 'selected' : ''}">Alta</button>` +
        `</div>${l.vehicles.filter(v => filter === 'all' || level(v) === filter).map(v => (`<article class="card vehicle-card">` +
        `<div class="row">` +
        `<b>Ônibus ${v.id}</b>` +
        `<span class="chip ${level(v)}">${label(v)}</span>` +
        `</div>` +
        `<div class="row">` +
        `<div>` +
        `<div class="sub">Ocupação atual</div>` +
        `<span class="stat">${pct(v)}%</span>` +
        `</div>` +
        `<div class="eta sub">Chegada estimada<strong>${v.eta} min</strong>` +
        `</div>` +
        `</div>${bar(v)}<div class="row passengers">` +
        `<span class="sub">` +
        `<b>${v.n}/${v.cap}</b> passageiros</span>` +
        `<span class="sub">` +
        `<b>${v.cap - v.n}</b> vagas estimadas</span>` +
        `</div>` +
        `<button class="primary" data-vehicle="${v.id}">Ver detalhes</button>` +
        `</article>`)).join('') || '<p>Nenhum veículo neste filtro.</p>'}<button class="cta-warm refresh" data-refresh="1">Simular atualização de ocupação</button>`);
}

function vehicle(id) {
    let l = lines.find(x => x.id === selected), v = l.vehicles.find(x => x.id === id), free = v.cap - v.n;
    screen.innerHTML = (`<button class="back" data-line="${l.id}">‹ Voltar aos veículos</button>` +
        `<h1>Ônibus ${v.id}</h1>` +
        `<p>Linha ${l.id} · ${l.name}</p>` +
        `<div class="card">` +
        `<span class="chip ${level(v)}">Lotação ${label(v)}</span>` +
        `<div class="stat">${pct(v)}%</div>${bar(v)}<div class="detail-metrics">` +
        `<div class="metric">` +
        `<small>Passageiros / capacidade</small>` +
        `<strong>${v.n}/${v.cap}</strong>` +
        `</div>` +
        `<div class="metric">` +
        `<small>Chegada estimada</small>` +
        `<strong>${v.eta} min</strong>` +
        `</div>` +
        `<div class="metric">` +
        `<small>Vagas estimadas</small>` +
        `<strong>${free}</strong>` +
        `</div>` +
        `</div>` +
        `<p class="muted">Atualizado às ${updated.toLocaleTimeString('pt-BR')} · Simulação</p>` +
        `</div>` +
        `<h2>Trajeto ilustrativo</h2>` +
        `<div class="card trip-card">` +
        `<div class="trip-head">` +
        `<div>` +
        `<strong>Seu trajeto neste momento</strong>` +
        `<p>Visualização inspirada em apps de mobilidade</p>` +
        `</div>` +
        `<span class="trip-badge">Ônibus a ${v.eta} min</span>` +
        `</div>` +
        `<div class="trip-map">` +
        `<svg viewBox="0 0 340 180" role="img" aria-label="Trajeto ilustrativo com origem, ônibus em rota, paradas e destino">` +
        `<rect x="12" y="14" width="316" height="152" rx="18" fill="#f4f5f6"/>` +
        `<path d="M38 132 C80 132, 92 110, 120 108 S180 110, 204 84 S256 42, 304 42" fill="none" stroke="#d7dbe0" stroke-width="20" stroke-linecap="round"/>` +
        `<path d="M38 132 C80 132, 92 110, 120 108 S180 110, 204 84 S256 42, 304 42" fill="none" stroke="#1769ff" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 0"/>` +
        `<circle cx="38" cy="132" r="9" fill="#fff" stroke="#1769ff" stroke-width="4"/>` +
        `<circle cx="126" cy="108" r="7" fill="#fff" stroke="#d4a63d" stroke-width="4"/>` +
        `<circle cx="208" cy="82" r="7" fill="#fff" stroke="#d4a63d" stroke-width="4"/>` +
        `<circle cx="304" cy="42" r="9" fill="#fff" stroke="#303841" stroke-width="4"/>` +
        `<g transform="translate(166 88)">` +
        `<rect x="-16" y="-18" width="32" height="24" rx="7" fill="#303841"/>` +
        `<rect x="-11" y="-13" width="8" height="7" rx="2" fill="#ffffff"/>` +
        `<rect x="3" y="-13" width="8" height="7" rx="2" fill="#ffffff"/>` +
        `<circle cx="-8" cy="8" r="4" fill="#303841"/>` +
        `<circle cx="8" cy="8" r="4" fill="#303841"/>` +
        `<circle cx="-8" cy="8" r="2" fill="#ffffff"/>` +
        `<circle cx="8" cy="8" r="2" fill="#ffffff"/>` +
        `</g>` +
        `<rect x="30" y="98" width="76" height="24" rx="12" fill="#ffffff"/>` +
        `<text x="68" y="114" fill="#1769ff" font-size="11" text-anchor="middle" font-weight="700">Embarque</text>` +
        `<rect x="228" y="18" width="88" height="24" rx="12" fill="#ffffff"/>` +
        `<text x="272" y="34" fill="#303841" font-size="11" text-anchor="middle" font-weight="700">Destino final</text>` +
        `</svg>` +
        `</div>` +
        `<div class="trip-summary">` +
        `<div class="mini">` +
        `<small>Tempo até o embarque</small>` +
        `<strong>${v.eta} min</strong>` +
        `</div>` +
        `<div class="mini">` +
        `<small>Próxima parada</small>` +
        `<strong>Praça da Cidade</strong>` +
        `</div>` +
        `<div class="mini">` +
        `<small>Status</small>` +
        `<strong>Em rota</strong>` +
        `</div>` +
        `</div>` +
        `<div class="trip-steps">` +
        `<div class="trip-step">` +
        `<span class="dot start">` +
        `</span>` +
        `<div>` +
        `<b>Terminal de embarque</b>` +
        `<span>Terminal Central</span>` +
        `<small>Origem da linha ${l.id}</small>` +
        `</div>` +
        `<span class="time">Agora</span>` +
        `</div>` +
        `<div class="trip-step">` +
        `<span class="dot mid">` +
        `</span>` +
        `<div>` +
        `<b>Próxima parada</b>` +
        `<span>Praça da Cidade</span>` +
        `<small>Fluxo intermediário de passageiros</small>` +
        `</div>` +
        `<span class="time">+ ${Math.max(1, Math.round(v.eta / 2))} min</span>` +
        `</div>` +
        `<div class="trip-step">` +
        `<span class="dot mid">` +
        `</span>` +
        `<div>` +
        `<b>Parada seguinte</b>` +
        `<span>Universidade</span>` +
        `<small>Ponto com demanda recorrente</small>` +
        `</div>` +
        `<span class="time">+ ${Math.max(2, Math.round(v.eta / 2) + 4)} min</span>` +
        `</div>` +
        `<div class="trip-step">` +
        `<span class="dot end">` +
        `</span>` +
        `<div>` +
        `<b>Destino da linha</b>` +
        `<span>${l.name.split(' – ')[1] || 'Destino final'}</span>` +
        `<small>Encerramento do trajeto ilustrativo</small>` +
        `</div>` +
        `<span class="time">+ ${v.eta + 10} min</span>` +
        `</div>` +
        `</div>` +
        `</div>`);
}

function render() {
    document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === page || (page === 'details' && b.dataset.tab === 'home')));
    if (page === 'home')
        home();
    if (page === 'details')
        details();
    if (page === 'favorites')
        screen.innerHTML = (`<h1>Seus favoritos</h1>` +
            `<p>Acesse rapidamente suas linhas preferidas.</p>${lines.filter(l => favorites.includes(l.id)).map(lineCard).join('') || '<div class="card empty">Nenhuma linha favoritada.<br><button class="primary" data-tab="home">Explorar linhas</button></div>'}`);
    if (page === 'points')
        screen.innerHTML = (`<h1>Pontos de ônibus</h1>` +
            `<p>Frequência de uso ilustrativa, em embarques e desembarques no período simulado.</p>${stops.map(s => (`<div class="card points-card">` +
            `<div class="row">` +
            `<b>${s.name}</b>` +
            `<strong>${s.usage}</strong>` +
            `</div>` +
            `<p>Nível de ocupação do ponto</p>` +
            `<div class="bar">` +
            `<span class="${pointLevel(s.usage)}" style="width:${s.usage / Math.max(...stops.map(x => x.usage)) * 100}%">` +
            `</span>` +
            `</div>` +
            `<div class="row">` +
            `<span class="sub">${pointLevel(s.usage) === 'low' ? 'Mais livre' : pointLevel(s.usage) === 'mid' ? 'Movimento moderado' : 'Mais lotado'}</span>` +
            `<span class="chip ${pointLevel(s.usage)}">${pointLevel(s.usage) === 'low' ? 'Baixa' : pointLevel(s.usage) === 'mid' ? 'Média' : 'Alta'}</span>` +
            `</div>` +
            `</div>`)).join('')}`);
    if (page === 'profile')
        screen.innerHTML = (`<h1>Seu perfil</h1>` +
            `<p>Cadastro demonstrativo armazenado apenas neste navegador. Não use dados pessoais reais.</p>` +
            `<form id="profileForm">` +
            `<label for="name">Nome</label>` +
            `<input id="name" required value="${esc(profile.name)}">` +
            `<label for="email">E-mail</label>` +
            `<input id="email" type="email" required value="${esc(profile.email)}">` +
            `<button class="primary">Salvar perfil</button>` +
            `<p id="message" role="status">` +
            `</p>` +
            `</form>`);
    if (page === 'profile')
        $('#profileForm').onsubmit = e => {
            e.preventDefault();
            profile = {
                name: $('#name').value,
                email: $('#email').value
            };
            save();
            $('#message').textContent = 'Perfil salvo neste navegador.';
        };
}
document.addEventListener('click', e => {
    let b = e.target.closest('button');
    if (!b)
        return;
    let d = b.dataset;
    if (d.tab) {
        page = d.tab;
        render();
        scrollTo(0, 0);
    }
    if (d.line) {
        selected = d.line;
        filter = 'all';
        page = 'details';
        render();
        scrollTo(0, 0);
    }
    if (d.fav) {
        favorites = favorites.includes(d.fav) ? favorites.filter(x => x !== d.fav) : [
            ...favorites,
            d.fav
        ];
        save();
        render();
    }
    if (d.filter) {
        filter = d.filter;
        render();
    }
    if (d.vehicle) {
        vehicle(d.vehicle);
        scrollTo(0, 0);
    }
    if (d.refresh) {
        lines.find(l => l.id === selected).vehicles.forEach(v => v.n = Math.max(0, Math.min(v.cap, v.n + (Math.floor(Math.random() * 11) - 5))));
        updated = new Date();
        render();
    }
});
render();
