/* ========================================
   FAQ Accordion
======================================== */

const items = document.querySelectorAll(".faq-item");

items.forEach((item) => {
  item.querySelector(".faq-question").addEventListener("click", () => {
    items.forEach((i) => {
      if (i !== item) i.classList.remove("active");
    });

    item.classList.toggle("active");
  });
});

/* ========================================
   Mobile Navigation
======================================== */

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

/* ========================================
   YouTube Video ID
======================================== */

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

/* ========================================
   Stop YouTube Video
======================================== */

function stopYouTubeVideo(card) {
  const iframe = card.querySelector("iframe");

  if (iframe) {
    iframe.remove();
  }

  card.classList.remove("is-playing");
}

/* ========================================
   Strapi Configuration
======================================== */

const STRAPI_URL = "https://cms.innovosight.com";

const POSTS_PER_PAGE = 12;

const categoryNames = {
  banking: "Banking Innovation",
  ai: "Artificial Intelligence",
  design: "Design & Innovation",
};

/* ========================================
   Escape HTML
======================================== */

const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

/* ========================================
   Blog Image URL
======================================== */

function imageUrl(post) {
  const url = post.thumbnail?.url;

  if (url) {
    try {
      const parsed = new URL(url, STRAPI_URL);

      if (["http:", "https:"].includes(parsed.protocol)) {
        return parsed.href;
      }
    } catch {}
  }

  return "./assets/b1.png";
}

/* ========================================
   Blog Date & Reading Time
======================================== */

