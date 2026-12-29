(() => {
  'use strict';

  const PAGE = document.body.dataset.page || 'home';
  const LANGUAGE_KEY = 'at-studio-language';
  let lang = localStorage.getItem(LANGUAGE_KEY) || 'bn';
  let DATA = {};
  let toastTimer;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const tr = (value) => (value && typeof value === 'object' && !Array.isArray(value)) ? (value[lang] ?? value.en ?? '') : (value ?? '');
  const esc = (value = '') => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const icon = (name) => {
    const paths = {
      mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
      waveform:'<path d="M2 10v4m4-8v12m4-16v20m4-13v6m4-11v16m4-12v8"/>',
      sliders:'<path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6m2-6h6m2 8h6"/>',
      video:'<rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-3v10l-4-3z"/>',
      clapper:'<path d="M3 7h18v14H3zM3 7l2-4h16l-2 4M8 3l3 4m3-4 3 4"/>',
      scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.2 8.2 12 12M14 10l6-6"/>',
      radio:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="m7 6 11-4M7 11h.01M11 11h.01m-4 5h10"/>',
      sparkles:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
      arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
      headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 14v4a2 2 0 0 0 2 2h2v-8H5a2 2 0 0 0-2 2Zm18 0v4a2 2 0 0 1-2 2h-2v-8h2a2 2 0 0 1 2 2Z"/>',
      globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
      check:'<path d="m5 12 4 4L19 6"/>',
      mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
      phone:'<path d="M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2Z"/>',
      map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>'
    };
    return `<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.sparkles}</svg>`;
  };

  const navLink = (item, extra = '') => `<a class="nav-link ${PAGE === item.id ? 'active' : ''} ${extra}" href="${esc(item.href)}">${esc(tr(item.label))}</a>`;
  const actionLink = (href, label, style = 'btn-primary', arrow = true) => `<a class="btn ${style}" href="${esc(href)}">${esc(label)}${arrow ? '<span class="btn-arrow">↗</span>' : ''}</a>`;
  const pageHero = (eyebrow, title, copy, crumb = '') => `
    <section class="page-hero"><div class="container">
      <div class="breadcrumb">AT STUDIO <span>/</span> ${esc(crumb || title)}</div>
      <div class="eyebrow" style="margin-top:28px">${esc(eyebrow)}</div>
      <h1 class="display">${esc(title)}</h1>
      <p class="hero-description">${esc(copy)}</p>
    </div></section>`;
  const sectionHeading = (eyebrow, title, copy = '', link = '') => `
    <div class="section-head reveal"><div><div class="eyebrow">${esc(eyebrow)}</div><h2 class="section-title">${title}</h2></div>
    ${copy ? `<div class="section-copy">${esc(copy)}${link ? `<br><a class="text-link" href="${esc(link)}">${lang==='bn'?'আরও জানুন':'Learn more'} <span>↗</span></a>`:''}</div>` : ''}</div>`;
  const serviceCards = (items, limit = items.length) => items.slice(0, limit).map(item => `
    <article class="service-card reveal"><div class="card-top"><div class="icon-box">${icon(item.icon)}</div><span class="card-number">${esc(item.number)}</span></div>
      <h3>${esc(tr(item.title))}</h3><p>${esc(tr(item.short))}</p><a class="text-link" href="services.html#${esc(item.id)}">${lang==='bn'?'বিস্তারিত':'Explore service'} <span>↗</span></a></article>`).join('');
  const reviewCards = (items, limit = items.length) => items.slice(0, limit).map(item => `
    <article class="review-card reveal"><div class="stars">${'★'.repeat(item.rating || 5)}</div><p class="review-quote">“${esc(tr(item.quote))}”</p><div class="review-person"><div class="avatar">${esc(item.initials)}</div><div><b>${esc(item.name)}</b><span>${esc(tr(item.role))}</span></div></div></article>`).join('');
  const workCards = (items, limit = items.length) => items.slice(0, limit).map(item => {
    const hasVideo = Boolean(item.youtubeUrl && item.youtubeUrl.trim());
    return `<article class="work-card reveal"><img src="${esc(item.image)}" alt="${esc(tr(item.title))}" loading="lazy"><div class="work-meta"><div><span>${esc(tr(item.category))}</span><h3>${esc(tr(item.title))}</h3></div><button class="play-button" type="button" data-video="${esc(item.youtubeUrl || '')}" aria-label="${hasVideo ? 'Play video' : 'Add video URL'}">${hasVideo?'▶':'＋'}</button></div></article>`;
  }).join('');

  function renderHeader() {
    const nav = DATA.site.navigation;
    const html = `<header class="site-header"><div class="container nav-shell">
      <a class="brand" href="index.html" aria-label="AT Studio home"><span class="brand-symbol"><i></i></span><span class="brand-word">AT<span>Studio</span></span></a>
      <nav class="nav-links" aria-label="Primary navigation">${nav.map(n=>navLink(n)).join('')}</nav>
      <div class="nav-actions"><button class="lang-toggle" type="button" data-lang-toggle aria-label="Change language">${lang==='bn'?'EN':'বাং'}</button>${actionLink('contact.html',lang==='bn'?'কথা বলুন':'Let’s talk','btn btn-primary desktop-cta')}</div>
      <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" data-menu-toggle>☰</button>
      <nav class="mobile-menu" aria-label="Mobile navigation">${nav.map(n=>navLink(n)).join('')}<a class="nav-link" href="contact.html">${lang==='bn'?'যোগাযোগ':'Contact'}</a></nav>
    </div></header>`;
    $('#site-header').innerHTML = html;
  }

  function renderFooter() {
    const site = DATA.site;
    const nav = site.navigation;
    const footerNav = nav.filter(n => ['about','services','portfolio','pricing','faq'].includes(n.id));
    $('#site-footer').innerHTML = `<footer class="site-footer"><div class="container">
      <div class="footer-top"><div class="footer-brand"><a class="brand" href="index.html"><span class="brand-symbol"><i></i></span><span class="brand-word">AT<span>Studio</span></span></a>
        <p>${esc(tr(site.footer.note))}</p><div class="social-row">${site.socials.map(s=>`<a class="social-link" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}">${esc(s.icon)}</a>`).join('')}</div></div>
        <div class="footer-col"><h4>${lang==='bn'?'এক্সপ্লোর':'Explore'}</h4>${footerNav.map(n=>`<a href="${esc(n.href)}">${esc(tr(n.label))}</a>`).join('')}</div>
        <div class="footer-col"><h4>${lang==='bn'?'সার্ভিস':'Services'}</h4><a href="services.html">${lang==='bn'?'গান রেকর্ডিং':'Song recording'}</a><a href="services.html">${lang==='bn'?'মিউজিক ভিডিও':'Music video'}</a><a href="services.html">${lang==='bn'?'এডিটিং ও পোস্ট':'Editing & post'}</a><a href="artists.html">${lang==='bn'?'আর্টিস্টদের জন্য':'For artists'}</a></div>
        <div class="footer-col"><h4>${lang==='bn'?'যোগাযোগ':'Get in touch'}</h4><a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a><a href="tel:${esc(site.contact.phoneLink)}">${esc(site.contact.phoneDisplay)}</a><a href="contact.html">${lang==='bn'?'পেমেন্ট ও যোগাযোগ':'Payments & contact'}</a><a href="terms.html">${lang==='bn'?'শেয়ার নীতি':'Revenue share terms'}</a></div>
      </div><div class="footer-bottom"><span>© ${new Date().getFullYear()} AT Studio. ${esc(tr(site.footer.copyright))}</span><span>${lang==='bn'?'Made for creators':'Made for creators'} · <a href="terms.html">${lang==='bn'?'নীতিমালা':'Terms'}</a></span></div>
    </div></footer>`;
  }

  function homePage() {
    const s = DATA.site;
    return `
      <section class="hero"><div class="container hero-grid">
        <div class="hero-copy"><div class="eyebrow reveal">${esc(tr(s.hero.eyebrow))}</div>
          <h1 class="display reveal">${esc(tr(s.hero.titleA))}<br><span class="accent">${esc(tr(s.hero.titleB))}</span></h1>
          <p class="hero-description reveal">${esc(tr(s.hero.copy))}</p>
          <div class="hero-actions reveal">${actionLink('contact.html',tr(s.hero.primary))}${actionLink('portfolio.html',tr(s.hero.secondary),'btn-outline')}</div>
        </div>
        <div class="hero-visual reveal"><div class="hero-photo"><img src="${esc(s.hero.image)}" alt="${esc(tr(s.hero.imageAlt))}" fetchpriority="high"></div><div class="hero-orbit"><div class="orbit-text">CREATE<br>RECORD<br>RELEASE</div></div><div class="sound-bars">${Array.from({length:13},(_,i)=>`<i style="height:${20+((i*17)%75)}%"></i>`).join('')}</div><div class="hero-sticker"><b>AT / 01</b><span>Sound meets vision</span></div></div>
      </div><div class="container hero-bottom"><span>INDEPENDENT MUSIC · VISUAL STORIES</span><span class="scroll-cue"><span class="mouse-icon"></span>${lang==='bn'?'স্ক্রল করে দেখুন':'Scroll to explore'}</span></div></section>
      <div class="marquee-wrap"><div class="marquee-track">${[...s.platforms,...s.platforms].map(p=>`<span class="marquee-item"><span class="platform-symbol">${esc(p.icon)}</span>${esc(p.name)}</span>`).join('')}</div></div>
      <section class="section"><div class="container about-grid"><div class="about-visual reveal"><div class="about-photo"><img src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1100&q=85" alt="Artist performing in a recording studio" loading="lazy"></div><div class="about-visual-note"><strong>AT.</strong><span>${lang==='bn'?'মিউজিক, মিডিয়া ও মোমেন্ট—এক জায়গায়।':'Music, media and moments — in one place.'}</span></div></div>
        <div class="about-copy"><div class="eyebrow reveal">${lang==='bn'?'আমরা কারা':'Who we are'}</div><h2 class="section-title reveal">${lang==='bn'?'শুধু গান নয়,\nতৈরি করি পরিচয়।':'Not just music.\nWe build identity.'}</h2><p class="reveal">${esc(tr(s.brand.description))} ${lang==='bn'?'আমরা শিল্পী, ক্রিয়েটর ও গল্পকারদের আইডিয়াকে পরিকল্পনা, প্রোডাকশন এবং ডিজিটাল রিলিজের মাধ্যমে সামনে আনতে কাজ করি।':'We help artists, creators and storytellers move ideas forward through planning, production and digital releases.'}</p><div class="stat-row">${s.stats.map(st=>`<div class="stat-item"><strong>${esc(st.value)}</strong><span>${esc(tr(st.label))}</span></div>`).join('')}</div><div class="reveal" style="margin-top:28px">${actionLink('about.html',lang==='bn'?'AT Studio সম্পর্কে':'More about AT Studio','btn-outline')}</div></div>
      </div></section>
      <section class="section section-tight" style="background:#141418"><div class="container">${sectionHeading(lang==='bn'?'আমাদের সার্ভিস':'What we do',lang==='bn'?'একটি আইডিয়া থেকে\nসম্পূর্ণ প্রোডাকশন।':'One idea.\nA complete production.',lang==='bn'?'রেকর্ডিং, ভিডিও, পোস্ট-প্রোডাকশন ও ডিজিটাল রিলিজ—আপনার প্রয়োজন অনুযায়ী সাপোর্ট।':'Recording, video, post-production and digital releases — support shaped around your needs.','services.html')}<div class="card-grid">${serviceCards(DATA.services,6)}</div></div></section>
      <section class="section"><div class="container">${sectionHeading(lang==='bn'?'কাজের প্রক্রিয়া':'The process',lang==='bn'?'সহজ, স্বচ্ছ,\nক্রিয়েটিভ।':'Simple, clear,\ncreative.',lang==='bn'?'প্রথম আলোচনা থেকে ফাইনাল ডেলিভারি—প্রতিটি ধাপে কী হবে তা আগে থেকেই পরিষ্কার।':'From the first conversation to final delivery, every step is agreed in advance.')}<div class="process-grid">${[
        [lang==='bn'?'কথা ও পরিকল্পনা':'Brief & plan',lang==='bn'?'আপনার লক্ষ্য, বাজেট ও রেফারেন্স বুঝে কাজের পরিধি ঠিক করি।':'We understand your goal, budget and references to define the scope.'],
        [lang==='bn'?'প্রি-প্রোডাকশন':'Pre-production',lang==='bn'?'কনসেপ্ট, সময়সূচি ও প্রয়োজনীয় প্রস্তুতি চূড়ান্ত করি।':'We finalise the concept, schedule and practical requirements.'],
        [lang==='bn'?'প্রোডাকশন':'Production',lang==='bn'?'রেকর্ডিং, শুটিং বা এডিটিং—সম্মত পরিকল্পনা অনুযায়ী কাজ করি।':'Recording, filming or editing follows the agreed plan.'],
        [lang==='bn'?'ডেলিভারি ও রিলিজ':'Delivery & release',lang==='bn'?'রিভিউ, ফাইনাল ফাইল ও প্রয়োজনীয় রিলিজ সাপোর্ট দিই।':'We handle review, final files and the agreed release support.']
      ].map((step,i)=>`<article class="process-step reveal"><span class="step-no">0${i+1} / 04</span><h3>${esc(step[0])}</h3><p>${esc(step[1])}</p></article>`).join('')}</div></div></section>
      <section class="section section-tight" style="background:#141418"><div class="container">${sectionHeading(lang==='bn'?'নির্বাচিত কাজ':'Selected work',lang==='bn'?'সাউন্ডের সঙ্গে\nভিজ্যুয়ালের সংযোগ।':'Where sound meets\nvisual storytelling.',lang==='bn'?'এখানে AT Studio-র সম্পন্ন প্রজেক্ট, থাম্বনেইল এবং YouTube ভিডিও যোগ হবে।':'Add completed AT Studio projects, thumbnails and YouTube videos here.','portfolio.html')}<div class="work-grid">${workCards(DATA.projects,2)}</div></div></section>
      <section class="share-band"><div class="container share-grid"><div class="share-number reveal">70<span style="font-size:.42em">%</span></div><div class="share-copy"><div class="eyebrow reveal">${lang==='bn'?'শিল্পীর সঙ্গে পার্টনারশিপ':'Artist-first partnership'}</div><h2 class="reveal">${lang==='bn'?'আপনার গান। আপনার অধিকার।':'Your music. Your rights.'}</h2><p class="reveal">${esc(tr(s.revenueNote))}</p><a class="text-link reveal" href="terms.html">${lang==='bn'?'শেয়ার নীতি পড়ুন':'Read revenue share terms'} <span>↗</span></a></div></div></section>
      <section class="section"><div class="container video-feature"><div><div class="eyebrow reveal">${lang==='bn'?'ভিডিও স্পটলাইট':'Video spotlight'}</div><h2 class="section-title reveal">${lang==='bn'?'আমাদের কাজ\nদেখুন, শুনুন।':'Watch the work.\nFeel the sound.'}</h2><p class="section-copy reveal">${lang==='bn'?'আপনার YouTube ভিডিও URL projects.json বা projects.json ফাইলে যোগ করলেই এখানে এমবেড হবে।':'Add your YouTube video URL in data/projects.json and it will be embedded here.'}</p><div class="reveal" style="margin-top:25px">${actionLink('portfolio.html',lang==='bn'?'সব ভিডিও দেখুন':'View all videos','btn-outline')}</div></div><div class="video-frame reveal">${videoMarkup(DATA.projects[0]?.youtubeUrl || '',lang==='bn'?'প্রথম ফিচার্ড ভিডিওর URL data/projects.json-এ যোগ করুন।':'Add the first featured video URL in data/projects.json.')}</div></div></section>
      <section class="section section-tight" style="background:#141418"><div class="container">${sectionHeading(lang==='bn'?'ক্লায়েন্টদের কথা':'Kind words',lang==='bn'?'একসঙ্গে কাজের\nঅভিজ্ঞতা।':'The experience\nof working together.',lang==='bn'?'নমুনা রিভিউগুলো প্রকৃত ক্লায়েন্টের অনুমতিপ্রাপ্ত মতামত দিয়ে বদলে নিন।':'Replace sample reviews with genuine, permission-approved client feedback.','reviews.html')}<div class="review-grid">${reviewCards(DATA.reviews.items,3)}</div></div></section>
      <section class="section"><div class="container"><div class="cta-panel reveal"><div class="eyebrow">${lang==='bn'?'আপনার পরবর্তী প্রজেক্ট':'Your next project'}</div><h2 class="section-title">${lang==='bn'?'আপনার আইডিয়াটা\nবাস্তবে নিয়ে আসি।':'Let’s bring your\nidea to life.'}</h2><div class="cta-actions">${actionLink('contact.html',lang==='bn'?'এখনই যোগাযোগ করুন':'Get in touch')}${actionLink('pricing.html',lang==='bn'?'প্যাকেজ দেখুন':'Explore pricing','btn-outline')}</div></div></div></section>`;
  }

  function aboutPage() {
    const s = DATA.site;
    return pageHero(lang==='bn'?'AT Studio সম্পর্কে':'About AT Studio',lang==='bn'?'আমরা সাউন্ডকে\nগল্পে রূপ দিই।':'We turn sound\ninto stories.',lang==='bn'?'AT Studio একটি ক্রিয়েটিভ মিউজিক ও ভিজ্যুয়াল প্রোডাকশন পার্টনার। শিল্পী, ক্রিয়েটর ও ফিল্মমেকারদের আইডিয়াকে পরিকল্পনা থেকে প্রকাশ পর্যন্ত এগিয়ে নিতে আমরা কাজ করি।':'AT Studio is a creative music and visual production partner. We help artists, creators and filmmakers move ideas from planning to publication.','About') + `
      <section class="section"><div class="container split-panel"><div class="photo-panel reveal"><img src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=85" alt="Music studio recording equipment" loading="lazy"></div><div class="copy-panel reveal"><div class="eyebrow">${lang==='bn'?'আমাদের লক্ষ্য':'Our mission'}</div><h2 class="section-title">${lang==='bn'?'ক্রিয়েটরদের জন্য একটি নির্ভরযোগ্য জায়গা।':'A reliable creative home for creators.'}</h2><p>${esc(tr(s.brand.description))}</p><p>${lang==='bn'?'আমরা শুধু একটি সার্ভিস বিক্রি করতে চাই না; চাই শিল্পীর লক্ষ্য, কাজের মান এবং স্বত্বের বিষয়গুলো শুরু থেকেই পরিষ্কার থাকুক।':'We aim to do more than deliver a service: the artist’s goals, quality expectations and rights should be clear from the start.'}</p>${actionLink('services.html',lang==='bn'?'আমাদের সার্ভিস দেখুন':'Explore our services','btn-outline')}</div></div></section>
      <section class="section section-tight" style="background:#141418"><div class="container">${sectionHeading(lang==='bn'?'আমাদের মূল্যবোধ':'Our values',lang==='bn'?'কাজের প্রতিটি ধাপে\nযা গুরুত্বপূর্ণ।':'What matters at\nevery step.')}<div class="card-grid">${[
        [lang==='bn'?'স্বচ্ছতা':'Transparency',lang==='bn'?'কাজের পরিধি, মূল্য, ডেলিভারি ও অধিকার লিখিতভাবে পরিষ্কার রাখা।':'Clear written scope, pricing, delivery expectations and rights.'],
        [lang==='bn'?'ক্রিয়েটিভিটি':'Creativity',lang==='bn'?'প্রতিটি শিল্পী ও প্রজেক্টের নিজস্ব পরিচয়কে সম্মান করা।':'Respecting the unique identity of every artist and project.'],
        [lang==='bn'?'সহযোগিতা':'Collaboration',lang==='bn'?'আইডিয়া থেকে ফাইনাল ডেলিভারি পর্যন্ত একসঙ্গে সিদ্ধান্ত নেওয়া।':'Making decisions together from the first idea to final delivery.']
      ].map((x,i)=>`<article class="plain-card reveal"><div class="card-number">0${i+1}</div><h3 style="margin-top:32px">${esc(x[0])}</h3><p>${esc(x[1])}</p></article>`).join('')}</div></div></section>
      <section class="section"><div class="container">${sectionHeading(lang==='bn'?'আমাদের প্রতিশ্রুতি':'Our commitment',lang==='bn'?'শিল্পীর সৃজনশীলতা\nসবার আগে।':'Artist creativity comes first.',esc(tr(s.revenueNote)))}<div class="stat-row reveal">${s.stats.map(st=>`<div class="stat-item"><strong>${esc(st.value)}</strong><span>${esc(tr(st.label))}</span></div>`).join('')}</div></div></section>
      <section class="section-tight"><div class="container"><div class="cta-panel reveal"><div class="eyebrow">${lang==='bn'?'চলুন শুরু করি':'Let’s begin'}</div><h2 class="section-title">${lang==='bn'?'আপনার গল্পটা আমাদের বলুন।':'Tell us the story you want to tell.'}</h2>${actionLink('contact.html',lang==='bn'?'যোগাযোগ করুন':'Contact AT Studio')}</div></div></section>`;
  }

  function servicesPage() {
    return pageHero(lang==='bn'?'আমাদের সার্ভিস':'Our services',lang==='bn'?'আইডিয়া থেকে\nরিলিজ পর্যন্ত।':'From the first idea\nto the final release.',lang==='bn'?'গান রেকর্ডিং, মিউজিক প্রোডাকশন, মিউজিক ভিডিও, নাটক, শর্ট ফিল্ম ও ভিডিও এডিটিং—প্রতিটি সার্ভিস আপনার প্রজেক্ট অনুযায়ী সাজানো হয়।':'Song recording, music production, music videos, drama, short films and video editing — every service is tailored to your project.','Services') + `
      <section class="section"><div class="container"><div class="detail-grid">${DATA.services.map(item=>`<article class="detail-card reveal" id="${esc(item.id)}"><img src="${esc(item.image)}" alt="${esc(tr(item.title))}" loading="lazy"><div><div class="eyebrow">${esc(item.number)} / AT SERVICE</div><h3>${esc(tr(item.title))}</h3><p>${esc(tr(item.description))}</p><ul class="check-list">${tr(item.includes).map(line=>`<li>${esc(line)}</li>`).join('')}</ul><a class="text-link" href="contact.html?service=${encodeURIComponent(item.id)}">${lang==='bn'?'এই সার্ভিস নিয়ে কথা বলুন':'Enquire about this'} <span>↗</span></a></div></article>`).join('')}</div></div></section>
      <section class="section section-tight" style="background:#141418"><div class="container"><div class="cta-panel reveal"><div class="eyebrow">${lang==='bn'?'কাস্টম প্রজেক্ট':'Custom project'}</div><h2 class="section-title">${lang==='bn'?'আপনার প্রয়োজন অনুযায়ী\nএকটি সমাধান তৈরি করি।':'Let’s shape a solution\naround your needs.'}</h2>${actionLink('contact.html',lang==='bn'?'কোটেশন নিন':'Request a quote')}</div></div></section>`;
  }

  function portfolioPage() {
    return pageHero(lang==='bn'?'আমাদের কাজ':'Selected projects',lang==='bn'?'প্রতিটি প্রজেক্টে\nএকটি নতুন গল্প।':'A new story\nin every project.',lang==='bn'?'এখানে আপনার সম্পন্ন গান, মিউজিক ভিডিও, নাটক, শর্ট ফিল্ম এবং সোশ্যাল কনটেন্টের থাম্বনেইল ও YouTube ভিডিও দেখানো যাবে।':'Showcase completed songs, music videos, drama, short films and social content with thumbnails and YouTube embeds here.','Portfolio') + `
      <section class="section"><div class="container"><div class="notice">${lang==='bn'?'পোর্টফোলিওতে নিজের প্রজেক্ট দেখাতে data/projects.json ফাইলে title, description, image এবং youtubeUrl আপডেট করুন। YouTube লিংক দিলে ভিডিও প্লে হবে।':'To show your own work, update title, description, image and youtubeUrl in data/projects.json. Adding a YouTube URL enables video playback.'}</div><div class="work-grid">${workCards(DATA.projects)}</div></div></section>
      <section class="section-tight" style="background:#141418"><div class="container">${sectionHeading(lang==='bn'?'প্ল্যাটফর্ম':'Platforms',lang==='bn'?'যেখানে আপনার অডিয়েন্স আছে।':'Meet your audience where they are.',lang==='bn'?'প্রজেক্টের ধরন ও অনুমোদিত ডিস্ট্রিবিউশন অনুযায়ী প্রাসঙ্গিক প্ল্যাটফর্মে কনটেন্ট প্রকাশে সহযোগিতা করি।':'We support release to relevant platforms based on project type and approved distribution.')}<div class="marquee-wrap" style="border:0;border-radius:12px">${DATA.site.platforms.map(p=>`<a class="platform-chip" href="${esc(p.url)}" target="_blank" rel="noopener"><span class="platform-symbol">${esc(p.icon)}</span>${esc(p.name)}</a>`).join('')}</div></div></section>`;
  }

  function artistsPage() {
    return pageHero(lang==='bn'?'শিল্পী ও ক্রিয়েটরদের জন্য':'For artists & creators',lang==='bn'?'আপনার সৃজনশীলতা।\nআমাদের সহযোগিতা।':'Your creativity.\nOur collaboration.',lang==='bn'?'নতুন শিল্পী, স্বাধীন মিউজিশিয়ান, কনটেন্ট ক্রিয়েটর এবং ফিল্মমেকার—আপনার পরবর্তী ধাপে পৌঁছাতে প্রয়োজনীয় সাপোর্ট খুঁজে নিন।':'Emerging artists, independent musicians, content creators and filmmakers — find the support you need for your next step.','For artists') + `
      <section class="section"><div class="container">${sectionHeading(lang==='bn'?'কারা কাজ করতে পারেন':'Who we work with',lang==='bn'?'আপনার স্টেজ\nযেখানেই হোক।':'Wherever you are\nin your creative journey.')}<div class="artist-grid">${DATA.artists.map(item=>`<article class="artist-card reveal"><div class="icon-box">${icon(item.icon)}</div><h3>${esc(tr(item.title))}</h3><p>${esc(tr(item.copy))}</p></article>`).join('')}</div></div></section>
      <section class="section section-tight" style="background:#141418"><div class="container split-panel"><div class="copy-panel reveal"><div class="eyebrow">${lang==='bn'?'শিল্পীর আয় ও অধিকার':'Artist share & rights'}</div><h2 class="section-title">70% <span class="accent">${lang==='bn'?'শিল্পীর জন্য':'for the artist'}</span></h2><p>${esc(tr(DATA.site.revenueNote))}</p><ul class="check-list"><li>${lang==='bn'?'প্রজেক্ট শুরুর আগে লিখিত শর্ত':'Written terms before project start'}</li><li>${lang==='bn'?'আয়ের হিসাব ও পেআউটের নিয়ম স্পষ্ট':'Clear revenue calculation and payout rules'}</li><li>${lang==='bn'?'কনটেন্ট ও মিউজিক রাইটস আলোচনা করে নির্ধারণ':'Content and music rights agreed together'}</li></ul><a class="text-link" href="terms.html">${lang==='bn'?'বিস্তারিত নীতিমালা':'Full terms'} <span>↗</span></a></div><div class="photo-panel reveal"><img src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1100&q=85" alt="Singer performing" loading="lazy"></div></div></section>
      <section class="section"><div class="container">${sectionHeading(lang==='bn'?'শুরু করার উপায়':'How to get started',lang==='bn'?'প্রথম মেসেজ থেকেই\nপরিকল্পনা শুরু।':'Start planning\nwith one message.')}<div class="process-grid">${[
        [lang==='bn'?'আপনার কাজ জানান':'Tell us your idea',lang==='bn'?'গান, ভিডিও, নাটক নাকি এডিটিং—কী করতে চান লিখুন।':'Tell us whether it is a song, video, drama or edit.'],
        [lang==='bn'?'রেফারেন্স শেয়ার করুন':'Share references',lang==='bn'?'ডেমো, উদাহরণ, সময়সীমা ও বাজেট জানান।':'Share demos, examples, timeline and budget.'],
        [lang==='bn'?'কোটেশন ও চুক্তি':'Quote & agreement',lang==='bn'?'কাজের পরিধি, মূল্য এবং অধিকার লিখিতভাবে ঠিক হবে।':'Scope, pricing and rights are agreed in writing.'],
        [lang==='bn'?'কাজ শুরু':'Create together',lang==='bn'?'পরিকল্পনা অনুযায়ী প্রোডাকশন শুরু হবে।':'Production begins according to the plan.']
      ].map((x,i)=>`<article class="process-step reveal"><span class="step-no">0${i+1}</span><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></article>`).join('')}</div></div></section><section class="section-tight"><div class="container"><div class="cta-panel reveal"><div class="eyebrow">${lang==='bn'?'আপনার পরবর্তী পদক্ষেপ':'Your next step'}</div><h2 class="section-title">${lang==='bn'?'আপনার গান বা আইডিয়াটা নিয়ে কথা বলি।':'Let’s talk about your song or idea.'}</h2>${actionLink('contact.html',lang==='bn'?'যোগাযোগ করুন':'Contact us')}</div></div></section>`;
  }

  function pricingPage() {
    return pageHero(lang==='bn'?'প্যাকেজ ও মূল্য':'Packages & pricing',lang==='bn'?'পরিষ্কার মূল্য।\nকাজ অনুযায়ী সমাধান।':'Clear pricing.\nThe right scope.',lang==='bn'?'নিচে প্রাথমিক প্যাকেজের নমুনা দেওয়া আছে। চূড়ান্ত খরচ নির্ভর করবে কাজের পরিধি, সময়, লোকেশন ও প্রয়োজনীয় রিসোর্সের ওপর।':'Explore draft starter packages below. Final pricing depends on scope, timeline, location and required resources.','Pricing') + `
      <section class="section"><div class="container"><div class="notice">${esc(tr(DATA.pricing.notice))}</div><div class="price-grid">${DATA.pricing.packages.map(p=>`<article class="price-card ${p.featured?'featured':''} reveal">${p.featured?`<span class="popular-tag">${lang==='bn'?'জনপ্রিয়':'Featured'}</span>`:''}<div class="eyebrow">AT STUDIO / PACKAGE</div><h3>${esc(tr(p.name))}</h3><div class="price">${esc(tr(p.price))}</div><div class="price-unit">${esc(tr(p.unit))}</div><p>${esc(tr(p.description))}</p><ul class="check-list">${tr(p.features).map(f=>`<li>${esc(f)}</li>`).join('')}</ul>${actionLink(`contact.html?service=${encodeURIComponent(p.id)}`,lang==='bn'?'কোটেশন নিন':'Get a quote',p.featured?'btn-primary':'btn-outline')}</article>`).join('')}</div><p class="form-hint" style="margin-top:20px">${esc(tr(DATA.pricing.disclaimer))}</p></div></section>
      <section class="section-tight" style="background:#141418"><div class="container">${sectionHeading(lang==='bn'?'পেমেন্ট অপশন':'Payment options',lang==='bn'?'সহজ লোকাল পেমেন্ট।':'Convenient local payments.',lang==='bn'?'bKash, Nagad, Rocket এবং ব্যাংক ট্রান্সফারের মাধ্যমে পেমেন্টের ব্যবস্থা রাখা হয়েছে। সঠিক অ্যাকাউন্ট তথ্য কোটেশনে নিশ্চিত করুন।':'Manual bKash, Nagad, Rocket and bank transfer options are available. Confirm verified account details in your quotation.')}<div class="payment-grid">${DATA.site.payments.map(p=>`<div class="payment-card"><b>${esc(tr(p.name))}</b><code>${esc(p.id==='bank'?'Bank details on invoice':p.number)}</code><span>${esc(tr(p.accountType))}</span></div>`).join('')}</div><p class="form-hint">${esc(tr(DATA.site.paymentNote))}</p></div></section>`;
  }

  function reviewsPage() {
    return pageHero(lang==='bn'?'রিভিউ':'Reviews',lang==='bn'?'ভালো কাজের গল্প\nমানুষের মুখে।':'Good work, told\nby real people.',lang==='bn'?'ক্লায়েন্ট ও শিল্পীদের কাজের অভিজ্ঞতা এখানে তুলে ধরুন। প্রকাশের আগে অবশ্যই প্রকৃত ও অনুমতিপ্রাপ্ত মতামত যুক্ত করুন।':'Feature the experiences of clients and artists here. Always use genuine feedback with permission before publishing.','Reviews') + `
      <section class="section"><div class="container"><div class="notice">${esc(tr(DATA.reviews.notice))}</div><div class="review-grid">${reviewCards(DATA.reviews.items)}</div></div></section>
      <section class="section-tight" style="background:#141418"><div class="container"><div class="cta-panel reveal"><div class="eyebrow">${lang==='bn'?'আপনার অভিজ্ঞতা':'Your experience'}</div><h2 class="section-title">${lang==='bn'?'AT Studio-র সঙ্গে কাজ করেছেন?':'Worked with AT Studio?'}</h2><p class="section-copy" style="margin-bottom:24px">${lang==='bn'?'আপনার মতামত আমাদের উন্নত হতে সাহায্য করে।':'Your feedback helps us improve.'}</p>${actionLink('contact.html',lang==='bn'?'আপনার মতামত পাঠান':'Share your feedback')}</div></div></section>`;
  }

  function faqPage() {
    return pageHero(lang==='bn'?'সাধারণ জিজ্ঞাসা':'Frequently asked questions',lang==='bn'?'কাজ শুরুর আগে\nযা জানা দরকার।':'What to know\nbefore we begin.',lang==='bn'?'সার্ভিস, গান রিলিজ, ৭০% শেয়ার, পেমেন্ট ও যোগাযোগ নিয়ে সাধারণ প্রশ্নের উত্তর।':'Answers about services, music releases, the 70% share, payment and getting in touch.','FAQ') + `
      <section class="section"><div class="container"><div class="accordion">${DATA.faq.map((item,i)=>`<article class="faq-item reveal ${i===0?'open':''}"><button class="faq-question" type="button" aria-expanded="${i===0?'true':'false'}"><span>${esc(tr(item.q))}</span><span>＋</span></button><div class="faq-answer"><p>${esc(tr(item.a))}</p></div></article>`).join('')}</div></div></section>
      <section class="section-tight" style="background:#141418"><div class="container"><div class="cta-panel reveal"><div class="eyebrow">${lang==='bn'?'আরও কিছু জানতে চান?':'Still have questions?'}</div><h2 class="section-title">${lang==='bn'?'আমাদের সঙ্গে সরাসরি কথা বলুন।':'Talk to our team directly.'}</h2>${actionLink('contact.html',lang==='bn'?'যোগাযোগ করুন':'Contact us')}</div></div></section>`;
  }

  function contactPage() {
    const c = DATA.contact;
    return pageHero(lang==='bn'?'যোগাযোগ':'Get in touch',tr(c.title),tr(c.intro),'Contact') + `
      <section class="section"><div class="container contact-grid"><div class="contact-info">
        <div class="contact-tile reveal"><small>${lang==='bn'?'ফোন / WhatsApp':'Phone / WhatsApp'}</small><strong>${esc(DATA.site.contact.phoneDisplay)}</strong><p>${esc(tr(DATA.site.contact.availability))}</p></div>
        <div class="contact-tile reveal"><small>Email</small><strong>${esc(DATA.site.contact.email)}</strong><p>${lang==='bn'?'ইমেইলে প্রজেক্টের বিস্তারিত পাঠাতে পারেন।':'Send project details by email.'}</p></div>
        <div class="contact-tile reveal"><small>${lang==='bn'?'অবস্থান':'Location'}</small><strong>${esc(tr(DATA.site.contact.location))}</strong><p>${lang==='bn'?'অনলাইন আলোচনা ও প্রজেক্টভিত্তিক বুকিং।':'Online consultations and project-based bookings.'}</p></div>
        <div class="contact-tile reveal"><small>${lang==='bn'?'সোশ্যাল মিডিয়া':'Social media'}</small><div class="social-row">${DATA.site.socials.map(s=>`<a class="social-link" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}">${esc(s.icon)}</a>`).join('')}</div></div>
      </div><form class="contact-form reveal" id="contact-form"><div class="eyebrow">${lang==='bn'?'প্রজেক্ট ইনকোয়ারি':'Project enquiry'}</div><h2 class="section-title" style="font-size:34px;margin:12px 0 25px">${lang==='bn'?'আপনার তথ্য দিন।':'Let’s get the details.'}</h2><div class="form-grid">
        <div class="field"><label for="contact-name">${esc(tr(c.formLabels.name))} *</label><input id="contact-name" name="name" type="text" required maxlength="80" placeholder="${lang==='bn'?'আপনার নাম লিখুন':'Enter your name'}"></div>
        <div class="field"><label for="contact-phone">${esc(tr(c.formLabels.phone))} *</label><input id="contact-phone" name="phone" type="tel" required maxlength="30" placeholder="01XXXXXXXXX"></div>
        <div class="field full"><label for="contact-subject">${esc(tr(c.formLabels.subject))} *</label><select id="contact-subject" name="subject" required><option value="">${lang==='bn'?'একটি অপশন বেছে নিন':'Choose a service'}</option>${c.subjects.map(o=>`<option value="${esc(o.value)}">${esc(tr(o.label))}</option>`).join('')}</select></div>
        <div class="field full"><label for="contact-message">${esc(tr(c.formLabels.message))} *</label><textarea id="contact-message" name="message" required maxlength="1200" placeholder="${lang==='bn'?'আপনার প্রজেক্ট, সময়সীমা ও বাজেট সম্পর্কে লিখুন...':'Describe your project, timeline and budget...'}"></textarea></div>
      </div><button class="btn btn-primary" type="submit">${esc(tr(c.formLabels.submit))} <span class="btn-arrow">↗</span></button><p class="form-hint">${esc(tr(c.formLabels.privacy))}</p></form></div></section>
      <section class="section-tight" style="background:#141418"><div class="container">${sectionHeading(lang==='bn'?'লোকাল পেমেন্ট':'Local payment methods',lang==='bn'?'bKash, Nagad, Rocket ও Bank।':'bKash, Nagad, Rocket & bank.',lang==='bn'?'ম্যানুয়াল পেমেন্টের জন্য নিচের তথ্য JSON ফাইল থেকে নিয়ন্ত্রণ করা হয়। টাকা পাঠানোর আগে AT Studio-র সঙ্গে তথ্য যাচাই করুন।':'Payment details below are controlled from JSON. Verify the details with AT Studio before transferring funds.')}<div class="payment-grid">${DATA.site.payments.map(p=>`<div class="payment-card"><b>${esc(tr(p.name))}</b><code>${esc(p.number)}</code><span>${esc(tr(p.accountType))}</span><button class="copy-btn" type="button" data-copy="${esc(p.number)}">${lang==='bn'?'নম্বর কপি করুন':'Copy details'}</button></div>`).join('')}</div><p class="form-hint">${esc(tr(DATA.site.paymentNote))}</p></div></section>`;
  }

  function termsPage() {
    return pageHero(lang==='bn'?'আয় ভাগাভাগি ও শর্ত':'Revenue share & terms',lang==='bn'?'শুরুতেই স্বচ্ছতা।\nশেষ পর্যন্ত আস্থা।':'Clarity from day one.\nTrust through delivery.',lang==='bn'?'৭০% শিল্পী শেয়ার, কাজের অধিকার, রিপোর্টিং এবং পেমেন্ট—প্রতিটি প্রজেক্টে লিখিতভাবে নির্ধারণের জন্য একটি সাধারণ নীতিমালা।':'A plain-language outline for agreeing artist share, work rights, reporting and payment in writing for every project.','Terms') + `
      <section class="section"><div class="container terms-copy"><div class="notice">${lang==='bn'?'এটি ওয়েবসাইটের সাধারণ তথ্য, আইনগত চুক্তি নয়। প্রতিটি প্রজেক্টে আলাদা লিখিত চুক্তি প্রয়োজন।':'This page is general website information, not a legal agreement. A separate written agreement is required for each project.'}</div>
        <h2>${lang==='bn'?'১. ৭০% শিল্পী / অধিকারীর শেয়ার':'1. 70% artist / rightsholder share'}</h2><p>${esc(tr(DATA.site.revenueNote))}</p>
        <h2>${lang==='bn'?'২. আয়ের হিসাব কীভাবে হবে':'2. How revenue is calculated'}</h2><p>${lang==='bn'?'চুক্তিতে স্পষ্ট করতে হবে ৭০% কোন আয়ের ওপর গণনা হবে—মোট প্রাপ্তি, নাকি প্ল্যাটফর্ম/ডিস্ট্রিবিউশন ফি ও অনুমোদিত খরচ বাদ দেওয়ার পরের অঙ্ক। কোনো অস্পষ্টতা রেখে কাজ শুরু করা উচিত নয়।':'The agreement must state whether the 70% is calculated on gross receipts or after platform/distribution fees and approved costs. Do not begin work with this point undefined.'}</p>
        <h2>${lang==='bn'?'৩. মিউজিক ও ভিডিওর অধিকার':'3. Music and video rights'}</h2><p>${lang==='bn'?'গানের মালিকানা, মাস্টার রাইটস, কম্পোজিশন, লিরিক, পারফরম্যান্স, ভিডিও ফুটেজ এবং ব্যবহারের অনুমতি—প্রতিটি আলাদাভাবে চিহ্নিত ও লিখিতভাবে সম্মত হতে হবে।':'Song ownership, master rights, composition, lyrics, performance, video footage and usage permissions should be identified separately and agreed in writing.'}</p>
        <h2>${lang==='bn'?'৪. রিপোর্টিং ও পেআউট':'4. Reporting and payout'}</h2><p>${lang==='bn'?'কোন প্ল্যাটফর্মের রিপোর্ট ব্যবহার হবে, কত ঘন ঘন রিপোর্ট দেওয়া হবে, ন্যূনতম পেআউট আছে কি না এবং পেমেন্টের সময়সীমা—চুক্তিতে উল্লেখ করুন।':'Specify which platform reports will be used, reporting frequency, any minimum payout and the payment timeline in the agreement.'}</p>
        <h2>${lang==='bn'?'৫. কোটেশন, রিভিশন ও ডেলিভারি':'5. Quotation, revisions and delivery'}</h2><p>${lang==='bn'?'প্রজেক্টের কাজের পরিধি, অন্তর্ভুক্ত রিভিশনের সংখ্যা, অতিরিক্ত কাজের চার্জ, ডেলিভারি ফরম্যাট ও সময়সীমা কোটেশনে লিখে নিন।':'Record project scope, included revisions, extra-work charges, delivery formats and deadlines in the quotation.'}</p>
        <h2>${lang==='bn'?'৬. পেমেন্ট নিরাপত্তা':'6. Payment safety'}</h2><p>${esc(tr(DATA.site.paymentNote))}</p><p>${lang==='bn'?'এই নীতিমালা প্রকাশের আগে প্রয়োজনে স্থানীয় আইনজীবীর মাধ্যমে যাচাই করে নিন।':'Have this policy reviewed by a local legal professional before publishing where appropriate.'}</p>
        <div style="margin-top:35px">${actionLink('contact.html',lang==='bn'?'চুক্তি ও প্রজেক্ট নিয়ে কথা বলুন':'Discuss an agreement')}</div>
      </div></section>`;
  }

  function videoIdFromUrl(url) {
    if (!url) return '';
    try {
      const parsed = new URL(url);
      let id = '';
      if (parsed.hostname.includes('youtu.be')) id = parsed.pathname.slice(1);
      else if (parsed.hostname.includes('youtube.com') || parsed.hostname.includes('youtube-nocookie.com')) {
        id = parsed.searchParams.get('v') || parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] || '';
      }
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
    } catch { return ''; }
  }
  function videoMarkup(url, message) {
    const id = videoIdFromUrl(url);
    if (id) return `<iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?rel=0" title="AT Studio video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    return `<div class="video-placeholder"><div><div class="play-button">▶</div><p>${esc(message)}</p></div></div>`;
  }

  function renderPage() {
    const map = {
      home: homePage,
      about: aboutPage,
      services: servicesPage,
      portfolio: portfolioPage,
      artists: artistsPage,
      pricing: pricingPage,
      reviews: reviewsPage,
      contact: contactPage,
      faq: faqPage,
      terms: termsPage
    };
    $('#page-content').innerHTML = (map[PAGE] || homePage)();
    document.documentElement.lang = lang;
    document.body.classList.toggle('lang-bn', lang === 'bn');
    document.body.classList.add('is-ready');
    renderHeader();
    renderFooter();
    bindInteractions();
    animatePage();
  }

  function toast(message) {
    const el = $('.toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function openVideo(url) {
    const id = videoIdFromUrl(url);
    if (!id) {
      toast(lang === 'bn' ? 'এই প্রজেক্টের YouTube URL data/projects.json ফাইলে যোগ করুন।' : 'Add a YouTube URL for this project in data/projects.json.');
      return;
    }
    let modal = $('#video-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'video-modal';
      modal.className = 'video-modal';
      modal.innerHTML = `<div class="video-modal-backdrop" data-close-video></div><div class="video-modal-box"><button class="video-modal-close" type="button" data-close-video aria-label="Close video">×</button><div class="video-modal-frame"></div></div>`;
      document.body.appendChild(modal);
    }
    $('.video-modal-frame', modal).innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0" title="AT Studio portfolio video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    modal.classList.add('open');
    document.body.classList.add('modal-open');
  }
  function closeVideo() {
    const modal = $('#video-modal');
    if (!modal) return;
    modal.classList.remove('open');
    $('.video-modal-frame', modal).innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  function bindInteractions() {
    $('[data-lang-toggle]')?.addEventListener('click', () => {
      lang = lang === 'bn' ? 'en' : 'bn';
      localStorage.setItem(LANGUAGE_KEY, lang);
      renderPage();
    });
    $('[data-menu-toggle]')?.addEventListener('click', (event) => {
      const button = event.currentTarget;
      const menu = $('.mobile-menu');
      const isOpen = menu.classList.toggle('open');
      button.setAttribute('aria-expanded', String(isOpen));
      button.textContent = isOpen ? '×' : '☰';
    });
    $$('.faq-question').forEach(button => button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      const willOpen = !item.classList.contains('open');
      $$('.faq-item').forEach(other => { other.classList.remove('open'); $('.faq-question', other)?.setAttribute('aria-expanded','false'); });
      if (willOpen) { item.classList.add('open'); button.setAttribute('aria-expanded','true'); }
    }));
    $$('[data-video]').forEach(button => button.addEventListener('click', () => openVideo(button.dataset.video)));
    $$('[data-close-video]').forEach(button => button.addEventListener('click', closeVideo));
    $$('[data-copy]').forEach(button => button.addEventListener('click', async () => {
      const value = button.dataset.copy || '';
      try { await navigator.clipboard.writeText(value); toast(lang==='bn'?'কপি হয়েছে':'Copied'); }
      catch { toast(lang==='bn'?'কপি করা যায়নি':'Could not copy'); }
    }));
    $('#contact-form')?.addEventListener('submit', submitContactForm);
    // Read a service/package query parameter and preselect the closest matching contact option.
    if (PAGE === 'contact') {
      const request = new URLSearchParams(location.search).get('service');
      if (request) {
        const select = $('#contact-subject');
        const option = [...select.options].find(o => o.value === request || (request === 'song-release' && o.value === 'music-release') || (request === 'recording-starter' && o.value === 'song-recording') || (request === 'video-edit' && o.value === 'video-editing'));
        if (option) select.value = option.value;
      }
    }
    window.addEventListener('keydown', e => { if (e.key === 'Escape') closeVideo(); }, {once:true});
  }

  function submitContactForm(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const subjectOption = DATA.contact.subjects.find(o => o.value === formData.get('subject'));
    const subject = subjectOption ? tr(subjectOption.label) : formData.get('subject');
    const message = [
      'AT Studio — Project Enquiry',
      `Name: ${formData.get('name')}`,
      `Phone: ${formData.get('phone')}`,
      `Service: ${subject}`,
      `Message: ${formData.get('message')}`
    ].join('\n');
    const whatsapp = String(DATA.site.contact.whatsapp || '').replace(/\D/g,'');
    if (whatsapp.length < 10 || whatsapp.includes('XXXXXXXX')) {
      toast(lang==='bn'?'প্রথমে data/site.json ফাইলে WhatsApp নম্বর সেট করুন।':'Set your WhatsApp number in data/site.json first.');
      return;
    }
    const url = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    toast(lang==='bn'?'WhatsApp-এ বার্তা প্রস্তুত হয়েছে':'Your message is ready in WhatsApp');
  }

  function animatePage() {
    const header = $('.site-header');
    const progress = $('.scroll-progress');
    const updateScroll = () => {
      header?.classList.toggle('is-scrolled', window.scrollY > 30);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    };
    window.addEventListener('scroll', updateScroll, {passive:true});
    updateScroll();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && window.Lenis) {
      try {
        const lenis = new Lenis({duration:1.05,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),smoothWheel:true,gestureOrientation:'vertical'});
        window.__atLenis = lenis;
        if (window.gsap) {
          gsap.ticker.add((time) => lenis.raf(time * 1000));
          gsap.ticker.lagSmoothing(0);
        } else {
          const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
          requestAnimationFrame(raf);
        }
      } catch (e) { /* Native scrolling remains available if smooth scrolling is unsupported. */ }
    }
    if (!prefersReduced && window.gsap) {
      if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
      $$('.reveal').forEach((el) => {
        gsap.fromTo(el, {y:28,opacity:0}, {y:0,opacity:1,duration:.8,ease:'power3.out',clearProps:'transform',scrollTrigger:{trigger:el,start:'top 90%',once:true}});
      });
      gsap.fromTo('.hero-copy .reveal', {y:35,opacity:0}, {y:0,opacity:1,duration:.95,stagger:.12,ease:'power3.out',delay:.12});
    } else {
      $$('.reveal').forEach(el => {el.style.opacity='1';el.style.transform='none';});
    }
    initCursor();
  }

  function initCursor() {
    const cursor = $('.cursor-vinyl');
    if (!cursor || !window.matchMedia('(pointer:fine)').matches) return;
    let x=0,y=0,tx=0,ty=0;
    window.addEventListener('mousemove',e=>{tx=e.clientX;ty=e.clientY;cursor.classList.add('is-visible');},{passive:true});
    const loop=()=>{x+=(tx-x)*.24;y+=(ty-y)*.24;cursor.style.left=`${x}px`;cursor.style.top=`${y}px`;requestAnimationFrame(loop);};
    requestAnimationFrame(loop);
    document.addEventListener('mouseover',e=>{if(e.target.closest('a,button,input,select,textarea'))cursor.classList.add('is-hover');});
    document.addEventListener('mouseout',e=>{if(e.target.closest('a,button,input,select,textarea'))cursor.classList.remove('is-hover');});
    document.addEventListener('mouseleave',()=>cursor.classList.remove('is-visible'));
  }

  async function init() {
    try {
      const keys = ['site','services','projects','artists','pricing','reviews','faq','contact'];
      const results = await Promise.all(keys.map(async key => {
        const response = await fetch(`data/${key}.json`, {cache:'no-cache'});
        if (!response.ok) throw new Error(`Could not load data/${key}.json`);
        return [key, await response.json()];
      }));
      DATA = Object.fromEntries(results);
      renderPage();
    } catch (error) {
      console.error(error);
      $('#page-content').innerHTML = `<section class="page-hero"><div class="container"><div class="eyebrow">AT STUDIO</div><h1 class="display">${lang==='bn'?'ডেটা লোড হয়নি।':'Unable to load the site data.'}</h1><p class="hero-description">${lang==='bn'?'GitHub Pages বা লোকাল সার্ভারে সাইটটি চালান এবং data ফোল্ডারের JSON ফাইলগুলো আছে কি না দেখুন।':'Run the site through a local server or GitHub Pages and make sure the JSON files exist in the data folder.'}</p></div></section>`;
    }
  }
  init();
})();
