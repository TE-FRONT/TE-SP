(function () {
  const OFFSET = 24; // desktop gap above the fixed tabs (same as "top" in style.css)
  const MIN_WIDTH = 991; // below this: mobile sticky bar + dropdown
  const HEADER_HEIGHT = 50; // page header above the mobile bar (same as "top" in style.css)

  const root = document.querySelector(".privacy-notice-wrapper");
  if (!root) return;

  const wrapper = root.querySelector(".side-tabs-wrapper");
  const col = wrapper.parentElement;
  const row = col.parentElement;
  const list = wrapper.querySelector(".side-tab-list");
  const links = root.querySelectorAll(".side-tab-link");
  const sections = root.querySelectorAll(".side-tab-content");
  const toggle = wrapper.querySelector(".side-tab-toggle");
  const current = wrapper.querySelector(".side-tab-current");
  const progress = wrapper.querySelector(".side-tab-progress");

  function isMobile() {
    return window.innerWidth < MIN_WIDTH;
  }

  // Space the fixed tabs take at the top, so section titles aren't hidden under them
  function topSpace() {
    return isMobile() ? HEADER_HEIGHT + toggle.offsetHeight + 16 : OFFSET;
  }

  // Fix the tabs when they reach the top, release them when scrolling back
  function updateFixed() {
    wrapper.classList.remove("is-fixed", "is-bottom");
    wrapper.style.width = "";
    col.style.height = "";

    const colRect = col.getBoundingClientRect();

    if (isMobile()) {
      if (colRect.top > HEADER_HEIGHT) return;
      col.style.height = colRect.height + "px"; // keep the space so content doesn't jump
      wrapper.classList.add("is-fixed");
      return;
    }

    if (colRect.top > OFFSET) return;

    const style = getComputedStyle(col);
    wrapper.style.width =
      col.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) + "px";

    // Stop at the end of the row so it never overlaps what comes after
    const reachedBottom = colRect.bottom - wrapper.offsetHeight <= OFFSET;
    wrapper.classList.add(reachedBottom ? "is-bottom" : "is-fixed");
  }

  // Keep the active tab visible inside the scrollable tabs list
  function revealActiveInList() {
    const active = list.querySelector(".side-tab-link.active");
    const top =
      active.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    if (top < list.scrollTop) {
      list.scrollTop = top - 8;
    } else if (top + active.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = top + active.offsetHeight - list.clientHeight + 8;
    }
  }

  // Highlight the tab for the section currently in view
  function updateActive() {
    let section = sections[0];
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= topSpace() + 80) section = s;
    });
    // At the very bottom of the page the last sections can't reach the top
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      section = sections[sections.length - 1];
    }

    links.forEach(function (link) {
      const isActive = link.getAttribute("href") === "#" + section.id;
      link.classList.toggle("active", isActive);
      if (isActive) current.textContent = link.textContent;
    });

    revealActiveInList();
  }

  // Mobile reading progress line
  function updateProgress() {
    const rowTop = row.getBoundingClientRect().top + window.scrollY;
    const total = row.offsetHeight - window.innerHeight;
    const ratio = Math.min(Math.max((window.scrollY - rowTop) / total, 0), 1);
    progress.style.width = ratio * 100 + "%";
  }

  // Mobile dropdown open / close
  function setOpen(open) {
    wrapper.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
    if (open) revealActiveInList();
  }

  toggle.addEventListener("click", function () {
    setOpen(!wrapper.classList.contains("is-open"));
  });

  document.addEventListener("click", function (e) {
    if (!wrapper.contains(e.target)) setOpen(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setOpen(false);
  });

  // Click a tab: smooth scroll to its section (and close the mobile dropdown)
  links.forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      setOpen(false);
      const target = root.querySelector(link.getAttribute("href"));
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - topSpace(),
        behavior: "smooth",
      });
    });
  });

  function onScroll() {
    updateFixed();
    updateActive();
    updateProgress();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () {
    if (!isMobile()) setOpen(false);
    onScroll();
  });
  onScroll();
})();
