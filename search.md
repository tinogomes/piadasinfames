---
layout: default
title: Buscar | Piadas Infâmes
description: "Encontre piadas infames entre milhares de artigos"
---

<section class="search-hero">
  <h2>🔍 Buscar Piadas Infâmes</h2>
  <p>Encontre qualquer piada, termo ou frase entre milhares de artigos.</p>

  <form id="search-form" class="search-form">
    <input
      type="text"
      id="search-input"
      name="q"
      placeholder="Digite o que você busca..."
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
    >
    <button type="button" id="search-btn">🔍</button>
  </form>

  <div id="search-hint" class="search-hint">
    <p>Dica: tente com "RH", "salário", "burocracia", "chefe"...</p>
  </div>
</section>

<section id="search-results" class="search-results-section">
  <div class="no-results" id="no-results" style="display: none;">
    <p>😕 Nenhuma piada encontrada com esse termo.</p>
    <p>Tente outras palavras ou busque por parte do título.</p>
  </div>

  <div id="results-container">
    <div class="welcome-message">
      <h3>👋 Bem-vindo à busca!</h3>
      <p>Digite acima qualquer termo para filtrar as piadas infâmes.</p>
    </div>
  </div>
</section>

<div class="back-link">
  <a href="/">← Voltar para o início</a>
</div>