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
/* Blog Category Filter */

const filterBtns = document.querySelectorAll(".blogs-page .filter-btn");
const blogCards = document.querySelectorAll(".blogs-page .b-elem");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    // Remove active class from all buttons
    filterBtns.forEach((item) => {
      item.classList.remove("active");
    });

    // Add active class to selected button
    btn.classList.add("active");

    // Get selected category
    const selectedCategory = btn.dataset.filter;

    // Filter blog and video cards
    blogCards.forEach((card) => {
      const cardCategory = card.dataset.category;

      const isVisible =
        selectedCategory === "all" || selectedCategory === cardCategory;

      card.hidden = !isVisible;

      // Pause video if its card is hidden
      if (!isVisible) {
        const video = card.querySelector("video");

        if (video) {
          video.pause();
        }
      }
    });
  });
});
