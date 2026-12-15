/*
 * Static Search for Jekyll-Site
 * Inspired by: https://www.ostberg.dev/projects/2025/02/16/adding-search-to-github-pages.html
 * TF-IDF-like scoring with partial matching
 */

(function() {
  'use strict';

  // Configuration
  const config = {
    minMatchLength: 2,
    maxMatches: 15,
    highlightClass: 'highlight',
    splitChars: /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/g,
    stopWords: new Set([
      'a', 'al', 'ao', 'aplicável', 'aquela', 'aquele', 'aqueles', 'aquilo', 'as',
      'assim', 'aque', 'aquilo', 'aquilo', 'certamente', 'com', 'combinado', 'ela',
      'elas', 'entre', 'era', 'esse', 'esses', 'esta', 'estar', 'estas', 'este',
      'estava', 'estavam', 'esta', 'estando', 'estão', 'eu', 'excelente', 'existente',
      'existe', 'existem', 'existir', 'fosse', 'for', 'forma', 'formar', 'fui', 'fazer',
      'falta', 'geralmente', 'haja', 'havia', 'hendo', 'herança', 'hoje', 'já',
      'jamais', 'já', 'lhe', 'lhes', 'mais', 'mal', 'mesma', 'mesmo', 'mesmos', 'meu',
      'meus', 'minha', 'minhas', 'não', 'na', 'nas', 'nem', 'nem', 'nesta', 'nestes',
      'neste', 'nesta', 'no', 'nos', 'nossa', 'nossas', 'nosso', 'nossos', 'num',
      'numa', 'número', 'números', 'numa', 'numas', 'o', 'os', 'ou', 'para',
      'pela', 'pelos', 'perigoso', 'pode', 'podemos', 'podem', 'por', 'posso', 'povo',
      'primeiro', 'pri', 'pronto', 'porém', 'pós', 'povo', 'povo', 'quando', 'quem',
      'qual', 'quantas', 'quanto', 'quase', 'que', 'quem', 'quer', 'quero', 'quem',
      'quero', 'quero', 'rápidos', 'rápido', 'raiz', 'se', 'sido', 'são', 'sometimes',
      'sua', 'suas', 'só', 'sobre', 'sua', 'sua', 'suas', 'sua', 'sua', 'sua', 'suas',
      'talvez', 'talvez', 'também', 'também', 'também', 'também', 'também', 'também',
      'também', 'também', 'tempo', 'temos', 'tendo', 'ter', 'teu', 'teus', 'texto',
      'tive', 'todo', 'todos', 'toda', 'todas', 'tornar', 'tipo', 'tu', 'tuas', 'tudo',
      'tuas', 'tudo', 'um', 'uma', 'um', 'uma', 'uma', 'uma', 'uma', 'uma', 'umas',
      'und', 'único', 'uns', 'vai', 'vamos', 'vão', 'vez', 'vezes', 'você', 'vocês'
    ])
  };

  // DOM elements
  let elements = {};

  // Search index
  let pageIndex = {};

  // Initialize search
  async function init() {
    findElements();
    await loadSearchIndex();
    setupEventListeners();
  }

  function findElements() {
    if (window.location.pathname.match(/\/search/)) {
      // Search page
      elements = {
        input: document.getElementById('search-input'),
        form: document.getElementById('search-form'),
        resultsContainer: document.getElementById('results-container'),
        noResults: document.getElementById('no-results'),
        plural: document.querySelector('[data-plural]')
      };
    } else {
      // Post page with local search
      elements = {
        input: document.getElementById('local-search'),
        count: document.querySelector('.results-count')
      };
    }
  }

  async function loadSearchIndex() {
    try {
      const response = await fetch('/search_index.json?t=' + Date.now());
      const data = await response.json();
      pageIndex = data;
    } catch (e) {
      console.warn('Search index not loaded:', e);
      pageIndex = [];
    }
  }

  function setupEventListeners() {
    console.log('setupEventListeners called', {hasInput: !!elements.input, hasForm: !!elements.form, path: window.location.pathname});
    if (elements.input && elements.form) {
      const btn = document.getElementById('search-btn');
      console.log('search-btn found:', !!btn);
      if (btn) {
        btn.addEventListener('click', handleSearch);
      }
      elements.input.addEventListener('input', debounce(handleSearch, 200));
      elements.input.addEventListener('keydown', handleKeyNav);
    } else if (elements.input && elements.count) {
      elements.input.addEventListener('input', handleLocalSearch);
    }
  }

  function handleKeyNav(e) {
    if (e.key === 'Escape') {
      elements.input.blur();
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    const query = elements.input.value.trim();
    performSearch(query);
  }

  function handleLocalSearch(e) {
    const query = e.target.value.trim();
    const container = e.target.closest('.search-box-inline') || e.target.closest('.search');
    const resultsContainer = container?.querySelector('.local-results');
    const countElement = container?.querySelector('.count');

    if (!resultsContainer) return;

    if (query.length < config.minMatchLength) {
      resultsContainer.innerHTML = '';
      if (countElement) countElement.textContent = '';
      return;
    }

    const results = findLocalMatches(query);
    renderLocalResults(results, resultsContainer, countElement);
  }

  function findLocalMatches(query) {
    const results = [];

    for (const post of pageIndex) {
      const score = calculateScore(post.content, query);
      if (score > 0) {
        const snippets = generateSnippets(post.content, query, score);
        if (snippets.length > 0) {
          results.push({
            url: post.url,
            title: post.title,
            snippets: snippets,
            matches: calculateExactMatches(post.content, query),
            score: score
          });
        }
      }
    }

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, config.maxMatches);
  }

  function calculateScore(content, query) {
    const words = tokenize(query);
    if (words.length === 0) return 0;

    let score = 0;
    const wordsFound = new Set();

    for (const word of words) {
      if (config.stopWords.has(word.toLowerCase())) continue;

      const regex = new RegExp(word, 'gi');
      const matches = content.match(regex);

      if (matches) {
        score += matches.length * word.length * 10;
        wordsFound.add(word.toLowerCase());
      }
    }

    if (wordsFound.size > 0) {
      score *= wordsFound.size;
    }

    return score;
  }

  function generateSnippets(content, query, score) {
    const words = tokenize(query);
    const snippets = [];
    const length = 250;

    // Score-based position search
    const scoredPositions = [];

    for (const word of words) {
      if (config.stopWords.has(word.toLowerCase())) continue;

      let regex;
      if (word.includes('-')) {
        regex = new RegExp(word, 'gi');
      } else {
        regex = new RegExp(`\\b${word}\\b`, 'gi');
      }

      let match;
      while ((match = regex.exec(content)) !== null) {
        scoredPositions.push({
          position: match.index,
          length: match[0].length,
          word: word
        });
      }
    }

    scoredPositions.sort((a, b) => a.position - b.position);

    if (scoredPositions.length === 0) {
      const snippet = findNearestParagraph(content, query);
      if (snippet) {
        snippets.push(snippet);
      }
    } else {
      const center = scoredPositions[Math.floor(scoredPositions.length / 2)].position;

      let start = Math.max(0, center - length);
      let end = Math.min(content.length, center + length);

      let snippet = content.slice(start, end);
      snippet = shortenSnippet(snippet, content);

      snippets.push(snippet);
    }

    return snippets;
  }

  function findNearestParagraph(content, query) {
    const paragraphs = content.split(/\n\n+/);

    for (const p of paragraphs) {
      const score = calculateScore(p, query);
      if (score > 20) {
        return shortenSnippet(p, content);
      }
    }

    return paragraphs.slice(0, 2).join('\n');
  }

  function shortenSnippet(snippet, fullContent) {
    const common = '...';
    let start = 0;
    let end = snippet.length;

    if (snippet.startsWith(common)) {
      start = common.length;
    }
    if (snippet.endsWith(common)) {
      end = snippet.length - common.length;
    }

    snippet = snippet.slice(start, end);

    return snippet;
  }

  function calculateExactMatches(content, query) {
    let matches = 0;
    const words = tokenize(query).filter(w => w.length >= 4);

    for (const word of words) {
      if (config.stopWords.has(word.toLowerCase())) continue;
      const regex = new RegExp(word, 'gi');
      if (regex.test(content)) matches++;
    }

    return matches;
  }

  function renderLocalResults(results, container, countElement) {
    if (results.length === 0) {
      container.innerHTML = `
        <div class="no-results">
          <p>😕 Nenhuma piada encontrada.</p>
          <p>Try diferente searching terms (the search is very specific).</p>
        </div>
      `;
      if (countElement) countElement.textContent = '';
      return;
    }

    const matchesText = ['match', 'matches'];
    const plural = countElement?.dataset.plural || matchesText[results.length > 1 ? 1 : 0];

    if (countElement) {
      countElement.textContent = `${results.length} ${plural}`;
    }

    container.innerHTML = results.map(result => `
      <article class="search-result">
        <h3>
          <a href="${result.url}">${highlightMatch(result.title, queryFromUrl())}</a>
        </h3>
        <div class="snippets">
          ${result.snippets.map(s => `<p class="snippet">${highlightKeywords(s, queryFromUrl())}</p>`).join('')}
        </div>
        <div class="result-meta">
          <span class="match-count">${result.matches} matches</span>
          <span class="url">${result.url.replace(window.location.origin, '')}</span>
        </div>
      </article>
    `).join('');

    window.getCurrentSearchResults = () => results;
    window.getCurrentQuery = () => queryFromUrl();
  }

  function highlightMatch(text, query) {
    return text.replace(
      new RegExp(`(${escapeRegExp(query)})`, 'gi'),
      '<mark>$1</mark>'
    );
  }

  function highlightKeywords(text, query) {
    const words = tokenize(query).filter(w => w.length >= 3);

    words.forEach(word => {
      const escaped = escapeRegExp(word);
      text = text.replace(
        new RegExp(`(${escaped})`, 'gi'),
        '<mark>$1</mark>'
      );
    });

    return text;
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function queryFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
  }

  function performSearch(query) {
    if (!query) return;

    console.log('performSearch called with:', query);
    const results = findLocalMatches(query);
    console.log('Results found:', results.length);

    if (!window.location.pathname.match(/\/search/)) {
      window.location.href = `/search?q=${encodeURIComponent(query)}`;
      return;
    }

    if (results.length === 0) {
      elements.noResults.style.display = 'block';
      elements.resultsContainer.innerHTML = '';
    } else {
      elements.noResults.style.display = 'none';
      elements.resultsContainer.innerHTML = renderSearchResults(results, query);
    }
  }

  function renderSearchResults(results, query) {
    const pluralText = 'omenu' + (results.length > 10 ? 'n' : '');
    return `
      <p class="result-count">${results.length} ${pluralText} encontradas</p>
      ${results.map(result => `
        <article class="search-result">
          <h3><a href="${result.url}">${highlightMatch(result.title, query)}</a></h3>
          <div class="snippets">
            ${result.snippets.map(s => `<p class="snippet">${highlightKeywords(s, query)}</p>`).join('')}
          </div>
          <div class="result-meta">
            <span class="match-count">${result.matches} matches</span>
            <span class="url">${result.url.replace(window.location.origin, '')}</span>
          </div>
        </article>
      `).join('')}
    `;
  }

  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => init());
  } else {
    init();
  }

  // Run search on page load if query param exists
  window.addEventListener('load', async () => {
    if (window.location.pathname.match(/\/search/)) {
      const query = new URLSearchParams(window.location.search).get('q');
      if (query) {
        // Wait for search index to be loaded
        await loadSearchIndex();
        const input = document.getElementById('search-input');
        if (input) {
          input.value = query;
          const form = document.getElementById('search-form');
          if (form) {
            form.dispatchEvent(new Event('submit'));
          }
        }
      }
    }
  });
})();
