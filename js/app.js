(function () {
  "use strict";

  const STORAGE_KEY = "portfolio_lang";
  let currentLang = "en";
  let copyFeedbackTimer = null;

  function getConfig() {
    return window.PORTFOLIO_CONFIG || {
      defaultLang: "en",
      supportedLangs: ["en", "es"],
      showProjectsSection: true,
      profilePhotoPath: "assets/profile.jpg",
      contact: {
        linkedinUrl: "https://www.linkedin.com/in/anabelahotian/",
        githubUrl: "https://github.com/anabelahotian",
        githubLabel: "github.com/anabelahotian",
        email: "anabela.hotian@email.com"
      }
    };
  }

  function getLocales() {
    return window.PORTFOLIO_LOCALES || {};
  }

  function getNestedValue(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc && typeof acc === "object" ? acc[key] : undefined;
    }, obj);
  }

  function clearElement(el) {
    while (el && el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (typeof text === "string") {
      node.textContent = text;
    }
    return node;
  }

  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_err) {
      // Ignore storage errors under restricted file:// contexts
    }
  }

  function resolveInitialLanguage() {
    const config = getConfig();
    const supported = config.supportedLangs || ["en", "es"];

    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      if (urlLang && supported.indexOf(urlLang) !== -1) {
        return urlLang;
      }
    } catch (_err) {
      // Ignore URLSearchParams errors
    }

    const saved = safeGetStorage(STORAGE_KEY);
    if (saved && supported.indexOf(saved) !== -1) {
      return saved;
    }

    return config.defaultLang || "en";
  }

  function syncUrlLanguage(lang) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", lang);
      window.history.replaceState(null, "", url.toString());
    } catch (_err) {
      // Ignore replaceState restrictions on file:// URLs
    }
  }

  function applyStaticTranslations(locale) {
    const textTargets = document.querySelectorAll("[data-i18n]");
    textTargets.forEach(function (node) {
      const key = node.getAttribute("data-i18n");
      const val = getNestedValue(locale, key);
      if (typeof val === "string") {
        node.textContent = val;
      }
    });

    const ariaTargets = document.querySelectorAll("[data-i18n-aria]");
    ariaTargets.forEach(function (node) {
      const key = node.getAttribute("data-i18n-aria");
      const val = getNestedValue(locale, key);
      if (typeof val === "string") {
        node.setAttribute("aria-label", val);
      }
    });
  }

  function renderHeroStats(locale) {
    const container = document.getElementById("hero-stats");
    if (!container || !locale.hero || !Array.isArray(locale.hero.stats)) return;
    clearElement(container);

    locale.hero.stats.forEach(function (stat) {
      const item = el("div", "hero-stat-item");
      item.appendChild(el("dt", "", stat.label));
      item.appendChild(el("dd", "", stat.value));
      container.appendChild(item);
    });
  }

  function renderAbout(locale) {
    const container = document.getElementById("about-body");
    if (!container || !locale.about) return;
    clearElement(container);

    const prose = el("div", "about-prose");
    prose.appendChild(el("p", "about-lead", locale.about.lead));
    (locale.about.paragraphs || []).forEach(function (text) {
      prose.appendChild(el("p", "about-paragraph", text));
    });

    const pillars = el("div", "about-pillars");
    (locale.about.pillars || []).forEach(function (pillar) {
      const card = el("article", "pillar-card");
      card.appendChild(el("h3", "pillar-title", pillar.label));
      card.appendChild(el("p", "pillar-text", pillar.text));
      pillars.appendChild(card);
    });

    container.appendChild(prose);
    container.appendChild(pillars);
  }

  function renderSkills(locale) {
    const container = document.getElementById("skills-grid");
    if (!container || !locale.skills || !Array.isArray(locale.skills.cards)) return;
    clearElement(container);

    locale.skills.cards.forEach(function (cardData) {
      const card = el("article", "skill-card");
      card.setAttribute("data-accent", cardData.accent || "l10n");
      card.appendChild(el("h3", "skill-card-title", cardData.category));
      card.appendChild(el("p", "skill-card-desc", cardData.description));

      const ul = el("ul", "tag-list");
      (cardData.items || []).forEach(function (itemText) {
        ul.appendChild(el("li", "tag", itemText));
      });

      card.appendChild(ul);
      container.appendChild(card);
    });
  }

  function renderBulletList(items) {
    const ul = el("ul", "exp-bullets");
    (items || []).forEach(function (text) {
      ul.appendChild(el("li", "", text));
    });
    return ul;
  }

  function renderExperience(locale) {
    const container = document.getElementById("experience-list");
    if (!container || !locale.experience || !Array.isArray(locale.experience.entries)) return;
    clearElement(container);

    locale.experience.entries.forEach(function (entry) {
      const card = el("article", "exp-card");

      const rail = el("div", "exp-rail");
      rail.appendChild(el("h3", "exp-company", entry.company));
      rail.appendChild(el("span", "exp-period", entry.period));
      if (entry.location) {
        rail.appendChild(el("span", "exp-location", entry.location));
      }

      const content = el("div", "exp-content");

      if (entry.type === "grouped") {
        if (entry.summary) {
          content.appendChild(el("p", "exp-summary", entry.summary));
        }
        const ladder = el("div", "exp-subroles");
        (entry.roles || []).forEach(function (sub) {
          const subWrap = el("div", "exp-subrole");
          const header = el("div", "exp-subrole-header");
          header.appendChild(el("h4", "exp-subrole-title", sub.role));
          header.appendChild(el("span", "exp-subrole-period", sub.period));
          subWrap.appendChild(header);
          subWrap.appendChild(renderBulletList(sub.highlights));
          ladder.appendChild(subWrap);
        });
        content.appendChild(ladder);
      } else {
        content.appendChild(el("h4", "exp-role-title", entry.role));
        content.appendChild(renderBulletList(entry.highlights));
      }

      card.appendChild(rail);
      card.appendChild(content);
      container.appendChild(card);
    });
  }

  function renderProjects(locale) {
    const container = document.getElementById("projects-grid");
    if (!container || !locale.projects || !Array.isArray(locale.projects.items)) return;
    clearElement(container);

    locale.projects.items.forEach(function (item) {
      const card = el("article", "project-card");

      const meta = el("div", "project-meta");
      meta.appendChild(el("span", "project-tag", item.tag));
      meta.appendChild(el("span", "project-stack", item.stack));

      card.appendChild(meta);
      card.appendChild(el("h3", "project-title", item.title));
      card.appendChild(el("p", "project-desc", item.description));

      container.appendChild(card);
    });
  }

  function renderEducation(locale) {
    const listContainer = document.getElementById("education-list");
    const upskillingContainer = document.getElementById("upskilling-banner");
    if (!locale.education) return;

    if (listContainer) {
      clearElement(listContainer);
      (locale.education.items || []).forEach(function (item) {
        const card = el("article", "edu-card");

        const top = el("div", "edu-top");
        top.appendChild(el("span", "edu-type", item.type));
        top.appendChild(el("span", "edu-period", item.period));

        const body = el("div", "");
        body.appendChild(el("h3", "edu-credential", item.credential));
        body.appendChild(el("p", "edu-institution", item.institution));

        card.appendChild(top);
        card.appendChild(body);
        listContainer.appendChild(card);
      });
    }

    if (upskillingContainer && locale.education.upskilling) {
      clearElement(upskillingContainer);
      upskillingContainer.appendChild(el("span", "upskilling-label", locale.education.upskilling.label));
      upskillingContainer.appendChild(el("p", "upskilling-text", locale.education.upskilling.text));
    }
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text);
    }

    return new Promise(function (resolve, reject) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (ok) {
          resolve();
        } else {
          reject(new Error("execCommand copy failed"));
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  function renderContact(locale) {
    const container = document.getElementById("contact-actions");
    if (!container || !locale.contact || !locale.ui) return;
    clearElement(container);

    const config = getConfig();
    const contact = config.contact || {};
    const externalHint = locale.ui.a11y ? locale.ui.a11y.externalLinkHint : "";

    const row = el("div", "contact-row");

    if (contact.linkedinUrl) {
      const linkedinBtn = el("a", "btn btn-primary", locale.ui.buttons.linkedin);
      linkedinBtn.href = contact.linkedinUrl;
      linkedinBtn.target = "_blank";
      linkedinBtn.rel = "noopener noreferrer";
      linkedinBtn.setAttribute("aria-label", locale.ui.buttons.linkedin + " " + externalHint);
      row.appendChild(linkedinBtn);
    }

    if (contact.githubUrl) {
      const githubBtn = el("a", "btn btn-secondary", locale.ui.buttons.github);
      githubBtn.href = contact.githubUrl;
      githubBtn.target = "_blank";
      githubBtn.rel = "noopener noreferrer";
      githubBtn.setAttribute("aria-label", locale.ui.buttons.github + " " + externalHint);
      row.appendChild(githubBtn);
    }

    container.appendChild(row);

    if (contact.email) {
      const emailBox = el("div", "contact-email-box");
      const meta = el("div", "contact-email-meta");
      meta.appendChild(el("span", "contact-email-label", locale.contact.emailLabel));

      const mailLink = el("a", "contact-email-link", contact.email);
      mailLink.href = "mailto:" + contact.email;
      meta.appendChild(mailLink);

      const copyBtn = el("button", "btn btn-secondary", locale.ui.buttons.copyEmail);
      copyBtn.type = "button";

      const feedback = el("p", "copy-feedback");
      feedback.setAttribute("aria-live", "polite");

      copyBtn.addEventListener("click", function () {
        if (copyFeedbackTimer) {
          window.clearTimeout(copyFeedbackTimer);
        }
        copyTextToClipboard(contact.email)
          .then(function () {
            feedback.textContent = locale.ui.buttons.emailCopied;
          })
          .catch(function () {
            feedback.textContent = locale.ui.buttons.emailCopyFailed;
          });

        copyFeedbackTimer = window.setTimeout(function () {
          feedback.textContent = "";
        }, 2600);
      });

      emailBox.appendChild(meta);
      emailBox.appendChild(copyBtn);
      container.appendChild(emailBox);
      container.appendChild(feedback);
    }
  }

  function updateDocumentMeta(locale, lang) {
    document.documentElement.lang = lang;

    if (locale.meta) {
      if (locale.meta.title) {
        document.title = locale.meta.title;
      }
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta && locale.meta.description) {
        descMeta.setAttribute("content", locale.meta.description);
      }
    }

    const photo = document.getElementById("profile-photo");
    if (photo && locale.ui && locale.ui.a11y && locale.ui.a11y.portraitAlt) {
      photo.alt = locale.ui.a11y.portraitAlt;
    }

    const menuToggle = document.getElementById("menu-toggle");
    if (menuToggle && locale.ui) {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute(
        "aria-label",
        isExpanded ? locale.ui.menuCloseLabel : locale.ui.menuOpenLabel
      );
    }
  }

  function updateLanguageButtons(lang) {
    const buttons = document.querySelectorAll(".lang-btn[data-lang]");
    buttons.forEach(function (btn) {
      const isActive = btn.getAttribute("data-lang") === lang;
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function setLanguage(lang, options) {
    const opts = options || { syncUrl: true };
    const locales = getLocales();
    const config = getConfig();
    const targetLang = locales[lang] ? lang : (config.defaultLang || "en");
    const locale = locales[targetLang];
    if (!locale) return;

    currentLang = targetLang;
    safeSetStorage(STORAGE_KEY, targetLang);
    if (opts.syncUrl !== false) {
      syncUrlLanguage(targetLang);
    }

    updateDocumentMeta(locale, targetLang);
    updateLanguageButtons(targetLang);
    applyStaticTranslations(locale);
    renderHeroStats(locale);
    renderAbout(locale);
    renderSkills(locale);
    renderExperience(locale);
    renderProjects(locale);
    renderEducation(locale);
    renderContact(locale);
  }

  function initLanguageSwitcher() {
    const buttons = document.querySelectorAll(".lang-btn[data-lang]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang && nextLang !== currentLang) {
          setLanguage(nextLang, { syncUrl: true });
        }
      });
    });
  }

  function initProfilePhoto() {
    const config = getConfig();
    const photo = document.getElementById("profile-photo");
    const monogram = document.getElementById("monogram-fallback");
    if (!config.profilePhotoPath || !photo || !monogram) return;

    const loader = new Image();
    loader.onload = function () {
      photo.src = config.profilePhotoPath;
      photo.hidden = false;
      monogram.hidden = true;
    };
    loader.onerror = function () {
      photo.hidden = true;
      monogram.hidden = false;
    };
    loader.src = config.profilePhotoPath;
  }

  function initProjectsVisibility() {
    const config = getConfig();
    if (config.showProjectsSection !== false) return;

    const section = document.getElementById("projects");
    const navItem = document.getElementById("nav-projects-item");
    if (section) section.hidden = true;
    if (navItem) navItem.hidden = true;
  }

  function initMobileNav() {
    const toggle = document.getElementById("menu-toggle");
    const nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    function setOpen(isOpen) {
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      nav.classList.toggle("is-open", isOpen);

      const locale = getLocales()[currentLang];
      if (locale && locale.ui) {
        toggle.setAttribute(
          "aria-label",
          isOpen ? locale.ui.menuCloseLabel : locale.ui.menuOpenLabel
        );
      }
    }

    toggle.addEventListener("click", function () {
      const next = toggle.getAttribute("aria-expanded") !== "true";
      setOpen(next);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false);
      }
    });
  }

  function initScrollReveal() {
    const sections = document.querySelectorAll(".reveal");
    if (!sections.length) return;

    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || typeof window.IntersectionObserver !== "function") {
      sections.forEach(function (sec) {
        sec.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  function init() {
    const initialLang = resolveInitialLanguage();
    initProjectsVisibility();
    initLanguageSwitcher();
    initMobileNav();
    initProfilePhoto();
    setLanguage(initialLang, { syncUrl: false });
    initScrollReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