function meta(post) {
  const date = post.date
    ? new Date(post.date + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return [
    date,
    post.readingTime && post.postType !== "video"
      ? `${post.readingTime} min read`
      : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

/* ========================================
   Dynamic Blog Card
======================================== */

function card(post, home) {
  const video = post.postType === "video";

  const id = video ? getYouTubeId(post.youtubeUrl) : null;

  const href = `./${
    video ? "blog-video" : "blog-detail"
  }.html?slug=${encodeURIComponent(post.slug)}`;

  const img = id
    ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
    : imageUrl(post);

  return `
    <div class="b-elem"
         data-category="${esc(post.category)}">

      <div class="b-elem-top${video && !home ? " youtube-video" : ""}"
      data-video="${esc(post.youtubeUrl)}">

        <img
          ${video ? 'class="video-thumbnail"' : ""}
          src="${esc(img)}"
          alt="${esc(post.title)}"
        >

        ${
          home
            ? ""
            : `
              <div class="blog-type">
                <img src="./icons/${video ? "v-white" : "blog"}.svg" alt="">

                <span>${video ? "Video" : "Blog"}</span>
              </div>

              ${
                video
                  ? `
                    <button type="button"
                            class="video-play"
                            aria-label="Play video">
                      <img src="./icons/v-red.svg" alt="">
                    </button>
                  `
                  : ""
              }
            `
        }

      </div>

      <div class="b-elem-bottom">

        <h4>
          ${esc(
            (categoryNames[post.category] || post.category || "").toUpperCase(),
          )}
        </h4>

        <h3>
          <a href="${esc(href)}">
            ${esc(post.title)}
          </a>
        </h3>

        <span class="blog-meta">
          ${esc(meta(post))}
        </span>

      </div>

    </div>
  `;
}

/* ========================================
   Fetch Posts From Strapi
======================================== */

async function fetchPosts(params = {}) {
  const query = new URLSearchParams({
    populate: "thumbnail",
    sort: "date:desc,documentId:asc",
    "pagination[page]": "1",
    "pagination[pageSize]": String(POSTS_PER_PAGE),
    ...params,
  });

  const response = await fetch(`${STRAPI_URL}/api/blogs?${query}`);

  if (!response.ok) {
    throw new Error(`Strapi HTTP ${response.status}`);
  }

  return await response.json();
}

/* ========================================
   Initialize YouTube Video Cards
======================================== */

function initCards(grid) {
  grid.querySelectorAll(".youtube-video").forEach((card) => {
    const id = getYouTubeId(card.dataset.video);
    const btn = card.querySelector(".video-play");

    if (!btn) return;

    if (!id) {
      btn.disabled = true;
      return;
    }

    btn.addEventListener("click", () => {
      document.querySelectorAll(".youtube-video").forEach(stopYouTubeVideo);

      const iframe = document.createElement("iframe");

      iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;

      iframe.title = "YouTube video player";

      iframe.allow = "autoplay; encrypted-media; picture-in-picture";

      iframe.allowFullscreen = true;

      iframe.referrerPolicy = "strict-origin-when-cross-origin";

      card.append(iframe);

      card.classList.add("is-playing");
    });
  });
}

/* ========================================
   Dynamic Blog Pagination
======================================== */

async function initBlogPagination(grid) {
  const pagination = document.getElementById("blogPagination");

  const paginationInfo = document.getElementById("paginationInfo");

  const buttons = document.querySelectorAll(".filter-btn");

  let currentPage = 1;
  let currentCategory = "all";
  let totalPages = 1;
  let requestId = 0;

  /* Load Blogs */

  async function loadPosts(scroll = false) {
    const activeRequest = ++requestId;

    grid.innerHTML = `
      <p class="posts-message">Loading posts...</p>
    `;

    pagination.innerHTML = "";
    paginationInfo.textContent = "";

    try {
      const params = {
        "pagination[page]": String(currentPage),
        "pagination[pageSize]": String(POSTS_PER_PAGE),
      };

      // Category filtering
      if (currentCategory !== "all") {
        params["filters[category][$eq]"] = currentCategory;
      }

      const result = await fetchPosts(params);

      // Ignore outdated requests
      if (activeRequest !== requestId) return;

      const posts = result.data;
      const pageData = result.meta.pagination;

      totalPages = pageData.pageCount;

      // Handle deleted posts
      if (currentPage > totalPages && totalPages > 0) {
        currentPage = totalPages;
        return loadPosts(scroll);
      }

      // Render blogs
      grid.innerHTML = posts.length
        ? posts.map((post) => card(post, false)).join("")
        : '<p class="posts-message">No posts found.</p>';

      initCards(grid);

      renderPagination();

      // Show total posts information
      if (pageData.total > 0) {
        const start = (currentPage - 1) * POSTS_PER_PAGE + 1;

        const end = Math.min(currentPage * POSTS_PER_PAGE, pageData.total);

        paginationInfo.textContent = `Showing ${start}–${end} of ${pageData.total} posts`;
      } else {
        paginationInfo.textContent = "0 posts found";
      }

      // Scroll to top of blogs section
      if (scroll) {
        document.querySelector(".blogs-page-header")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    } catch (error) {
      if (activeRequest !== requestId) return;

      console.error(error);

      grid.innerHTML = `
        <p class="posts-message">
          Unable to load posts. Check that Strapi is running.
        </p>
      `;

      pagination.innerHTML = "";
      paginationInfo.textContent = "";
    }
  }

  /* Create Pagination Button */

  function createButton(label, page, disabled = false, active = false) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;
    button.disabled = disabled;

    if (active) {
      button.classList.add("active");
      button.setAttribute("aria-current", "page");
    }

    button.addEventListener("click", () => {
      if (page === currentPage || page < 1 || page > totalPages) {
        return;
      }

      currentPage = page;

      loadPosts(true);
    });

    pagination.appendChild(button);
  }

  /* Generate Pagination */

  function renderPagination() {
    pagination.innerHTML = "";

    // Hide pagination if only one page
    if (totalPages <= 1) return;

    // Previous button
    createButton("‹ Prev", currentPage - 1, currentPage === 1);

    let visiblePages;

    // Show all numbers for smaller page counts
    if (totalPages <= 5) {
      visiblePages = Array.from(
        { length: totalPages },
        (_, index) => index + 1,
      );
    } else {
      // Compact pagination for larger page counts
      const pages = new Set([
        1,
        totalPages,
        currentPage - 1,
        currentPage,
        currentPage + 1,
      ]);

      if (currentPage <= 2) {
        pages.add(2);
        pages.add(3);
      }

      if (currentPage >= totalPages - 1) {
        pages.add(totalPages - 1);
        pages.add(totalPages - 2);
      }

      visiblePages = [...pages]
        .filter((page) => page >= 1 && page <= totalPages)
        .sort((a, b) => a - b);
    }

    let previousPage = 0;

    visiblePages.forEach((page) => {
      // Add dots between missing page numbers
      if (previousPage && page - previousPage > 1) {
        const dots = document.createElement("span");

        dots.textContent = "...";

        pagination.appendChild(dots);
      }

      createButton(page, page, false, page === currentPage);

      previousPage = page;
    });

    // Next button
    createButton("Next ›", currentPage + 1, currentPage === totalPages);
  }

  /* Category Filters */

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((button) => {
        button.classList.toggle("active", button === btn);

        button.setAttribute("aria-pressed", String(button === btn));
      });

      currentCategory = btn.dataset.filter;

      // Reset to first page on category change
      currentPage = 1;

      loadPosts();
    });
  });

  /* Initial Load */

  await loadPosts();
}

