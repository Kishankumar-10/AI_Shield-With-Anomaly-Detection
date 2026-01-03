(() => {
  // Helper: load external script
  const loadScript = (src) => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = reject; document.head.appendChild(s);
  });

  // Transform Mermaid code fences into divs first
  const convertMermaidBlocks = () => {
    try {
      const mermaidBlocks = document.querySelectorAll('pre > code.language-mermaid');
      mermaidBlocks.forEach((code) => {
        const pre = code.parentElement;
        const text = code.textContent || '';
        const div = document.createElement('div');
        div.className = 'mermaid';
        div.textContent = text;
        pre?.replaceWith(div);
      });
    } catch (e) {}
  };

  // Initialize Mermaid rendering
  const initMermaid = async () => {
    try {
      if (!window.mermaid) {
        await loadScript('https://unpkg.com/mermaid/dist/mermaid.min.js');
      }
      if (window.mermaid) {
        window.mermaid.initialize({ startOnLoad: false });
        window.mermaid.init();
      }
    } catch (e) {}
  };

  // Render PlantUML via public server using ~h hex encoding
  const renderPlantUML = () => {
    try {
      const toHex = (s) => Array.from(new TextEncoder().encode(s)).map((b) => b.toString(16).padStart(2, '0')).join('');
      const plantumlBlocks = document.querySelectorAll('pre > code.language-plantuml');
      plantumlBlocks.forEach((code) => {
        const pre = code.parentElement;
        const src = 'https://www.plantuml.com/plantuml/svg/~h' + toHex(code.textContent || '');
        const img = document.createElement('img');
        img.src = src;
        img.alt = 'PlantUML Diagram';
        img.style.maxWidth = '100%';
        img.style.border = '1px solid #e5e7eb';
        img.style.borderRadius = '6px';
        img.style.background = '#ffffff';
        pre?.replaceWith(img);
      });
    } catch (e) {}
  };

  // Execute transforms
  (async () => {
    convertMermaidBlocks();
    await initMermaid();
    renderPlantUML();
  })();
})();
