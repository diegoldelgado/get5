// get5 — shared sidebar + header
window.GET5_SIDEBAR = function(active) {
  const items = [
    { id:'painel', label:'Painel Geral', href:'get5-dashboard-v3.html', section:'Principal', icon:'<path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>' },
    { id:'avaliacoes', label:'Avaliações', href:'get5-avaliacoes.html', section:'Principal', icon:'<path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2z"/>' },
    { id:'eventos', label:'Eventos', href:'get5-eventos.html', section:'Principal', icon:'<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>' },
    { id:'relatorios', label:'Relatórios', href:'get5-relatorios.html', section:'Principal', icon:'<path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>' },
    { id:'presencial', label:'Presencial', href:'get5-presencial.html', section:'Canais', sub:true, icon:'<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93z"/>' },
    { id:'digital', label:'Digital', href:'get5-digital.html', section:'Canais', sub:true, icon:'<path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>' },
    { id:'clima', label:'Pesquisa de clima', href:'get5-clima.html', section:'Inteligência', sub:true, icon:'<path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2z"/>' },
    { id:'concorrencia', label:'Concorrência', href:'get5-concorrencia.html', section:'Inteligência', sub:true, icon:'<path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3z"/>' },
    { id:'gestao', label:'Gestão', href:'get5-gestao.html', section:'Inteligência', icon:'<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>' },
    { id:'sair', label:'Sair', href:'get5-login.html', section:'Config', icon:'<path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/>' },
  ];
  let html = '<aside class="sidebar"><a href="get5-dashboard-v3.html" class="sidebar-logo">get5</a>';
  let lastSec = '';
  for (const i of items) {
    if (i.section !== lastSec) { html += `<div class="sidebar-section"${lastSec?' style="margin-top:6px;"':''}>${i.section}</div>`; lastSec = i.section; }
    const cls = `nav-item${i.sub?' nav-sub':''}${i.id===active?' active':''}`;
    html += `<a class="${cls}" href="${i.href}"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">${i.icon}</svg> ${i.label}</a>`;
  }
  html += `<div class="sidebar-bottom"><div class="user-pill"><div class="uav">D</div><div><div style="font-size:12px;font-weight:600;color:rgba(255,255,255,0.8);">Diego</div><div style="font-size:10px;color:rgba(255,255,255,0.32);">Padaria Real</div></div></div></div></aside>`;
  return html;
};

window.GET5_HEADER = function(extra) {
  return `<header class="header">
    <div class="co-chip"><div class="co-av">PR</div><span class="co-name">Padaria Real</span><svg width="13" height="13" viewBox="0 0 24 24" fill="#CEA351"><path d="M7 10l5 5 5-5z"/></svg></div>
    <div class="hd-sep"></div>
    <button class="hd-btn"><svg width="13" height="13" viewBox="0 0 24 24" fill="#75687E"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2z"/></svg>Agosto 2024<svg width="13" height="13" viewBox="0 0 24 24" fill="#75687E"><path d="M7 10l5 5 5-5z"/></svg></button>
    ${extra||''}
    <div class="hd-right"><button class="btn-sm">📤 Exportar</button><button class="btn-sm btn-gold">+ Nova ação</button></div>
  </header>`;
};
