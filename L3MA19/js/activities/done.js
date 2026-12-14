/* Completion – shown only after every learning milestone is met.
   A certificate with the learner's total XP, and the project page
   (the source template's fields and sections) built from the learner's
   own results. Name, class and school stay on this device only: they are
   saved in the browser for the printout and are never sent anywhere.
   Shared shell: change only the PROJECT block. */
(() => {
  'use strict';
  const App = window.App;
  const esc = (t) => App.esc(t);

  /* PROJECT:BEGIN – this project's own settings; everything outside these marks is the shared shell and must not change */
  const RATIO = { sin: 'sin θ = opposite ÷ hypotenuse', cos: 'cos θ = adjacent ÷ hypotenuse', tan: 'tan θ = opposite ÷ adjacent' };
  const veh = () => (App.Path.option('vehicle') || {}).title || 'vehicle';
  const site = () => (App.Path.option('site') || {}).title || 'the river';
  const PAGE = {
    code: 'L3MA19',
    kicker: 'L3MA19 Project',
    title: 'Bridge Blueprint with Trigonometry',
    sub: 'A mini bridge designed from right-angled triangles',
    certTitle: 'Bridge Engineer',
    certBrief: 'Designed, calculated and load-tested a bridge using trigonometric ratios.',
    skills: [
      { icon: 'edit', text: 'Right-triangle design' }, { icon: 'split', text: 'sin, cos and tan' },
      { icon: 'check', text: 'Finding unknown lengths' }, { icon: 'bulb', text: 'Engineering reasoning' }
    ],
    team: () => ['ravi'],
    sections: () => {
      const list = App.Bridge.supports(), f = App.State.data('fabricate'), r = App.Bridge.ramp();
      const angles = {}, cut = {};
      list.forEach((s) => { angles[s.key] = s.ang; cut[s.key] = f.cut[s.key]; });
      return [
        { h: 'Labelled blueprint', html: '<p>Site: ' + site() + '. Built for the ' + veh().toLowerCase() + '.</p><div class="by-page">' + App.Bridge.svg({ angles, cut, labels: true }) + '</div>' },
        { h: 'Data table', html: '<table class="by-table"><tr><th>Part</th><th>Known value</th><th>Angle</th><th>Calculated value</th></tr>' +
          list.map((s) => '<tr><td>' + s.name + '</td><td>' + s.known.label + ' ' + s.known.v + ' m</td><td>' + s.ang + '°</td><td>' + s.unknown + ' ' + s.ans + ' m</td></tr>').join('') +
          '<tr><td>Access ramp</td><td>height ' + r.h + ' m, ramp ' + r.len + ' m</td><td>' + r.ang + '°</td><td>angle from sin θ</td></tr></table>' },
        { h: 'Trigonometric ratios used', html: '<ul>' + list.map((s) => '<li>' + s.name + ': ' + RATIO[s.ratio] + '</li>').join('') + '</ul>' },
        { h: 'My insights', html: '<p>With one angle and one side of a right triangle, a ratio gives every other side, so each beam was cut to fit before anyone climbed out over the water.</p><p>The same idea works backwards: two sides give the angle, which set the access ramp.</p>' }
      ];
    },
    revisit: null
  };
  /* PROJECT:END */

  const learner = () => { const s = App.State.get(); s.learner = s.learner || { name: '', cls: '', school: '' }; return s.learner; };
  const dateText = () => {
    const s = App.State.get(), dt = s.finishedAt ? new Date(s.finishedAt) : new Date();
    return dt.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  };
  /* optional picture of the learner's build: {bg: jpeg data URL, items: [{src, x, y, h}]} saved in state.shot */
  const shotHTML = () => {
    const sh = App.State.get().shot;
    if (!sh || typeof sh.bg !== 'string' || !sh.bg.startsWith('data:image/jpeg;base64,')) return '';
    const ok = (src) => /^Assets\/(Images|Icons)\/[\w/-]+\.webp$/.test(src);
    const items = (sh.items || []).filter((i) => ok(i.src)).map((i) => `<img src="${i.src}" alt="" style="left:${+i.x}%;top:${+i.y}%;height:${+i.h}%">`).join('');
    return `<figure class="pp__3d"><div class="pp__3dpic"><img class="pp__3dbg" src="${sh.bg}" alt="My build">${items}</div></figure>`;
  };
  const fieldsHTML = (forPrint) => {
    const L = learner();
    const f = (id, label, val) => forPrint
      ? `<div class="pp__field"><span>${label}</span><b>${esc(val) || '&nbsp;'}</b></div>`
      : `<label class="pp__field"><span>${label}</span><input type="text" class="js-field" data-f="${id}" maxlength="40" autocomplete="off" value="${esc(val)}" aria-label="${label}"></label>`;
    return `<div class="pp__fields">${f('name', 'Name', L.name)}${f('cls', 'Class', L.cls)}${f('school', 'School', L.school)}</div>`;
  };
  const projectHTML = (forPrint) => `<div class="pp">
      <div class="pp__top"><div><p class="pp__kicker">${esc(PAGE.kicker)}</p><h1>${esc(PAGE.title)}</h1><p class="pp__sub">${esc(PAGE.sub)}</p></div><span class="pp__logo"><img src="Assets/Logo/ulipsu-logo.svg" alt="Ulipsu"></span></div>
      ${fieldsHTML(forPrint)}
      ${PAGE.sections().map((s, i) => `<section class="pp__box"><h2>${esc(s.h)}</h2>${s.html}${i === 0 ? shotHTML() : ''}</section>`).join('')}
    </div>`;
  const certHTML = (forPrint) => {
    const name = learner().name;
    return `<div class="cert${forPrint ? ' cert--print' : ''}"><div class="cert__inner">
        <header class="cert__head"><img class="cert__logo" src="Assets/Logo/ulipsu-logo.svg" alt="Ulipsu"><p class="cert__kicker">Certificate of Completion</p></header>
        <div class="cert__body">
          <p class="cert__small">This certifies that</p>
          ${forPrint ? `<p class="cert__name-print">${esc(name) || '&nbsp;'}</p>` : `<input class="cert__name js-field" data-f="name" id="certName" type="text" maxlength="40" autocomplete="off" placeholder="Type your name" aria-label="Your name for the certificate" value="${esc(name)}">`}
          <p class="cert__small">has completed the project</p>
          <h2 class="cert__title">${esc(PAGE.certTitle)}</h2>
          <p class="cert__brief">${esc(PAGE.certBrief)}</p>
        </div>
        <ul class="cert__skills">${PAGE.skills.map((k) => `<li>${App.icon(k.icon)}<span>${esc(k.text)}</span></li>`).join('')}</ul>
        <div class="cert__foot">
          <div class="cert__meta"><b>${dateText()}</b><span>Date</span></div>
          <div class="cert__xp">${App.icon('star')}<b>${App.State.xp()}</b><span>XP earned</span></div>
          <div class="cert__meta"><b>${esc(PAGE.code)}</b><span>Project</span></div>
        </div></div></div>`;
  };
  const printCert = () => {
    const area = document.getElementById('printArea');
    area.className = 'print-area print-area--cert';
    area.innerHTML = certHTML(true);
    window.print();
  };
  const printProject = () => {
    const area = document.getElementById('printArea');
    area.className = 'print-area';
    // a spacer row that repeats on every printed page keeps a white edge (the page itself has no margin, so no URL footer)
    const pad = '<table class="print-pad"><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td>';
    area.innerHTML = projectHTML(true).replace(/^(<div class="pp[^"]*">)/, `$1${pad}`).replace(/<\/div>$/, '</td></tr></tbody></table></div>');
    window.print();
  };

  let view = 'cert';
  const paintView = (el) => {
    el.querySelector('.done__main').innerHTML = view === 'cert' ? certHTML(false) : `<div class="done__project">${projectHTML(false)}</div>`;
    el.querySelectorAll('.done__tab').forEach((b) => { const on = b.dataset.view === view; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    el.querySelectorAll('.js-field').forEach((inp) => inp.addEventListener('input', () => { learner()[inp.dataset.f] = inp.value.slice(0, 40); App.State.save(); }));
  };
  const confetti = (el) => {
    const box = App.el('div', 'confetti'), cols = ['#410099', '#f6a800', '#26a9b8', '#e2558f', '#7cb342'];
    for (let i = 0; i < 40; i++) {
      const p = App.el('i');
      p.style.left = `${Math.random() * 100}%`; p.style.background = cols[i % cols.length]; p.style.animationDelay = `${Math.random() * 0.6}s`;
      box.appendChild(p);
    }
    el.appendChild(box);
    setTimeout(() => box.remove(), 3200);
  };

  App.Activities.done = {
    mount(el) {
      if (!App.Assess.allLearningDone()) { App.Nav.goId('intro'); return; }
      const s = App.State.get();
      if (!s.finishedAt) { s.finishedAt = new Date().toISOString(); App.State.save(); }
      el.innerHTML = `<div class="done">
          <div class="done__left"><div class="done__main"></div></div>
          <aside class="done__side">
            <div class="done__tabs" role="group" aria-label="Show">
              <button type="button" class="done__tab" data-view="cert">${App.icon('star')}Certificate</button>
              <button type="button" class="done__tab" data-view="project">${App.icon('report')}My project</button>
            </div>
            <div class="done__team">${PAGE.team().map((k) => App.Avatar.svg(k, { mood: 'happy' })).join('')}</div>
            <button type="button" class="btn btn--primary btn--block" id="donePrint">${App.icon('print')}Print certificate</button>
            <button type="button" class="btn btn--accent btn--block" id="doneProject">${App.icon('report')}Save project page</button>
            ${PAGE.revisit ? `<button type="button" class="btn btn--secondary btn--block" id="doneRevisit">${App.icon(PAGE.revisit.icon || 'restart')}${esc(PAGE.revisit.label)}</button>` : ''}
          </aside>
        </div>`;
      view = 'cert';
      paintView(el);
      el.querySelectorAll('.done__tab').forEach((b) => b.addEventListener('click', () => {
        view = b.dataset.view; App.Sound.play('tap'); paintView(el);
        const st = App.State.get(); st.sawProject = st.sawProject || view === 'project'; App.State.save();
      }));
      el.querySelector('#donePrint').addEventListener('click', printCert);
      el.querySelector('#doneProject').addEventListener('click', printProject);
      el.querySelector('#doneRevisit')?.addEventListener('click', () => App.Nav.goId(PAGE.revisit.stage));
      if (!App.Anim.reduced()) confetti(el);
    },
    guide: () => {
      const s = App.State.get();
      if (!learner().name && view === 'cert') return 'You did it! Type your name on the certificate.';
      if (!s.sawProject) return 'Open My project to see the project page your choices made.';
      return 'Print your certificate, or save your project page as a PDF.';
    },
    pointer: () => {
      const s0 = App.State.get(), snap = [!!learner().name, !!s0.sawProject, view].join();
      return {
        find: () => {
          const s = App.State.get();
          if (!learner().name && view === 'cert') return document.getElementById('certName');
          if (!s.sawProject) return document.querySelector('.done__tab[data-view="project"]');
          return document.getElementById(view === 'cert' ? 'donePrint' : 'doneProject');
        },
        done: () => [!!learner().name, !!App.State.get().sawProject, view].join() !== snap
      };
    },
    hints: () => ['Your project page is built from your own work. Choose "Save as PDF" in the print window.'],
    cta: () => null
  };
})();
