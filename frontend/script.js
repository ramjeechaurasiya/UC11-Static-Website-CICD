/* CRAVE Department of Information Technology — static, interactive content. */

const topics = [
  { label: 'Programming', icon: '{ }', query: 'Programming' },
  { label: 'AI & Data', icon: '◎', query: 'AI' },
  { label: 'Cloud', icon: '☁', query: 'Cloud' },
  { label: 'Cybersecurity', icon: '◇', query: 'Security' },
  { label: 'Networks', icon: '⌘', query: 'Networks' },
  { label: 'Research', icon: '✳', query: 'Research' },
  { label: 'Projects', icon: '↗', query: 'Projects' },
  { label: 'Careers', icon: '★', query: 'Career' }
];

const opportunities = [
  { id: 'programming', title: 'Programming Foundations', category: 'academics', subtitle: 'Algorithms · Data Structures · Development', badge: 'CORE LEARNING', icon: '{ }', accent: '#d7e0c5', summary: 'Develop confidence in programming, problem solving and computational thinking.', detail: 'Start with programming concepts and data structures, then apply algorithmic reasoning through practical assignments and mini-projects.', tags: ['Programming', 'Algorithms', 'Projects'] },
  { id: 'software', title: 'Software Engineering', category: 'academics', subtitle: 'Design · Testing · Teamwork', badge: 'BUILD & SHIP', icon: '⌘', accent: '#e3d7cb', summary: 'Understand the complete lifecycle of designing and delivering reliable software.', detail: 'Explore requirements, architecture, version control, testing, documentation and collaborative development practices.', tags: ['Software', 'Projects', 'Design'] },
  { id: 'ai', title: 'AI & Data Exploration', category: 'research', subtitle: 'Data Analytics · Machine Learning', badge: 'EMERGING FIELD', icon: '◎', accent: '#d5e1e0', summary: 'Discover how data-driven methods help understand and solve complex problems.', detail: 'Explore data preparation, visualisation, introductory machine learning and the responsible use of intelligent systems.', tags: ['AI', 'Data', 'Research'] },
  { id: 'cloud', title: 'Cloud & DevOps', category: 'research', subtitle: 'Cloud Platforms · Automation · CI/CD', badge: 'PRACTICAL SKILLS', icon: '☁', accent: '#e7dfc9', summary: 'Learn how modern applications are built, delivered and operated.', detail: 'Investigate cloud fundamentals, infrastructure as code, automated pipelines, containers and deployment environments.', tags: ['Cloud', 'DevOps', 'Projects'] },
  { id: 'networks', title: 'Networks & Security', category: 'academics', subtitle: 'Networking · Cybersecurity · Systems', badge: 'CORE TECHNOLOGY', icon: '◇', accent: '#dad9e6', summary: 'Build a foundation in connected systems and secure computing practices.', detail: 'Study network layers, communication protocols, system fundamentals and essential security principles.', tags: ['Networks', 'Security', 'Cybersecurity'] },
  { id: 'labs', title: 'Hands-on Computing Labs', category: 'facilities', subtitle: 'Practice · Experimentation · Prototypes', badge: 'LEARNING SPACE', icon: '▣', accent: '#dce2cf', summary: 'Turn classroom concepts into working programs and experiments.', detail: 'Laboratory activities connect theory with practical programming, debugging, analysis and team-based demonstrations.', tags: ['Labs', 'Programming', 'Projects'] },
  { id: 'innovation', title: 'Student Projects & Innovation', category: 'students', subtitle: 'Buildathons · Portfolios · Collaboration', badge: 'STUDENT-LED', icon: '✳', accent: '#ead6ce', summary: 'Collaborate on ideas, prototypes and practical technology solutions.', detail: 'Students can explore problem statements, develop prototypes, collaborate in teams and showcase what they have learned.', tags: ['Projects', 'Research', 'Innovation'] },
  { id: 'careers', title: 'Career Development', category: 'students', subtitle: 'Skills · Interviews · Professional Growth', badge: 'NEXT STEPS', icon: '↗', accent: '#d3dfdd', summary: 'Prepare for opportunities with consistent learning and applied skills.', detail: 'Focus on technical foundations, problem solving, project portfolios, communication and professional development.', tags: ['Career', 'Placements', 'Skills'] },
  { id: 'research', title: 'Research & Exploration', category: 'research', subtitle: 'Inquiry · Experimentation · Publication', badge: 'INNOVATION', icon: '◈', accent: '#e3dccb', summary: 'Ask meaningful questions and explore emerging computing disciplines.', detail: 'Research-oriented activities may include literature exploration, experimental prototypes and evaluation of results.', tags: ['Research', 'AI', 'Innovation'] }
];

