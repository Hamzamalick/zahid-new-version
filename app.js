const items = document.querySelectorAll(".faq-item");

items.forEach((item) => {
  item.querySelector(".faq-question").addEventListener("click", () => {
    // close others (accordion behavior)
    items.forEach((i) => {
      if (i !== item) i.classList.remove("active");
    });

    // toggle current
    item.classList.toggle("active");
  });
});

const hamburger = document.getElementById("hamburger");
const menu = document.getElementById("mobileMenu");
const overlay = document.getElementById("overlay");

hamburger?.addEventListener("click", () => {
  menu.classList.toggle("active");
  overlay.classList.toggle("active");
});

overlay?.addEventListener("click", () => {
  menu.classList.remove("active");
  overlay.classList.remove("active");
});

function getYouTubeId(url) {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.replace(/^www\./, "");

    let videoId = null;

    // Short YouTube URL
    if (hostname === "youtu.be") {
      videoId = parsedUrl.pathname.split("/")[1];
    }

    // Standard YouTube URL
    else if (hostname === "youtube.com" || hostname === "m.youtube.com") {
      if (parsedUrl.pathname === "/watch") {
        videoId = parsedUrl.searchParams.get("v");
      } else if (
        parsedUrl.pathname.startsWith("/embed/") ||
        parsedUrl.pathname.startsWith("/shorts/") ||
        parsedUrl.pathname.startsWith("/live/")
      ) {
        videoId = parsedUrl.pathname.split("/")[2];
      }
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(videoId || "") ? videoId : null;
  } catch {
    return null;
  }
}

/* Stop YouTube Video */

function stopYouTubeVideo(card) {
  const iframe = card.querySelector("iframe");

  if (iframe) {
    iframe.remove();
  }

  card.classList.remove("is-playing");
}

const STRAPI_URL = 'http://localhost:1337';
const categoryNames = {banking:'Banking Innovation', ai:'Artificial Intelligence', design:'Design & Innovation'};
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function imageUrl(post) {
  const url = post.thumbnail?.url;
  if (url) { try { const parsed = new URL(url, STRAPI_URL); if (['http:','https:'].includes(parsed.protocol)) return parsed.href; } catch {} }
  return './assets/b1.png';
}
function meta(post) {
  const date = post.date ? new Date(post.date+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '';
  return [date, post.readingTime && post.postType !== 'video' ? `${post.readingTime} min read` : ''].filter(Boolean).join(' | ');
}
function card(post, home) {
  const video = post.postType === 'video';
  const id = video ? getYouTubeId(post.youtubeUrl) : null;
  const href = `./${video?'blog-video':'blog-detail'}.html?slug=${encodeURIComponent(post.slug)}`;
  const img = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : imageUrl(post);
  return `<div class="b-elem" data-category="${esc(post.category)}"><div class="b-elem-top${video && !home ? ' youtube-video':''}" data-video="${esc(post.youtubeUrl)}"><img ${video?'class="video-thumbnail"':''} src="${esc(img)}" alt="${esc(post.title)}">${home?'':`<div class="blog-type"><img src="./icons/${video?'v-white':'blog'}.svg" alt=""><span>${video?'Video':'Blog'}</span></div>${video?'<button type="button" class="video-play" aria-label="Play video"><img src="./icons/v-red.svg" alt=""></button>':''}`}</div><div class="b-elem-bottom"><h4>${esc((categoryNames[post.category] || post.category || '').toUpperCase())}</h4><h3><a href="${esc(href)}">${esc(post.title)}</a></h3><span class="blog-meta">${esc(meta(post))}</span></div></div>`;
}
async function fetchPosts(params = {}) {
  const posts = []; let page = 1; let pageCount;
  do {
    const query = new URLSearchParams({populate:'thumbnail',sort:'date:desc','pagination[page]':String(page),'pagination[pageSize]':'25',...params});
    const response = await fetch(`${STRAPI_URL}/api/blogs?${query}`);
    if (!response.ok) throw new Error(`Strapi HTTP ${response.status}`);
    const result = await response.json(); posts.push(...result.data); pageCount = result.meta?.pagination?.pageCount || 1; page++;
  } while(page <= pageCount);
  return posts;
}
function initCards(grid) {
  grid.querySelectorAll('.youtube-video').forEach(card => {
    const id = getYouTubeId(card.dataset.video); const btn = card.querySelector('.video-play');
    if (!id) { btn.disabled = true; return; }
    btn.addEventListener('click', () => {
      document.querySelectorAll('.youtube-video').forEach(stopYouTubeVideo);
      const iframe = document.createElement('iframe'); iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`; iframe.title='YouTube video player'; iframe.allow='autoplay; encrypted-media; picture-in-picture'; iframe.allowFullscreen=true; iframe.referrerPolicy='strict-origin-when-cross-origin'; card.append(iframe); card.classList.add('is-playing');
    });
  });
}
async function initPosts() {
  const grid = document.querySelector('[data-posts]'); if (!grid) return;
  const detail = document.querySelector('[data-detail]');
  try {
    let posts = await fetchPosts();
    if (detail) {
      const slug = new URLSearchParams(location.search).get('slug');
      const post = posts.find(p => p.slug === slug && p.postType === detail.dataset.detail);
      if (!post) throw new Error('Post not found');
      document.title = `${post.title} | Innovosight`;
      const hero = document.querySelector('.blog-detail-hero'); const id = getYouTubeId(post.youtubeUrl);
      const image = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : imageUrl(post);
      hero.style.backgroundImage = `linear-gradient(to top,rgba(0,0,0,.85),rgba(0,0,0,.1)),url(${JSON.stringify(image)})`;
      hero.querySelector('.blog-detail-content').innerHTML = `<div class="blog-type"><img src="./icons/${post.postType==='video'?'v-white':'blog'}.svg" alt=""><span>${post.postType==='video'?'Video':'Blog'}</span></div><h1>${esc(post.title)}</h1><span class="blog-meta">${esc(meta(post))}</span>`;
      if (post.content) { if (window.marked && window.DOMPurify) detail.innerHTML = DOMPurify.sanitize(marked.parse(post.content)); else detail.textContent = post.content; }
      if (id && post.postType==='video') { const iframe = document.createElement('iframe'); iframe.src=`https://www.youtube.com/embed/${id}`; iframe.title=post.title; iframe.allowFullscreen=true; iframe.referrerPolicy='strict-origin-when-cross-origin'; detail.prepend(iframe); }
      posts = posts.filter(p => p.slug !== slug && p.category === post.category).slice(0,3);
    } else if (grid.dataset.posts==='home') posts = posts.filter(p=>p.featured).slice(0,3);
    const render = category => { const visible = posts.filter(p=>category==='all'||p.category===category); grid.innerHTML=visible.length?visible.map(p=>card(p,grid.dataset.posts==='home')).join(''):'<p class="posts-message">No posts found.</p>'; initCards(grid); };
    render('all');
    const buttons = document.querySelectorAll('.filter-btn'); buttons.forEach(btn=>btn.addEventListener('click',()=>{buttons.forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));});render(btn.dataset.filter);}));
  } catch(error) { console.error(error); grid.innerHTML='<p class="posts-message">Unable to load posts. Check that Strapi is running.</p>'; if(detail) document.querySelector('.blog-detail-content h1').textContent='Unable to load post'; }
}
initPosts();
