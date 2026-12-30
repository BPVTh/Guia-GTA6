(() => {
  const android = window.LeonidaAndroid;
  if (typeof android?.searchByVoice !== 'function') return;

  const prompts = {
    mapQuery: 'Pesquisar no mapa por voz',
    search: 'Pesquisar no checklist por voz',
  };

  window.applyLeonidaVoiceSearch = (field, transcript) => {
    if ((field !== 'mapQuery' && field !== 'search') || typeof transcript !== 'string') return;
    const query = transcript.trim();
    if (!query) return;
    const input = document.getElementById(field);
    if (input.closest('[hidden]')) setTab(field === 'mapQuery' ? 'map' : 'catalog');
    input.value = query;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };

  for (const [field, prompt] of Object.entries(prompts)) {
    const label = document.getElementById(field).closest('label');
    const group = document.createElement('div');
    group.className = label.className + ' voice-search';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'voice-search-button';
    button.title = prompt;
    button.setAttribute('aria-label', prompt);
    button.innerHTML = '<span class="voice-search-icon" aria-hidden="true"></span>';
    button.addEventListener('click', () => android.searchByVoice(field));
    // Fica dentro da caixa de busca: aparece ao tocar na busca, sem tirar o foco do campo
    button.addEventListener('pointerdown', (ev) => ev.preventDefault());
    button.addEventListener('mousedown', (ev) => ev.preventDefault());
    label.before(group);
    label.className = 'voice-search-field';
    group.append(label, button);
  }
})();