const slides = [
  { kicker: 'DISCOVER YOUR PATH', title: 'Learn by doing.', subtitle: 'From foundations to breakthrough ideas.', symbol: '{ }', href: '#academics' },
  { kicker: 'EXPLORE THE POSSIBILITIES', title: 'Build what matters.', subtitle: 'Creative solutions begin with curiosity.', symbol: '✳', href: '#opportunities' },
  { kicker: 'DISCOVER NEW TECHNOLOGY', title: 'Think beyond limits.', subtitle: 'Explore cloud, AI, networks and more.', symbol: '◎', href: '#facilities' },
  { kicker: 'GROW TOGETHER', title: 'Create your future.', subtitle: 'Collaborate, experiment and keep learning.', symbol: '↗', href: '#faculty' }
];

const grid = document.getElementById('restaurantGrid');
const categoryList = document.getElementById('categoryList');
const resultsCount = document.getElementById('resultsCount');
const searchInput = document.getElementById('search');
const overlay = document.getElementById('overlay');
const panel = document.getElementById('panel');
const panelContent = document.getElementById('panelContent');
let activeFilter = 'all';
let currentQuery = '';
let currentSlide = 0;
let slideTimer;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function renderTopics() {
  categoryList.innerHTML = topics.map(topic => `
    <button type="button" class="category department-category" data-topic="${escapeHTML(topic.query)}" aria-label="Explore ${escapeHTML(topic.label)}">
      <span class="category-image topic-disc" aria-hidden="true">${escapeHTML(topic.icon)}</span><strong>${escapeHTML(topic.label)}</strong>
    </button>`).join('');
}

function renderCards() {
  const sort = document.getElementById('sort').value;
  const filtered = opportunities.filter(item => {
    const withinCategory = activeFilter === 'all' || item.category === activeFilter;
    const searchText = [item.title, item.category, item.subtitle, item.summary, ...item.tags].join(' ').toLowerCase();
    return withinCategory && searchText.includes(currentQuery.toLowerCase());
  });
  if (sort === 'az') filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'za') filtered.sort((a, b) => b.title.localeCompare(a.title));
  resultsCount.textContent = `${filtered.length} area${filtered.length === 1 ? '' : 's'} to explore`;
  grid.innerHTML = filtered.length ? filtered.map((item, index) => `
    <article class="restaurant-card department-card" tabindex="0" role="button" aria-label="Learn more about ${escapeHTML(item.title)}" data-card="${escapeHTML(item.id)}" style="animation-delay:${Math.min(index * 45, 360)}ms">
      <div class="card-image department-card-art" style="--card-tone:${escapeHTML(item.accent)}"><span class="card-graphic" aria-hidden="true">${escapeHTML(item.icon)}</span><span class="card-badge">${escapeHTML(item.badge)}</span><span class="card-watermark" aria-hidden="true">CRAVE / IT</span></div>
      <div class="card-content"><div class="card-title-row"><h3>${escapeHTML(item.title)}</h3><span class="card-go" aria-hidden="true">↗</span></div><p class="cuisine">${escapeHTML(item.subtitle)}</p><p class="card-summary">${escapeHTML(item.summary)}</p><div class="card-meta"><span>${escapeHTML(item.category.toUpperCase())}</span><span class="card-offer">Explore details ↗</span></div></div>
    </article>`).join('') : `<div class="empty"><div class="empty-icon">⌕</div><h3>No matches found.</h3><p>Try another keyword or choose All areas.</p><button type="button" class="primary" id="clearSearch">Reset filters</button></div>`;
}

function setQuery(query) {
  currentQuery = query.trim();
  searchInput.value = currentQuery;
  activeFilter = 'all';
  document.querySelectorAll('[data-filter]').forEach(button => button.classList.toggle('active', button.dataset.filter === 'all'));
  renderCards();
  document.getElementById('opportunities').scrollIntoView({ behavior: 'smooth' });
}

