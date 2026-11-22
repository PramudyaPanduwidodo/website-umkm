"use strict";

const STORAGE_KEY = "coffee-waktu-preferensi-kontak";

const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const preferensiStatus = document.querySelector("#preferensi-status");
const btnSimpanPreferensi = document.querySelector("#simpan-preferensi");
const btnHapusPreferensi = document.querySelector("#hapus-preferensi");

const fieldIds = ["nama", "email", "whatsapp", "paket", "pesan", "setuju"];
const fields = fieldIds
  .map((id) => document.querySelector(`#${id}`))
  .filter(Boolean);

const topikInputs = document.querySelectorAll('input[name="topik"]');
const fieldsetTopik = document.querySelector("#fieldset-topik");

const waktuInputs = document.querySelectorAll('input[name="waktu_kontak"]');
const fieldsetWaktu = document.querySelector("#fieldset-waktu");

console.log("Fields kontak ditemukan:", fields);

function getFieldError(field) {
  const validity = field.validity;
  if (validity.valueMissing) {
    if (field.type === "checkbox") {
      return "Anda wajib menyetujui konfirmasi preview data dummy.";
    }
    return "Bagian ini wajib diisi.";
  }
  if (validity.typeMismatch) {
    return "Format email belum sesuai (contoh: nama@domain.com).";
  }
  if (validity.tooShort) {
    return `Isi minimal ${field.minLength} karakter.`;
  }
  if (validity.patternMismatch) {
    return "Format nomor WhatsApp harus diawali 08 dan berisi 10–13 digit angka.";
  }
  return "";
}

function tampilkanError(field, pesan) {
  const errorEl = document.querySelector(`#${field.id}-error`);
  field.setCustomValidity(pesan);
  field.setAttribute("aria-invalid", pesan ? "true" : "false");
  if (errorEl) {
    errorEl.textContent = pesan;
  }
}

function validasiField(field) {
  field.setCustomValidity("");
  const pesan = getFieldError(field);
  tampilkanError(field, pesan);
  return pesan === "";
}

function validasiRadioGroup(inputs, fieldsetEl, errorId, pesanWajib) {
  const daftar = Array.from(inputs);
  if (daftar.length === 0) return true;

  const terpilih = daftar.some((input) => input.checked);
  const pesan = terpilih ? "" : pesanWajib;

  daftar[0].setCustomValidity(pesan);
  if (fieldsetEl) {
    fieldsetEl.setAttribute("aria-invalid", pesan ? "true" : "false");
  }
  const errorEl = document.querySelector(`#${errorId}`);
  if (errorEl) {
    errorEl.textContent = pesan;
  }
  return terpilih;
}

function tampilkanPreview() {
  const data = new FormData(form);
  preview.textContent = [
    `Nama: ${data.get("nama")}`,
    `Email: ${data.get("email")}`,
    `WhatsApp: ${data.get("whatsapp")}`,
    `Paket: ${data.get("paket")}`,
    `Topik: ${data.get("topik")}`,
    `Waktu Kontak: ${data.get("waktu_kontak")}`,
    `Pesan: ${data.get("pesan")}`,
  ].join("\n");

  formFeedback.textContent = "Form valid. Preview berhasil dibuat.";
  formFeedback.classList.add("success");
}

function simpanPreferensi(sumber = "otomatis") {
  if (!form) return;
  const data = new FormData(form);
  const preferensi = {
    paket: data.get("paket") || "",
    topik: data.get("topik") || "",
    waktuKontak: data.get("waktu_kontak") || "",
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
  if (preferensiStatus) {
    preferensiStatus.textContent =
      sumber === "tombol"
        ? "Preferensi kontak berhasil disimpan ke localStorage."
        : "Preferensi kontak ikut tersimpan otomatis ke localStorage.";
  }
}

function muatPreferensi() {
  try {
    const tersimpan = localStorage.getItem(STORAGE_KEY);
    if (!tersimpan) return;

    const preferensi = JSON.parse(tersimpan);
    const paketEl = document.querySelector("#paket");
    if (paketEl && preferensi.paket) {
      paketEl.value = preferensi.paket;
    }

    if (preferensi.topik) {
      const topikEl = document.querySelector(
        `input[name="topik"][value="${preferensi.topik}"]`
      );
      if (topikEl) topikEl.checked = true;
    }

    if (preferensi.waktuKontak) {
      const waktuEl = document.querySelector(
        `input[name="waktu_kontak"][value="${preferensi.waktuKontak}"]`
      );
      if (waktuEl) waktuEl.checked = true;
    }

    if (preferensiStatus) {
      preferensiStatus.textContent =
        "Preferensi kontak sebelumnya berhasil dimuat dari localStorage.";
    }
  } catch (error) {
    console.warn("Data preferensi di localStorage rusak, menghapus key:", error);
    localStorage.removeItem(STORAGE_KEY);
    if (preferensiStatus) {
      preferensiStatus.textContent =
        "Data preferensi lama tidak valid dan telah dibersihkan otomatis.";
    }
  }
}

function hapusPreferensi() {
  localStorage.removeItem(STORAGE_KEY);
  const paketEl = document.querySelector("#paket");
  if (paketEl) paketEl.value = "";
  topikInputs.forEach((input) => {
    input.checked = false;
  });
  waktuInputs.forEach((input) => {
    input.checked = false;
  });
  if (preferensiStatus) {
    preferensiStatus.textContent = "Preferensi lokal telah dihapus dari localStorage.";
  }
}

fields.forEach((field) => {
  const eventName =
    field.tagName === "SELECT" || field.type === "checkbox" ? "change" : "input";
  field.addEventListener(eventName, () => {
    if (field.getAttribute("aria-invalid") === "true") {
      validasiField(field);
    }
  });
});

topikInputs.forEach((input) => {
  input.addEventListener("change", () => {
    validasiRadioGroup(
      topikInputs,
      fieldsetTopik,
      "topik-error",
      "Pilih salah satu topik pertanyaan."
    );
  });
});

waktuInputs.forEach((input) => {
  input.addEventListener("change", () => {
    validasiRadioGroup(
      waktuInputs,
      fieldsetWaktu,
      "waktu-kontak-error",
      "Pilih salah satu waktu preferensi kontak."
    );
  });
});

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const semuaFieldValid = fields.every((field) => validasiField(field));
    const topikValid = validasiRadioGroup(
      topikInputs,
      fieldsetTopik,
      "topik-error",
      "Pilih salah satu topik pertanyaan."
    );
    const waktuValid = validasiRadioGroup(
      waktuInputs,
      fieldsetWaktu,
      "waktu-kontak-error",
      "Pilih salah satu waktu preferensi kontak."
    );

    if (!semuaFieldValid || !topikValid || !waktuValid || !form.checkValidity()) {
      formFeedback.textContent = "Periksa kembali bagian yang ditandai.";
      formFeedback.classList.remove("success");
      form.reportValidity();
      form.querySelector(":invalid")?.focus();
      return;
    }

    tampilkanPreview();
    simpanPreferensi("otomatis");
  });
}

if (btnSimpanPreferensi) {
  btnSimpanPreferensi.addEventListener("click", () => {
    simpanPreferensi("tombol");
  });
}

if (btnHapusPreferensi) {
  btnHapusPreferensi.addEventListener("click", () => {
    hapusPreferensi();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  muatPreferensi();
});