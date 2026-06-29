(() => {
  const header = document.querySelector(".site-header");
  const links = Array.from(document.querySelectorAll(".site-header nav a"));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  const updateActiveLink = () => {
    const current = sections
      .slice()
      .reverse()
      .find((section) => section.getBoundingClientRect().top <= 120);
    links.forEach((link) => {
      const isActive = current && link.getAttribute("href") === `#${current.id}`;
      link.toggleAttribute("aria-current", Boolean(isActive));
    });
  };

  window.addEventListener("scroll", () => {
    updateHeader();
    updateActiveLink();
  }, { passive: true });

  updateHeader();
  updateActiveLink();
})();
