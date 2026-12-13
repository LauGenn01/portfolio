document.addEventListener("DOMContentLoaded", () => {
  // 1. Gestion du menu de navigation sur mobile
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Fermer le menu mobile après un clic sur un lien
    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Agrandissement des captures d'écran au clic (Lightbox)
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const zoomableImages = document.querySelectorAll(".zoomable");

  if (lightbox && lightboxImg && lightboxCaption && lightboxClose) {
    zoomableImages.forEach((img) => {
      img.addEventListener("click", () => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = img.alt;
        lightbox.classList.add("active");
        lightbox.setAttribute("aria-hidden", "false");
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove("active");
      lightbox.setAttribute("aria-hidden", "true");
      lightboxImg.src = "";
    };

    lightboxClose.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightbox.classList.contains("active")) {
        closeLightbox();
      }
    });
  }

  // 3. Copie sécurisée de l'adresse e-mail dans la section Contact
  const copyBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "";
      if (!email) return;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copyFeedback.textContent =
            "Adresse e-mail copiée dans le presse-papiers.";
          return;
        }
        throw new Error("Clipboard API unavailable");
      } catch {
        const tempInput = document.createElement("input");
        tempInput.type = "text";
        tempInput.value = email;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "fixed";
        tempInput.style.opacity = "0";
        document.body.appendChild(tempInput);
        tempInput.select();

        let copied = false;
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }

        document.body.removeChild(tempInput);
        copyFeedback.textContent = copied
          ? "Adresse e-mail copiée dans le presse-papiers."
          : `Copie impossible automatiquement : ${email}`;
      }
    });
  }

  // 4. Modale Mentions légales & RGPD
  const legalModal = document.getElementById("legal-modal");
  const openLegalBtn = document.getElementById("open-legal-btn");
  const closeLegalBtn = document.getElementById("close-legal-btn");

  const setLegalModalState = (isOpen) => {
    if (!legalModal) return;
    legalModal.hidden = !isOpen;
    if (isOpen && closeLegalBtn) {
      closeLegalBtn.focus();
    } else if (!isOpen && openLegalBtn) {
      openLegalBtn.focus();
    }
  };

  openLegalBtn?.addEventListener("click", () => setLegalModalState(true));
  closeLegalBtn?.addEventListener("click", () => setLegalModalState(false));

  legalModal?.addEventListener("click", (event) => {
    const target = event.target;
    if (target instanceof Element && target.hasAttribute("data-close-legal")) {
      setLegalModalState(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && legalModal && !legalModal.hidden) {
      setLegalModalState(false);
    }
  });

  // 5. Lecture et affichage du flux RSS local (rss.xml)
  const rssContainer = document.getElementById("rss-feed-list");

  const isSafeUrl = (url) => {
    try {
      const parsed = new URL(url, window.location.origin);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  };

  if (rssContainer) {
    fetch("rss.xml")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Flux RSS inaccessible");
        }
        return response.text();
      })
      .then((xmlText) => {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "application/xml");
        const items = Array.from(xmlDoc.querySelectorAll("channel > item"));

        rssContainer.textContent = "";

        if (items.length === 0) {
          const emptyMsg = document.createElement("p");
          emptyMsg.className = "rss-item-desc";
          emptyMsg.textContent =
            "Aucun article disponible dans le flux RSS pour le moment.";
          rssContainer.appendChild(emptyMsg);
          return;
        }

        items.forEach((item) => {
          const title =
            item.querySelector("title")?.textContent?.trim() || "Sans titre";
          const link = item.querySelector("link")?.textContent?.trim() || "";
          const pubDate =
            item.querySelector("pubDate")?.textContent?.trim() || "";
          const description =
            item.querySelector("description")?.textContent?.trim() || "";

          const article = document.createElement("article");
          article.className = "rss-item";

          const titleEl = document.createElement("h4");
          titleEl.className = "rss-item-title";

          if (link && isSafeUrl(link)) {
            const anchor = document.createElement("a");
            anchor.href = link;
            anchor.target = "_blank";
            anchor.rel = "noopener noreferrer";
            anchor.textContent = title;
            titleEl.appendChild(anchor);
          } else {
            titleEl.textContent = title;
          }

          article.appendChild(titleEl);

          if (pubDate) {
            const dateEl = document.createElement("span");
            dateEl.className = "rss-item-date";
            dateEl.textContent = pubDate;
            article.appendChild(dateEl);
          }

          if (description) {
            const descEl = document.createElement("p");
            descEl.className = "rss-item-desc";
            descEl.textContent = description;
            article.appendChild(descEl);
          }

          rssContainer.appendChild(article);
        });
      })
      .catch(() => {
        rssContainer.textContent = "";
        const fallback = document.createElement("p");
        fallback.className = "rss-item-desc";
        fallback.textContent =
          "L'affichage dynamique du flux nécessite un serveur local (Live Server) ou une mise en ligne ; le fichier rss.xml reste consultable directement.";
        rssContainer.appendChild(fallback);
      });
  }
});
