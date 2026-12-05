/* Mohit Kumar — portfolio interactions
   Progressive enhancement: every section and project is readable without JS. */

(() => {
  "use strict";

  const root = document.documentElement;
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const mobileMenu = document.getElementById("mobile-menu");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const navLinks = [...document.querySelectorAll("[data-nav], [data-mobile-nav]")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const mobileMenuLinks = [...document.querySelectorAll("[data-mobile-nav]")];

  /* ---------------------------------------------------------------------
     Sticky header
     --------------------------------------------------------------------- */

  let ticking = false;

  function updateHeader() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(updateHeader);
      ticking = true;
    }
    updateActiveNav();
  }

  updateHeader();

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */

  function setMenu(open, restoreFocus = false) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.hidden = !open;
    document.body.classList.toggle("nav-open", open);

    if (open) {
      window.requestAnimationFrame(() => {
        const firstLink = mobileMenu.querySelector("a");
        if (firstLink) firstLink.focus();
      });
    } else if (restoreFocus) {
      navToggle.focus();
    }
  }

  function keepMenuFocus(event) {
    if (event.key !== "Tab" || navToggle.getAttribute("aria-expanded") !== "true") return;

    const focusable = [navToggle, ...mobileMenu.querySelectorAll("a"), ...mobileMenu.querySelectorAll("button")];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      setMenu(navToggle.getAttribute("aria-expanded") !== "true");
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false, true);
      }
      keepMenuFocus(event);
    });

    window.matchMedia("(min-width: 1081px)").addEventListener("change", (event) => {
      if (event.matches) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------------
     Active section in the navigation
     --------------------------------------------------------------------- */

  let activeId = "";

  function updateActiveNav() {
    if (!sections.length || !navLinks.length) return;

    const offset = (header ? header.offsetHeight : 0) + 80;
    let current = sections[0].id;

    for (const section of sections) {
      if (window.scrollY >= section.offsetTop - offset) {
        current = section.id;
      }
    }

    // The experience section sits between nav items Experience and Services.
    if (current === "expertise") current = "experience";

    if (current === activeId) return;
    activeId = current;

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${current}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  updateActiveNav();

  /* ---------------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------------- */

  const revealItems = [...document.querySelectorAll(".reveal")];

  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.1 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* ---------------------------------------------------------------------
     Project expansion
     --------------------------------------------------------------------- */

  const projects = [...document.querySelectorAll("[data-project]")];

  // Keep the page calm: opening one project closes the others.
  let printing = false;

  projects.forEach((project) => {
    project.addEventListener("toggle", () => {
      if (!project.open || printing) return;
      projects.forEach((other) => {
        if (other !== project) other.open = false;
      });
    });
  });

  // Printing should include every expanded project detail.
  let openBeforePrint = [];

  window.addEventListener("beforeprint", () => {
    printing = true;
    openBeforePrint = projects.filter((project) => project.open);
    projects.forEach((project) => {
      project.open = true;
    });
  });

  window.addEventListener("afterprint", () => {
    projects.forEach((project) => {
      project.open = openBeforePrint.includes(project);
    });
    openBeforePrint = [];
    printing = false;
  });

  /* ---------------------------------------------------------------------
     Contact form — composes a ready-to-send email, no third-party service.
     --------------------------------------------------------------------- */

  const form = document.querySelector("[data-contact-form]");
  const status = document.querySelector("[data-form-status]");

  if (form) {
    form.addEventListener("submit", (event) => {
      if (!form.checkValidity()) {
        event.preventDefault();
        form.reportValidity();
        return;
      }

      event.preventDefault();

      const data = new FormData(form);
      const name = String(data.get("Name") || "").trim();
      const email = String(data.get("Email") || "").trim();
      const company = String(data.get("Company") || "").trim();
      const need = String(data.get("What do you need?") || "").trim();
      const message = String(data.get("Message") || "").trim();

      const subject = need ? `Enquiry — ${need}` : "Enquiry from mohitkumar.portfolio";
      const lines = [
        `Name: ${name}`,
        `Email: ${email}`,
        company ? `Company: ${company}` : "",
        need ? `What I need: ${need}` : "",
        "",
        message,
      ].filter(Boolean);

      const address = form.dataset.email || "mohitkumarsoni01@outlook.com";
      const mailto = `mailto:${address}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(lines.join("\n"))}`;

      window.location.href = mailto;

      if (status) {
        status.textContent = `Your email app should now open with the enquiry ready to send. If it does not, write to ${address}.`;
      }
    });
  }

  /* ---------------------------------------------------------------------
     Scroll listener
     --------------------------------------------------------------------- */

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  if (prefersReducedMotion.addEventListener) {
    prefersReducedMotion.addEventListener("change", () => {
      if (prefersReducedMotion.matches) {
        revealItems.forEach((item) => item.classList.add("is-visible"));
      }
    });
  }

  onScroll();
})();
