"use strict";

(() => {
  const NEWSLETTER_KEY = "coffee-waktu-newsletter";

  const newsletterForm = document.querySelector("#form-newsletter");
  const emailInput = document.querySelector("#newsletter-email");
  const emailError = document.querySelector("#newsletter-error");
  const newsletterStatus = document.querySelector("#newsletter-status");
  const btnHapusNewsletter = document.querySelector("#hapus-newsletter");

  if (!newsletterForm || !emailInput) return;

  function setNewsletterError(pesan) {
    emailInput.setCustomValidity(pesan);
    emailInput.setAttribute("aria-invalid", pesan ? "true" : "false");
    if (emailError) {
      emailError.textContent = pesan;
    }
  }

  function validasiNewsletter() {
    emailInput.setCustomValidity("");
    let pesan = "";
    if (emailInput.validity.valueMissing) {
      pesan = "Email newsletter wajib diisi.";
    } else if (emailInput.validity.typeMismatch) {
      pesan = "Masukkan format email yang valid.";
    }
    setNewsletterError(pesan);
    return pesan === "";
  }

  function muatNewsletter() {
    try {
      const raw = localStorage.getItem(NEWSLETTER_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && data.email) {
        emailInput.value = data.email;
        newsletterStatus.textContent = `Terdaftar dengan email lokal: ${data.email}`;
        newsletterStatus.classList.add("success");
      }
    } catch (error) {
      console.warn("Data newsletter lokal tidak valid:", error);
      localStorage.removeItem(NEWSLETTER_KEY);
    }
  }

  emailInput.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") === "true") {
      validasiNewsletter();
    }
  });

  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validasiNewsletter() || !newsletterForm.checkValidity()) {
      newsletterStatus.textContent = "Periksa alamat email newsletter Anda.";
      newsletterStatus.classList.remove("success");
      newsletterForm.reportValidity();
      emailInput.focus();
      return;
    }

    const payload = {
      email: emailInput.value.trim(),
      subscribedAt: new Date().toISOString(),
    };
    localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(payload));
    newsletterStatus.textContent = `Email ${payload.email} berhasil disimpan ke localStorage.`;
    newsletterStatus.classList.add("success");
  });

  if (btnHapusNewsletter) {
    btnHapusNewsletter.addEventListener("click", () => {
      localStorage.removeItem(NEWSLETTER_KEY);
      emailInput.value = "";
      setNewsletterError("");
      newsletterStatus.textContent = "Data langganan newsletter dihapus.";
      newsletterStatus.classList.remove("success");
    });
  }

  document.addEventListener("DOMContentLoaded", muatNewsletter);
})();