/* ========================================
   Initialize Strapi Posts
======================================== */

async function initPosts() {
  const grid = document.querySelector("[data-posts]");

  if (!grid) return;

  const detail = document.querySelector("[data-detail]");

  /* Blogs Listing Page */

  if (
    grid.dataset.posts === "all" &&
    !detail &&
    document.getElementById("blogPagination") &&
    document.getElementById("paginationInfo")
  ) {
    await initBlogPagination(grid);
    return;
  }

  try {
    let posts = [];

    /* ====================================
       Blog Detail & Video Detail Page
    ==================================== */

    if (detail) {
      const slug = new URLSearchParams(location.search).get("slug");

      if (!slug) {
        throw new Error("Post not found");
      }

      const result = await fetchPosts({
        "filters[slug][$eq]": slug,
        "filters[postType][$eq]": detail.dataset.detail,
        "pagination[pageSize]": "1",
      });

      const post = result.data[0];

      if (!post) {
        throw new Error("Post not found");
      }

      // Update page title
      document.title = `${post.title} | Innovosight`;

      const hero = document.querySelector(".blog-detail-hero");

      const id = getYouTubeId(post.youtubeUrl);

      const image = id
        ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
        : imageUrl(post);

      // Update hero background
      hero.style.backgroundImage = `
        linear-gradient(
          to top,
          rgba(0,0,0,.85),
          rgba(0,0,0,.1)
        ),
        url(${JSON.stringify(image)})
      `;

      // Update hero content
      hero.querySelector(".blog-detail-content").innerHTML = `
        <div class="blog-type">

          <img src="./icons/${
            post.postType === "video" ? "v-white" : "blog"
          }.svg" alt="">

          <span>
            ${post.postType === "video" ? "Video" : "Blog"}
          </span>

        </div>

        <h1>${esc(post.title)}</h1>

        <span class="blog-meta">
          ${esc(meta(post))}
        </span>
      `;

      /* Blog Content */

      if (post.content) {
        if (window.marked && window.DOMPurify) {
          detail.innerHTML = DOMPurify.sanitize(marked.parse(post.content));
        } else {
          detail.textContent = post.content;
        }
      }

      /* Video Detail */

      if (id && post.postType === "video") {
        const iframe = document.createElement("iframe");

        iframe.src = `https://www.youtube.com/embed/${id}`;

        iframe.title = post.title;

        iframe.allowFullscreen = true;

        iframe.referrerPolicy = "strict-origin-when-cross-origin";

        detail.prepend(iframe);
      }

      /* Related Blogs */

      const related = await fetchPosts({
        "filters[category][$eq]": post.category,
        "filters[slug][$ne]": slug,
        "pagination[pageSize]": "3",
      });

      posts = related.data;
    } else if (grid.dataset.posts === "home") {

    /* ====================================
       Homepage Featured Blogs
    ==================================== */
      const result = await fetchPosts({
        "filters[featured][$eq]": "true",
        "pagination[pageSize]": "3",
      });

      posts = result.data;
    } else {

    /* ====================================
       Default Blogs
    ==================================== */
      const result = await fetchPosts();

      posts = result.data;
    }

    /* Render Blog Cards */

    grid.innerHTML = posts.length
      ? posts.map((post) => card(post, grid.dataset.posts === "home")).join("")
      : '<p class="posts-message">No posts found.</p>';

    initCards(grid);
  } catch (error) {
    console.error(error);

    grid.innerHTML = `
      <p class="posts-message">
        Unable to load posts. Check that Strapi is running.
      </p>
    `;

    if (detail) {
      const heading = document.querySelector(".blog-detail-content h1");

      if (heading) {
        heading.textContent = "Unable to load post";
      }
    }
  }
}

/* ========================================
   Start Application
======================================== */

initPosts();
