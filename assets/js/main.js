/*
 * Main JavaScript for Piadas Infâmes
 */

(function() {
  'use strict';

  // Mobile menu toggle
  function initMobileMenu() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('nav');

    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
      nav.classList.toggle('expanded');
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) {
        nav.classList.remove('expanded');
      }
    });
  }

  // Smooth scroll for anchor links
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;

        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
          nav.classList.remove('expanded');
        }
      });
    });
  }

  // Post animations on scroll
  function initPostAnimations() {
    const posts = document.querySelectorAll('.post-card, .search-result, .post');

    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, observerOptions);

    posts.forEach(post => {
      post.style.opacity = '0';
      post.style.transform = 'translateY(20px)';
      post.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      observer.observe(post);
    });
  }

  // Copy code on click
  function initCopyCode() {
    document.querySelectorAll('pre code').forEach(block => {
      block.style.cursor = 'pointer';
      block.title = 'Clique para copiar';

      block.style.position = 'relative';
      const wrapper = document.createElement('div');
      wrapper.style.position = 'relative';

      block.parentNode.insertBefore(wrapper, block);
      wrapper.appendChild(block);

      // Add copy button
      const copyBtn = document.createElement('button');
      copyBtn.className = 'copy-code-btn';
      copyBtn.textContent = '📋';
      copyBtn.style.cssText = `
        position: absolute;
        top: 8px;
        right: 8px;
        background: rgba(108, 92, 231, 0.2);
        border: none;
        color: inherit;
        padding: 6px 10px;
        border-radius: 4px;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.2s;
        font-size: inherit;
      `;

      wrapper.appendChild(copyBtn);

      block.addEventListener('mouseenter', () => {
        copyBtn.style.opacity = '1';
      });

      block.addEventListener('mouseleave', () => {
        copyBtn.style.opacity = '0';
      });

      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(block.textContent).then(() => {
          copyBtn.textContent = '✓';
          setTimeout(() => {
            copyBtn.textContent = '📋';
          }, 2000);
        });
      });
    });
  }

  // Format date in Portuguese
  function formatDate(date) {
    const options = {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    };
    return date.toLocaleDateString('pt-BR', options);
  }

  // Auto-collapse long text
  function initCollapsibles() {
    document.querySelectorAll('.post-content').forEach(content => {
      const paragraphs = content.querySelectorAll('p');
      let longParagraphs = [];

      paragraphs.forEach(p => {
        if (p.textContent.length > 300) {
          longParagraphs.push(p);
        }
      });

      if (longParagraphs.length > 3) {
        const collapseCount = Math.floor(longParagraphs.length / 2);
        for (let i = collapseCount; i < longParagraphs.length; i++) {
          if (longParagraphs[i].dataset.collapsed === undefined) {
            longParagraphs[i].dataset.collapsed = 'true';
            longParagraphs[i].classList.add('collapsed');
            longParagraphs[i].innerHTML += `
              <button class="read-more" data-original-height="">Ler mais ↓</button>
            `;
          }
        }

        document.querySelectorAll('.read-more').forEach(btn => {
          btn.addEventListener('click', function() {
            const p = this.previousElementSibling;
            if (p.dataset.collapsed === 'true') {
              p.dataset.collapsed = 'false';
              p.classList.remove('collapsed');
              this.textContent = 'Ler menos ↑';
            } else {
              p.dataset.collapsed = 'true';
              p.classList.add('collapsed');
              this.textContent = 'Ler mais ↓';
            }
          });
        });
      }
    });
  }

  // Magnetic button effect
  function initMagneticButtons() {
    document.querySelectorAll('.nav-link').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // Progress bar at top
  function initProgressBar() {
    const progressBar = document.createElement('div');
    progressBar.className = 'progress-bar';
    progressBar.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      height: 3px;
      background: linear-gradient(90deg, #6c5ce7, #00cec9);
      width: 0%;
      z-index: 1000;
      transition: width 0.1s ease;
    `;
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;
      progressBar.style.width = scrollPercent + '%';
    });
  }

  // Related posts by tags
  function initRelatedPosts() {
    const postArticle = document.querySelector('.post');
    if (!postArticle || !postArticle.querySelector('.tags')) return;

    const tags = postArticle.querySelectorAll('#post-tags a');
    if (tags.length === 0) return;

    let tagString = Array.from(tags).map(t => t.textContent).join(' ');

    // The tags are embedded in comments - find real tags
    const rawTitle = postArticle.querySelector('.post-title')?.textContent || '';
    tagString = rawTitle
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 3)
      .join(' ');
  }

  // Initialize everything
  window.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initSmoothScroll();
    initPostAnimations();
    initCopyCode();
    initCollapsibles();
    initMagneticButtons();
    initProgressBar();

    // Run on page load
    if (window.location.pathname.match(/\/search/)) {
      setTimeout(() => {
        const query = new URLSearchParams(window.location.search).get('q') || '';
        if (query) {
          document.getElementById('search-input')?.value = query;
          document.getElementById('search-form')?.dispatchEvent(new Event('submit'));
        }
      }, 100);
    }
  });

})();