function openDetail(item) {
  if (!item) return;
  panelContent.innerHTML = `<div class="panel-head"><h2>${escapeHTML(item.title)}</h2><button class="icon-btn" type="button" data-close aria-label="Close details">×</button></div>
    <div class="panel-body"><div class="department-panel-art" style="--card-tone:${escapeHTML(item.accent)}"><span>${escapeHTML(item.icon)}</span><small>CRAVE / DEPARTMENT OF IT</small></div>
    <div class="eyebrow">✳ ${escapeHTML(item.badge)}</div><h3>${escapeHTML(item.subtitle)}</h3><p>${escapeHTML(item.detail)}</p><div class="panel-tags">${item.tags.map(tag => `<span>${escapeHTML(tag)}</span>`).join('')}</div><div class="panel-banner">Explore this topic through department learning activities and projects. Specific offerings are subject to the official curriculum.</div><a class="primary full" href="#academics" data-close-link>View department academics ↗</a></div>`;
  overlay.hidden = false;
  panel.hidden = false;
  document.body.classList.add('panel-open');
  panel.querySelector('[data-close]').focus();
}

function closeDetail() {
  overlay.hidden = true;
  panel.hidden = true;
  document.body.classList.remove('panel-open');
}

function renderSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  const slide = slides[currentSlide];
  document.getElementById('slideNumber').textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  document.getElementById('heroKicker').textContent = slide.kicker;
  document.getElementById('heroDish').textContent = slide.title;
  document.getElementById('heroSub').textContent = slide.subtitle;
  document.querySelector('.round-arrow').setAttribute('href', slide.href);
  document.getElementById('heroImage').innerHTML = `<div class="hero-illustration" aria-hidden="true"><div class="hero-device"><span class="device-top"><i></i><i></i><i></i></span><span class="device-code">${escapeHTML(slide.symbol)}</span><span class="device-caption">INFORMATION TECHNOLOGY</span><span class="device-lines"><i></i><i></i><i></i></span></div><span class="hero-float float-a">01 / LEARN</span><span class="hero-float float-b">02 / CREATE</span></div>`;
  document.getElementById('heroDots').innerHTML = slides.map((_, i) => `<button type="button" class="${i === currentSlide ? 'active' : ''}" data-slide="${i}" aria-label="Go to feature ${i+1}" aria-pressed="${i === currentSlide}"></button>`).join('');
}

function rotateSlides() { clearInterval(slideTimer); if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) slideTimer = setInterval(() => renderSlide(currentSlide + 1), 6500); }

renderTopics();
renderCards();
renderSlide(0);
rotateSlides();

document.getElementById('searchForm').addEventListener('submit', event => { event.preventDefault(); setQuery(searchInput.value); });
document.querySelectorAll('[data-query]').forEach(button => button.addEventListener('click', () => setQuery(button.dataset.query)));
categoryList.addEventListener('click', event => { const button = event.target.closest('[data-topic]'); if (button) setQuery(button.dataset.topic); });
document.getElementById('filters').addEventListener('click', event => { const button = event.target.closest('[data-filter]'); if (!button) return; activeFilter = button.dataset.filter; document.querySelectorAll('[data-filter]').forEach(b => b.classList.toggle('active', b === button)); renderCards(); });
document.getElementById('sort').addEventListener('change', renderCards);
grid.addEventListener('click', event => { const card = event.target.closest('[data-card]'); if (card) openDetail(opportunities.find(item => item.id === card.dataset.card)); if (event.target.id === 'clearSearch') setQuery(''); });
grid.addEventListener('keydown', event => { if (!['Enter', ' '].includes(event.key)) return; const card = event.target.closest('[data-card]'); if (card) { event.preventDefault(); openDetail(opportunities.find(item => item.id === card.dataset.card)); } });
document.getElementById('heroDots').addEventListener('click', event => { const button = event.target.closest('[data-slide]'); if (button) { renderSlide(Number(button.dataset.slide)); rotateSlides(); } });
overlay.addEventListener('click', closeDetail);
panel.addEventListener('click', event => { if (event.target.closest('[data-close]') || event.target.closest('[data-close-link]')) closeDetail(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) closeDetail(); });
const navLinks = [...document.querySelectorAll('.desktop-nav .nav-link')];
navLinks.forEach(link => link.addEventListener('click', () => { navLinks.forEach(item => item.classList.toggle('active', item === link)); }));
