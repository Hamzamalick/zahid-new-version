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

hamburger.addEventListener("click", () => {
  menu.classList.toggle("active");
  overlay.classList.toggle("active");
});

overlay.addEventListener("click", () => {
  menu.classList.remove("active");
  overlay.classList.remove("active");
});

/* ===================== */
/* Blog Video Functionality */

const blogVideos = document.querySelectorAll(".blogs-page .blog-video");

blogVideos.forEach((video) => {
  const card = video.closest(".b-elem-top");
  const playBtn = card.querySelector(".video-play");

  // Play video on button click
  playBtn.addEventListener("click", async () => {
    try {
      await video.play();
    } catch (error) {
      console.error("Video could not play:", error);
    }
  });

  // When video starts playing
  video.addEventListener("play", () => {
    // Pause all other videos
    blogVideos.forEach((otherVideo) => {
      if (otherVideo !== video) {
        otherVideo.pause();
      }
    });

    video.controls = true;
    card.classList.add("is-playing");
  });

  // When video is paused
  video.addEventListener("pause", () => {
    video.controls = false;
    card.classList.remove("is-playing");
  });

  // When video ends
  video.addEventListener("ended", () => {
    video.controls = false;
    video.currentTime = 0;
    card.classList.remove("is-playing");
  });
});

/* ===================== */
/* YouTube Video Functionality */

const youtubeVideos = document.querySelectorAll(".blogs-page .youtube-video");

/* Extract YouTube Video ID */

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

/* Initialize YouTube Cards */

youtubeVideos.forEach((card) => {
  const videoUrl = card.dataset.video;
  const videoId = getYouTubeId(videoUrl);

  const thumbnail = card.querySelector(".video-thumbnail");
  const playBtn = card.querySelector(".video-play");

  if (!videoId) {
    playBtn.disabled = true;
    return;
  }

  /* Automatic YouTube Thumbnail */

  const fallbackThumbnail = thumbnail.getAttribute("src");

  const thumbnailUrls = [
    `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  ];

  let thumbnailIndex = 0;

  function loadNextThumbnail() {
    thumbnailIndex++;

    if (thumbnailIndex < thumbnailUrls.length) {
      thumbnail.src = thumbnailUrls[thumbnailIndex];
    } else {
      thumbnail.onerror = null;
      thumbnail.onload = null;
      thumbnail.src = fallbackThumbnail;
    }
  }

  thumbnail.onerror = loadNextThumbnail;

  thumbnail.onload = () => {
    // Skip unavailable high-resolution placeholder images
    if (thumbnail.naturalWidth <= 120) {
      loadNextThumbnail();
    }
  };

  thumbnail.src = thumbnailUrls[thumbnailIndex];

  /* Play YouTube Video */

  playBtn.addEventListener("click", () => {
    // Stop other playing videos
    youtubeVideos.forEach((otherCard) => {
      stopYouTubeVideo(otherCard);
    });

    // Create YouTube iframe
    const iframe = document.createElement("iframe");

    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;

    iframe.title = "YouTube video player";

    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

    iframe.referrerPolicy = "strict-origin-when-cross-origin";

    iframe.allowFullscreen = true;

    card.appendChild(iframe);

    card.classList.add("is-playing");
  });
});

/* ===================== */
/* Blog Category Filter */

const filterBtns = document.querySelectorAll(".blogs-page .filter-btn");

const blogCards = document.querySelectorAll(".blogs-page .b-elem");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    /* Remove Active Category */

    filterBtns.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });

    /* Add Active Category */

    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");

    const selectedCategory = btn.dataset.filter;

    /* Filter Blog & Video Cards */

    blogCards.forEach((card) => {
      const cardCategory = card.dataset.category;

      const isVisible =
        selectedCategory === "all" || selectedCategory === cardCategory;

      card.hidden = !isVisible;

      /* Stop Hidden Videos */

      if (!isVisible) {
        const youtubeCard = card.querySelector(".youtube-video");

        if (youtubeCard) {
          stopYouTubeVideo(youtubeCard);
        }
      }
    });
  });
});
