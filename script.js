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
});
