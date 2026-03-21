const typeColors = {
  normal:'#A8A878',fire:'#F08030',water:'#6890F0',electric:'#F8D030',
  grass:'#78C850',ice:'#98D8D8',fighting:'#C03028',poison:'#A040A0',
  ground:'#E0C068',flying:'#A890F0',psychic:'#F85888',bug:'#A8B820',
  rock:'#B8A038',ghost:'#705898',dragon:'#7038F8',dark:'#705848',
  steel:'#B8B8D0',fairy:'#EE99AC'
};

function randomFetch() {
  const ids = [];
  const count = parseInt(document.getElementById('count').value) || 9;
  while(ids.length < count) {
    const r = Math.floor(Math.random() * 150) + 1;
    if(!ids.includes(r)) ids.push(r);
  }
  fetchPokemon(ids);
}

async function fetchPokemon(ids = null) {
  const container = document.getElementById('container');
  const count = Math.min(parseInt(document.getElementById('count').value) || 9, 150);

  container.innerHTML = `
    <div class="loading-state">
      <div class="pokeball-loader"></div>
      <div class="loading-text">Catching them all...</div>
    </div>`;

  try {
    const fetchIds = ids || Array.from({length: count}, (_, i) => i + 1);
    const promises = fetchIds.map(id =>
      fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then(r => r.json())
    );
    const pokemonData = await Promise.all(promises);

    container.innerHTML = '';

    pokemonData.forEach((poke, idx) => {
      const types = poke.types.map(t => t.type.name);
      const primaryType = types[0];
      const color = typeColors[primaryType] || '#888';
      const hp = poke.stats.find(s => s.stat.name === 'hp')?.base_stat || 0;
      const atk = poke.stats.find(s => s.stat.name === 'attack')?.base_stat || 0;

      const card = document.createElement('div');
      card.className = `card type-${primaryType}`;
      card.style.setProperty('--tc', color);
      card.style.animationDelay = `${idx * 0.06}s`;
      card.innerHTML = `
        <div class="card-glow"></div>
        <div class="card-header">
          <span class="card-number">#${String(poke.id).padStart(3,'0')}</span>
          <img src="${poke.sprites.front_default || ''}" alt="${poke.name}" loading="lazy">
        </div>
        <div class="card-body">
          <div class="card-name">${poke.name}</div>
          <div class="card-types">
            ${types.map(t => `<span class="type-badge">${t}</span>`).join('')}
          </div>
          <div class="card-stats">
            <div class="stat">
              <span class="stat-label">HP</span>
              <span class="stat-value">${hp}</span>
              <div class="stat-bar"><div class="stat-fill" data-w="${Math.min(hp/255*100,100).toFixed(0)}"></div></div>
            </div>
            <div class="stat">
              <span class="stat-label">ATK</span>
              <span class="stat-value">${atk}</span>
              <div class="stat-bar"><div class="stat-fill" data-w="${Math.min(atk/255*100,100).toFixed(0)}"></div></div>
            </div>
          </div>
        </div>
      `;
      container.appendChild(card);

      requestAnimationFrame(() => {
        setTimeout(() => {
          card.querySelectorAll('.stat-fill').forEach(el => {
            el.style.width = el.dataset.w + '%';
          });
        }, 100 + idx * 60);
      });
    });

  } catch(e) {
    container.innerHTML = '<div class="error-state">⚡ Error — Pokémon escaped!</div>';
    console.error(e);
  }
}

fetchPokemon();