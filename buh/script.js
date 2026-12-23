const panels = document.querySelector('.panels');
const search = document.querySelector('#search');
const tabs = document.querySelectorAll('.tabs button');

let currentTab = 'games';

function make(tag, className, text) {
	const el = document.createElement(tag);
	if (className) el.className = className;
	if (text) el.textContent = text;
	return el;
}

function createPanel(id, game) {
	const panel = make('article', 'panel');
	panel.setAttribute('aria-label', game.name);
	const inner = make('div', 'inner-panel');

	const img = make('img', 'panel-img');
	img.alt = '';
	img.onerror = () => {
		img.onerror = null;
		img.src = '/buh/_img/placeholder.png';
	};
	img.src = `/buh/_img/gameicos/${id}.png`;

	const warnings = [];
	if (game.data['ai-disclosure']) warnings.push('AI');
	if (game.data.photosensitivity) warnings.push('PHOTOSENSITIVITY');

	const footer = make('div', 'panel-footer');
	const warning = make('p', 'warning', warnings.length ? `CONTAINS: ${warnings.join(', ')}` : '');
	const open = make('a', 'open', 'open ▷');
	open.href = game.data.redirect;
	panel.dataset.tab = game.tab || 'games';
	footer.append(warning, open);

	inner.append(
		img,
		make('h2', '', game.name),
		make('p', 'author', `by: ${game.author}`),
		make('p', '', game.description),
		footer
	);
	panel.append(inner);
	return panel;
}

async function getJSON(url) {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`${url}: ${response.status}`);
	return response.json();
}

async function load() {
	const ids = await getJSON('/buh/_data/index.json');
	const results = await Promise.allSettled(
		ids.map(async id => createPanel(id, await getJSON(`/buh/_data/${id}.json`)))
	);

	panels.replaceChildren();
	for (const result of results) {
		if (result.status === 'fulfilled') panels.append(result.value);
		else console.error(result.reason); // one broken file won't break the rest
	}
}

search.addEventListener('input', () => {
	const query = search.value.toLowerCase();
	for (const panel of panels.children) {
		panel.style.display = panel.textContent.toLowerCase().includes(query) ? '' : 'none';
	}
});

function filterPanels() {
	const query = search.value.toLowerCase();
	for (const panel of panels.children) {
		const matches = panel.dataset.tab === currentTab
			&& panel.textContent.toLowerCase().includes(query);
		panel.style.display = matches ? '' : 'none';
	}
}

for (const button of tabs) {
	button.addEventListener('click', () => {
		currentTab = button.dataset.tab;
		tabs.forEach(b => b.classList.toggle('active', b === button));
		filterPanels();
	});
}

search.addEventListener('input', filterPanels);

load().then(filterPanels).catch(console.error);
