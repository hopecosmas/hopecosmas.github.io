// Render portfolio data using text nodes, not executable HTML.
(function () {
  'use strict';
  const root = document.getElementById('portfolio');
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }
  function link(text, url, cls, external = true) {
    const a = el('a', cls, text);
    if (external) {
      try {
        const u = new URL(url);
        if (u.protocol === 'https:' || u.protocol === 'http:') a.href = u.href;
      } catch (_) {}
      a.target = '_blank'; a.rel = 'noopener noreferrer';
    } else a.href = url;
    return a;
  }
  function render(data) {
    if (!data || !Array.isArray(data.projects)) return;
    root.replaceChildren();
    document.title = data.name + ' | ' + data.heading;
    const header=el('header'), bar=el('div','wrap topbar'), nav=el('nav');
    nav.setAttribute('aria-label','Main navigation');
    nav.append(link('Projects','#projects','project-nav',false),link('GitHub profile',data.github,'github'));
    bar.append(link(data.name,'#top','brand',false),nav);header.append(bar);root.append(header);
    const wrap=el('div','wrap');wrap.id='top';
    const intro=el('section','intro');intro.setAttribute('aria-labelledby','intro-heading');
    const h1=el('h1','',data.heading);h1.id='intro-heading';
    const edu=el('div','edu');
    data.education.forEach(t=>{if(t)edu.append(el('span','',t))});
    intro.append(h1,el('p','',data.intro),edu);wrap.append(intro);
    const main=el('main');main.id='projects';
    const sh=el('div','section-head');sh.append(el('h2','','Projects'),el('span','section-note',data.period));main.append(sh);
    const grid=el('div','grid'), dialogs=[];
    const covers=['fraud','sales','warehouse','sql','sentiment','research'];
    data.projects.forEach((p,i)=>{
      const art=el('article','card'), cover=el('div','cover '+(covers.includes(p.cover)?p.cover:'research'));
      cover.setAttribute('role','img');cover.setAttribute('aria-label',p.imageAlt||'Illustrative project cover');
      const content=el('div','content'), tags=el('div','tags');
      (p.tags||[]).forEach(t=>tags.append(el('span','tag',t)));
      content.append(el('h3','',p.title),tags,el('p','',p.description));
      const bottom=el('div','card-bottom');
      if(p.url) bottom.append(link('View project',p.url,''));
      else if(p.details?.length){
        const dialog=el('dialog');dialog.id='project-dialog-'+i;dialog.setAttribute('aria-labelledby','project-title-'+i);
        const dh=el('div','dialog-header'), dt=el('h2','',p.title), close=el('button','close','Close');dt.id='project-title-'+i;
        close.addEventListener('click',()=>dialog.close());dh.append(dt,close);
        const db=el('div','dialog-body');
        p.details.forEach(d=>{
          db.append(el('h3','',d.heading));
          if(d.body.includes('\n')) {const ul=el('ul');d.body.split('\n').filter(Boolean).forEach(s=>ul.append(el('li','',s)));db.append(ul)}
          else db.append(el('p','',d.body));
        });
        dialog.append(dh,db);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialogs.push(dialog);
        const btn=el('button','','View project summary');btn.type='button';btn.addEventListener('click',()=>dialog.showModal());bottom.append(btn);
      }
      if(p.date)bottom.append(el('span','date',p.date));
      content.append(bottom);art.append(cover,content);grid.append(art);
    });main.append(grid);
    const skills=el('section','skills');skills.setAttribute('aria-label','Technical skills');
    const ul=el('ul','skill-list');data.skills.forEach(t=>ul.append(el('li','',t)));
    skills.append(el('h2','','Technical skills'),ul);main.append(skills);wrap.append(main);root.append(wrap);
    const footer=el('footer'), foot=el('div','wrap foot');
    foot.append(el('span','',data.name+' · Selected project portfolio'),link(data.github.replace(/^https?:\/\//,''),data.github,''));footer.append(foot);root.append(footer,...dialogs);
  }
  render(window.PORTFOLIO);
  // Accept preview data only when embedded by the local editor. This doesn't publish or save anything.
  if (window.parent !== window) {
    window.addEventListener('message',e=>{
      if(e.source===window.parent && e.data?.type==='portfolio-preview' && e.data.data) render(e.data.data);
    });
  }
})();
