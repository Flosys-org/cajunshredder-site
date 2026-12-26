(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile nav */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
  }

  /* Once-only scroll reveals */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
      );
      reveals.forEach((el) => io.observe(el));
    }
  }

  /* Gallery filters + lightbox */
  const gallery = document.querySelector("[data-gallery]");
  if (gallery) {
    const items = [...gallery.querySelectorAll(".gallery-item")];
    const filters = [...document.querySelectorAll("[data-filter]")];
    const dialog = document.querySelector(".lightbox");
    const dialogImg = dialog?.querySelector("img");
    const dialogCaption = dialog?.querySelector(".lightbox__caption");
    const dialogCount = dialog?.querySelector("[data-lightbox-count]");
    let visible = items;
    let index = 0;
    let lastFocus = null;

    const applyFilter = (value) => {
      items.forEach((item) => {
        const match = value === "all" || item.dataset.category === value;
        item.hidden = !match;
      });
      visible = items.filter((item) => !item.hidden);
      filters.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.filter === value));
      });
    };

    filters.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
    });

    const show = (i) => {
      if (!visible.length || !dialog || !dialogImg) return;
      index = (i + visible.length) % visible.length;
      const item = visible[index];
      const img = item.querySelector("img");
      dialogImg.src = item.dataset.full || img.currentSrc || img.src;
      dialogImg.alt = img.alt;
      if (dialogCaption) dialogCaption.textContent = img.alt;
      if (dialogCount) dialogCount.textContent = `${index + 1} / ${visible.length}`;
    };

    const openAt = (item) => {
      visible = items.filter((el) => !el.hidden);
      const i = visible.indexOf(item);
      lastFocus = item;
      show(i < 0 ? 0 : i);
      dialog.showModal();
    };

    items.forEach((item) => {
      item.addEventListener("click", () => openAt(item));
    });

    dialog?.querySelector("[data-lightbox-close]")?.addEventListener("click", () => dialog.close());
    dialog?.querySelector("[data-lightbox-prev]")?.addEventListener("click", () => show(index - 1));
    dialog?.querySelector("[data-lightbox-next]")?.addEventListener("click", () => show(index + 1));
    dialog?.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog?.addEventListener("close", () => {
      lastFocus?.focus();
    });
    dialog?.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        show(index + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(index - 1);
      }
    });
  }

  /* Site survey form */
  const form = document.querySelector("#survey-form");
  if (form) {
    const status = form.querySelector(".form-status");
    const submit = form.querySelector("[type=submit]");
    const label = submit?.querySelector(".btn__label");

    const setError = (field, message) => {
      const wrap = field.closest(".field") || field.closest("fieldset");
      const err = wrap?.querySelector(".field-error");
      field.setAttribute("aria-invalid", message ? "true" : "false");
      if (err) {
        err.textContent = message || "";
        err.classList.toggle("is-visible", Boolean(message));
      }
    };

    const validators = {
      name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
      phone: (v) =>
        v.replace(/\D/g, "").length >= 10 ? "" : "Please enter a phone number we can call or text.",
      email: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address.",
      location: (v) => (v.trim().length >= 2 ? "" : "Please enter the property city or county."),
      notes: (v) => (v.trim().length >= 8 ? "" : "Please share a few notes about the property."),
    };

    const validate = () => {
      let ok = true;
      ["name", "phone", "email", "location", "notes"].forEach((name) => {
        const field = form.elements[name];
        const message = validators[name](field.value);
        setError(field, message);
        if (message) ok = false;
      });
      const services = [...form.querySelectorAll("input[name='service']")];
      const serviceFieldset = form.querySelector("[data-services]");
      const serviceErr = serviceFieldset?.querySelector(".field-error");
      const picked = services.some((box) => box.checked);
      if (serviceErr) {
        serviceErr.textContent = picked ? "" : "Please choose at least one service.";
        serviceErr.classList.toggle("is-visible", !picked);
      }
      if (!picked) ok = false;
      return ok;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      status?.classList.remove("is-visible", "form-status--ok", "form-status--err");
      if (!validate()) {
        const firstInvalid = form.querySelector("[aria-invalid='true'], .field-error.is-visible");
        firstInvalid?.focus?.();
        return;
      }

      const data = new FormData(form);
      const services = [...form.querySelectorAll("input[name='service']:checked")].map((el) => el.value);
      const payload = {
        name: data.get("name"),
        phone: data.get("phone"),
        email: data.get("email"),
        location: data.get("location"),
        service: services.join(", "),
        acreage: data.get("acreage") || "Not specified",
        notes: data.get("notes"),
        _subject: "New Site Survey Request — Cajun Shredder",
        _honey: data.get("_honey") || "",
        _template: "table",
      };

      submit.disabled = true;
      submit.setAttribute("aria-busy", "true");
      if (label) {
        label.dataset.label = "Sending…";
        label.querySelector("span").textContent = "Sending…";
      }

      try {
        const response = await fetch("https://formsubmit.co/ajax/kip@cajunshredder.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === "false") {
          throw new Error(result.message || "The request could not be sent.");
        }
        form.reset();
        if (status) {
          status.textContent =
            "Thank you. Your site survey request is on its way to Kip. He will call or text you back.";
          status.classList.add("is-visible", "form-status--ok");
        }
      } catch (error) {
        if (status) {
          status.textContent =
            "We could not send the form just now. Please call or text (713) 416-0541, or email kip@cajunshredder.com.";
          status.classList.add("is-visible", "form-status--err");
        }
      } finally {
        submit.disabled = false;
        submit.removeAttribute("aria-busy");
        if (label) {
          label.dataset.label = "Request a Site Survey";
          label.querySelector("span").textContent = "Request a Site Survey";
        }
      }
    });
  }
})();
