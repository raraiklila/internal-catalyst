// ============================================================================
// LOGIKA UTAMA: /internal-catalystku — RUANG KENANGAN & 51 PESAN KAK RARA ♥️
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  // State
  let currentRecipient = null;
  let unlockedIds = [];
  const unlockedMessages = new Map();

  // ==========================================================================
  // 0. HELPER DEKRIPSI PESAN (PBKDF2-HMAC-SHA256 + HMAC-SHA256-CTR)
  // ==========================================================================
  function base64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function concatBytes(...arrays) {
    const total = arrays.reduce((sum, a) => sum + a.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    for (const a of arrays) {
      out.set(a, offset);
      offset += a.length;
    }
    return out;
  }

  async function decryptLockedPayload(payload, passwordInputStr) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("The Web Crypto API requires HTTPS or localhost.");
    }
    const enc = new TextEncoder();
    const pwBytes = enc.encode(passwordInputStr.trim().toLowerCase());
    const salt = base64ToBytes(payload.salt);
    const nonce = base64ToBytes(payload.nonce);
    const cipher = base64ToBytes(payload.cipher);
    const expectedTag = base64ToBytes(payload.tag);
    const iterations = payload.iter || 100000;

    const baseKey = await crypto.subtle.importKey("raw", pwBytes, "PBKDF2", false, ["deriveBits"]);
    const derivedBuf = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      baseKey,
      512
    );
    const derived = new Uint8Array(derivedBuf);
    const encKeyBytes = derived.slice(0, 32);
    const macKeyBytes = derived.slice(32, 64);

    // Verifikasi keaslian password via HMAC-SHA256
    const macKey = await crypto.subtle.importKey(
      "raw",
      macKeyBytes,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const macInput = concatBytes(salt, nonce, cipher);
    const isValid = await crypto.subtle.verify("HMAC", macKey, expectedTag, macInput);
    if (!isValid) return null;

    // Dekripsi isi pesan
    const encKey = await crypto.subtle.importKey(
      "raw",
      encKeyBytes,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const plainBytes = new Uint8Array(cipher.length);
    let blockIdx = 0;
    for (let offset = 0; offset < cipher.length; offset += 32) {
      const counter = new Uint8Array(4);
      new DataView(counter.buffer).setUint32(0, blockIdx, false);
      const ksBuf = await crypto.subtle.sign("HMAC", encKey, concatBytes(nonce, counter));
      const ks = new Uint8Array(ksBuf);
      const blockLen = Math.min(32, cipher.length - offset);
      for (let j = 0; j < blockLen; j++) {
        plainBytes[offset + j] = cipher[offset + j] ^ ks[j];
      }
      blockIdx++;
    }

    return new TextDecoder().decode(plainBytes);
  }

  // Elemen DOM Header & Hero
  const navOwnerName = document.getElementById("navOwnerName");
  const heroBadge = document.getElementById("heroBadge");
  const heroTitle = document.getElementById("heroTitle");
  const heroSubtitle = document.getElementById("heroSubtitle");
  const ownerHighlights = document.querySelectorAll(".owner-highlight");
  const ownerSecondIgDisplay = document.getElementById("ownerSecondIgDisplay");

  // Elemen Galeri & 51 Surat
  const memoriesGrid = document.getElementById("memoriesGrid");
  const lettersGrid = document.getElementById("lettersGrid");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const resetSearchBtn = document.getElementById("resetSearchBtn");
  const visibleCountEl = document.getElementById("visibleCount");
  const totalCountEl = document.getElementById("totalCount");
  const emptyState = document.getElementById("emptyState");

  // Elemen Modal Password
  const passwordModal = document.getElementById("passwordModal");
  const closePasswordModal = document.getElementById("closePasswordModal");
  const pwModalNumber = document.getElementById("pwModalNumber");
  const pwModalDivision = document.getElementById("pwModalDivision");
  const pwModalName = document.getElementById("pwModalName");
  const passwordForm = document.getElementById("passwordForm");
  const passwordInput = document.getElementById("passwordInput");
  const togglePwVisibility = document.getElementById("togglePwVisibility");
  const passwordError = document.getElementById("passwordError");
  const passwordHintBox = document.getElementById("passwordHintBox");
  const showHintBtn = document.getElementById("showHintBtn");
  const hintText = document.getElementById("hintText");

  // Elemen Modal Surat, Foto Pribadi & Form Balasan
  const letterModal = document.getElementById("letterModal");
  const closeLetterModal = document.getElementById("closeLetterModal");
  const letterStampNumber = document.getElementById("letterStampNumber");
  const letterRecipientName = document.getElementById("letterRecipientName");
  const letterRecipientDivision = document.getElementById("letterRecipientDivision");
  const personalPhotoWrapper = document.getElementById("personalPhotoWrapper");
  const letterPersonalPhoto = document.getElementById("letterPersonalPhoto");
  const letterPersonalPhotoCaption = document.getElementById("letterPersonalPhotoCaption");
  const letterMessageBody = document.getElementById("letterMessageBody");
  const letterSignatureName = document.getElementById("letterSignatureName");

  const formSenderBadge = document.getElementById("formSenderBadge");
  const formSenderInline = document.getElementById("formSenderInline");
  const hiddenSenderName = document.getElementById("hiddenSenderName");
  const hiddenSenderDivision = document.getElementById("hiddenSenderDivision");
  const hiddenSenderId = document.getElementById("hiddenSenderId");
  const hiddenEmailSubject = document.getElementById("hiddenEmailSubject");
  const hiddenFromName = document.getElementById("hiddenFromName");
  const senderNicknameInput = document.getElementById("senderNicknameInput");

  // 4 Input Form Balasan Baru
  const kesanForRaraInput = document.getElementById("kesanForRaraInput");
  const evaluasiForRaraInput = document.getElementById("evaluasiForRaraInput");
  const pesanForRaraInput = document.getElementById("pesanForRaraInput");
  const senderIgInput = document.getElementById("senderIgInput");

  const feedbackForm = document.getElementById("feedbackForm");
  const formStatusMessage = document.getElementById("formStatusMessage");
  const submitFeedbackBtn = document.getElementById("submitFeedbackBtn");
  const submitBtnText = document.getElementById("submitBtnText");

  // Elemen Lightbox Foto
  const photoModal = document.getElementById("photoModal");
  const closePhotoModal = document.getElementById("closePhotoModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxDate = document.getElementById("lightboxDate");
  const lightboxText = document.getElementById("lightboxText");

  // ==========================================================================
  // 1. INISIALISASI TEKS KONFIGURASI
  // ==========================================================================
  function initConfig() {
    if (CONFIG.ownerName) {
      const proj = CONFIG.projectName || "Internal Catalyst";
      navOwnerName.textContent = proj;
      letterSignatureName.textContent = CONFIG.ownerName;
      ownerHighlights.forEach((el) => (el.textContent = CONFIG.ownerName));
    }
    if (CONFIG.heroBadge) heroBadge.textContent = CONFIG.heroBadge;
    if (CONFIG.heroTitle) heroTitle.textContent = CONFIG.heroTitle;
    if (CONFIG.heroSubtitle) heroSubtitle.textContent = CONFIG.heroSubtitle;
    if (CONFIG.ownerSecondIg && ownerSecondIgDisplay) {
      ownerSecondIgDisplay.textContent = CONFIG.ownerSecondIg;
    }
  }

  // ==========================================================================
  // 2. RENDER GALERI FOTO KENANGAN BERSAMA (RETRO BENTO GRID TANPA TULISAN)
  // ==========================================================================
  function renderMemories() {
    memoriesGrid.innerHTML = "";
    CONFIG.memories.forEach((item, index) => {
      const card = document.createElement("div");
      const isVideo = Boolean(item.video);
      card.className = `bento-tile${isVideo ? " bento-tile-video" : ""}`;

      if (isVideo) {
        const video = document.createElement("video");
        video.src = item.video;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.setAttribute("aria-label", item.caption || "Internal Catalyst memory video");
        card.appendChild(video);
      } else {
        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.caption || `Internal Catalyst Gallery ${index + 1}`;
        image.loading = "lazy";
        card.appendChild(image);

        card.addEventListener("click", () => {
          lightboxImg.src = item.image;
          lightboxDate.textContent = "";
          lightboxText.textContent = "";
          photoModal.classList.remove("hidden");
        });
      }

      memoriesGrid.appendChild(card);
    });
  }

  // ==========================================================================
  // 3. RENDER 51 AMPLOP PESAN TERKUNCI (DENGAN NAMA DIVISI)
  // ==========================================================================
  function formatNumber(num) {
    return String(num).padStart(2, "0");
  }

  function renderLetters(filterQuery = "") {
    lettersGrid.innerHTML = "";
    const query = filterQuery.trim().toLowerCase();

    const filtered = RECIPIENTS.filter((person) => {
      const numStr = formatNumber(person.id);
      const divName = person.division || person.role || "";
      return (
        person.name.toLowerCase().includes(query) ||
        divName.toLowerCase().includes(query) ||
        String(person.id) === query ||
        numStr.includes(query)
      );
    });

    totalCountEl.textContent = RECIPIENTS.length;
    visibleCountEl.textContent = filtered.length;

    if (filtered.length === 0) {
      emptyState.classList.remove("hidden");
    } else {
      emptyState.classList.add("hidden");
    }

    filtered.forEach((person) => {
      const isUnlocked = unlockedIds.includes(person.id);
      const divisionLabel = person.division || person.role || "Internal Catalyst";
      const photoSrc =
        person.photo ||
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80";
      const card = document.createElement("div");
      card.className = `envelope-card ${isUnlocked ? "unlocked" : ""}`;

      card.innerHTML = `
        <div>
          <div class="env-top">
            <span class="env-number">#${formatNumber(person.id)}</span>
            <span class="env-lock-status ${isUnlocked ? "is-unlocked" : "is-locked"}">
              ${isUnlocked ? "Unlocked" : "Locked"}
            </span>
          </div>
          <div class="env-profile-row">
            <div class="env-avatar">
              <img src="${photoSrc}" alt="${person.name}" loading="lazy" />
            </div>
            <div class="env-identity">
              <h3 class="env-name">${person.name}</h3>
              <p class="env-role">${divisionLabel}</p>
            </div>
          </div>
        </div>
        <div class="env-footer">
          <span>${isUnlocked ? "Read Message" : "Unlock Message"}</span>
          <span class="env-arrow">→</span>
        </div>
      `;

      card.addEventListener("click", () => handleEnvelopeClick(person));
      lettersGrid.appendChild(card);
    });
  }

  // Pencarian Nama / Divisi
  searchInput.addEventListener("input", (e) => {
    const val = e.target.value;
    clearSearchBtn.classList.toggle("hidden", val.length === 0);
    renderLetters(val);
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    renderLetters("");
    searchInput.focus();
  });

  resetSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    renderLetters("");
  });

  // ==========================================================================
  // 4. LOGIKA KLIK AMPLOP & VALIDASI PASSWORD
  // ==========================================================================
  function handleEnvelopeClick(person) {
    currentRecipient = person;

    if (unlockedIds.includes(person.id)) {
      openLetterModal(person);
      return;
    }

    const divisionLabel = person.division || person.role || "Internal Catalyst";
    pwModalNumber.textContent = `Letter #${formatNumber(person.id)}`;
    pwModalDivision.textContent = divisionLabel;
    pwModalName.textContent = person.name;
    passwordInput.value = "";
    passwordInput.type = "password";
    setPasswordEyeState(false);
    passwordError.classList.add("hidden");

    if (person.hint && person.hint.trim() !== "") {
      passwordHintBox.classList.remove("hidden");
      hintText.textContent = `Hint: ${person.hint}`;
      hintText.classList.add("hidden");
    } else {
      passwordHintBox.classList.add("hidden");
    }

    passwordModal.classList.remove("hidden");
    setTimeout(() => passwordInput.focus(), 100);
  }

  function setPasswordEyeState(isVisible) {
    const eyesClosed = togglePwVisibility.querySelector(".pw-eyes-closed");
    const eyesOpen = togglePwVisibility.querySelector(".pw-eyes-open");
    if (eyesClosed && eyesOpen) {
      eyesClosed.classList.toggle("hidden", isVisible);
      eyesOpen.classList.toggle("hidden", !isVisible);
    }
  }

  togglePwVisibility.addEventListener("click", () => {
    const showText = passwordInput.type === "password";
    passwordInput.type = showText ? "text" : "password";
    setPasswordEyeState(showText);
  });

  showHintBtn.addEventListener("click", () => {
    hintText.classList.toggle("hidden");
  });

  passwordForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentRecipient) return;

    const entered = passwordInput.value.trim();
    const submitBtn = passwordForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      let decryptedMessage = null;

      if (currentRecipient.lockedPayload) {
        // Mode Terenkripsi (Aman dari Inspect Element / DevTools)
        decryptedMessage = await decryptLockedPayload(currentRecipient.lockedPayload, entered);
      } else {
        // Fallback jika masih pakai plaintext
        const expected = String(currentRecipient.password || "").trim();
        if (entered.toLowerCase() === expected.toLowerCase()) {
          decryptedMessage = currentRecipient.message || "";
        }
      }

      if (decryptedMessage !== null) {
        passwordError.classList.add("hidden");
        unlockedMessages.set(currentRecipient.id, decryptedMessage);
        if (!unlockedIds.includes(currentRecipient.id)) {
          unlockedIds.push(currentRecipient.id);
        }
        passwordModal.classList.add("hidden");
        renderLetters(searchInput.value);
        openLetterModal(currentRecipient);
      } else {
        passwordError.classList.remove("hidden");
        passwordInput.select();
      }
    } catch (err) {
      console.error("Unable to unlock letter:", err);
      passwordModal.classList.remove("hidden");
      passwordError.textContent = "Something went wrong while unlocking this letter. Make sure you opened the site using its HTTP/HTTPS link.";
      passwordError.classList.remove("hidden");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  // ==========================================================================
  // 5. BUKA SURAT, FOTO PRIBADI & SIAPKAN 4 KOLOM FORM BALASAN
  // ==========================================================================
  function openLetterModal(person) {
    currentRecipient = person;
    const numFormatted = `#${formatNumber(person.id)}`;
    const divisionLabel = person.division || person.role || "Internal Catalyst";

    letterStampNumber.textContent = numFormatted;
    letterRecipientName.textContent = person.name;
    letterRecipientDivision.textContent = divisionLabel;

    // Sembunyikan polaroid di dalam modal surat karena foto sudah ada di Card Utama
    if (personalPhotoWrapper) {
      personalPhotoWrapper.classList.add("hidden");
    }

    // Render paragraf surat (dari hasil dekripsi)
    letterMessageBody.innerHTML = "";
    const resolvedMessage = unlockedMessages.get(person.id) ?? person.message ?? "";
    const paragraphs = resolvedMessage.split("\n\n");
    paragraphs.forEach((para) => {
      if (para.trim()) {
        const p = document.createElement("p");
        p.textContent = para.trim();
        letterMessageBody.appendChild(p);
      }
    });

    // Set identitas pengirim otomatis di form bawah surat
    const senderIdentity = `${person.name} (${numFormatted} • ${divisionLabel})`;
    if (formSenderBadge) formSenderBadge.textContent = senderIdentity;
    if (formSenderInline) formSenderInline.textContent = person.name;

    hiddenSenderName.value = person.name;
    hiddenSenderDivision.value = divisionLabel;
    hiddenSenderId.value = numFormatted;
    hiddenEmailSubject.value = `Internal Catalyst reply from ${person.name} (${divisionLabel} - ${numFormatted})`;
    hiddenFromName.value = `${person.name} (${divisionLabel})`;
    senderNicknameInput.value = `${person.name} — ${divisionLabel}`;

    // Reset 4 kolom input form
    kesanForRaraInput.value = "";
    evaluasiForRaraInput.value = "";
    pesanForRaraInput.value = "";
    if (senderIgInput) senderIgInput.value = "";
    formStatusMessage.classList.add("hidden");
    submitFeedbackBtn.disabled = false;
    submitBtnText.textContent = "Send to Moms";

    letterModal.classList.remove("hidden");
  }

  // ==========================================================================
  // 6. KIRIM FORM (KESAN, EVALUASI, PESAN & IG) KE EMAIL KAK RARA
  // ==========================================================================
  feedbackForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentRecipient) return;

    const numFormatted = `#${formatNumber(currentRecipient.id)}`;
    const divisionLabel = currentRecipient.division || currentRecipient.role || "-";
    const kesanText = kesanForRaraInput.value.trim();
    const evaluasiText = evaluasiForRaraInput.value.trim();
    const pesanText = pesanForRaraInput.value.trim();
    const igFirstText = senderIgInput ? senderIgInput.value.trim() || "(Not provided)" : "(Not provided)";

    const isWeb3Forms = CONFIG.emailProvider === "web3forms";
    const isUnconfiguredWeb3 =
      isWeb3Forms &&
      (!CONFIG.web3formsAccessKey ||
        CONFIG.web3formsAccessKey.includes("GANTI_DENGAN_ACCESS_KEY"));
    const isUnconfiguredFormspree =
      !isWeb3Forms &&
      (!CONFIG.formspreeEndpoint ||
        CONFIG.formspreeEndpoint.includes("GANTI_KODE_FORMSPREE"));

    if (isUnconfiguredWeb3 || isUnconfiguredFormspree) {
      formStatusMessage.className = "form-status error";
      formStatusMessage.innerHTML = `
        <strong>Simulation mode (Formspree endpoint not configured):</strong><br/>
        The feedback, message, and Instagram handle for <strong>${currentRecipient.name} (${divisionLabel})</strong> are ready.
        Add your Formspree endpoint URL (for example, <code>https://formspree.io/f/xxxxxx</code>) to <code>formspreeEndpoint</code> in <code>data.secret.js</code>, then regenerate <code>data.js</code> to enable email delivery.
      `;
      formStatusMessage.classList.remove("hidden");
      return;
    }

    submitFeedbackBtn.disabled = true;
    submitBtnText.textContent = "Sending...";
    formStatusMessage.classList.add("hidden");

    try {
      let response;

      if (isWeb3Forms) {
        const payload = {
          access_key: CONFIG.web3formsAccessKey,
          subject: `Reply to ${CONFIG.ownerName} — From: ${currentRecipient.name} (${divisionLabel} • ${numFormatted})`,
          from_name: `${currentRecipient.name} (${divisionLabel})`,
          Pengirim_Amplop: `${currentRecipient.name} (Amplop ${numFormatted})`,
          Biro: divisionLabel,
          "1_Kesan_Untuk_Kak_Rara": kesanText,
          "2_Evaluasi_Buat_Kak_Rara": evaluasiText,
          "3_Pesan_Untuk_Kak_Rara": pesanText,
          "4_Username_IG_First_Pengirim": igFirstText
        };

        response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        });
      } else {
        const formData = new FormData(feedbackForm);
        response = await fetch(CONFIG.formspreeEndpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: formData
        });
      }

      if (response.ok) {
        formStatusMessage.className = "form-status success";
        formStatusMessage.innerHTML = `
          <strong>Sent!</strong> Thanks so much, <strong>${currentRecipient.name}</strong>! Your feedback, message, and Instagram handle have been sent to ${CONFIG.ownerName}'s inbox. Feel free to follow each other on Instagram!
        `;
        formStatusMessage.classList.remove("hidden");
        kesanForRaraInput.value = "";
        evaluasiForRaraInput.value = "";
        pesanForRaraInput.value = "";
        if (senderIgInput) senderIgInput.value = "";
        submitBtnText.textContent = "Sent";
      } else {
        throw new Error("Failed to send to the email server.");
      }
    } catch (err) {
      formStatusMessage.className = "form-status error";
      formStatusMessage.textContent =
        "Sorry, there was a network issue while sending your message. Please try again.";
      formStatusMessage.classList.remove("hidden");
      submitFeedbackBtn.disabled = false;
      submitBtnText.textContent = "Send to Moms";
    }
  });

  // ==========================================================================
  // 7. TUTUP MODAL
  // ==========================================================================
  closePasswordModal.addEventListener("click", () => passwordModal.classList.add("hidden"));
  closeLetterModal.addEventListener("click", () => letterModal.classList.add("hidden"));
  closePhotoModal.addEventListener("click", () => photoModal.classList.add("hidden"));

  [passwordModal, letterModal, photoModal].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      passwordModal.classList.add("hidden");
      letterModal.classList.add("hidden");
      photoModal.classList.add("hidden");
    }
  });

  // ==========================================================================
  // 8. DRAGGABLE RETRO STICKERS (STIKER PILL BISA DIGESER KE MANA SAJA)
  // ==========================================================================
  function initDraggableStickers() {
    const stickers = document.querySelectorAll(".retro-sticker");
    const heroBand = document.getElementById("heroBand");
    if (!stickers.length || !heroBand) return;

    let topZ = 15;

    stickers.forEach((sticker) => {
      let isDragging = false;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;

      sticker.addEventListener("pointerdown", (e) => {
        isDragging = true;
        sticker.setPointerCapture(e.pointerId);
        sticker.classList.add("dragging");
        topZ += 1;
        sticker.style.zIndex = String(topZ);

        const bandRect = heroBand.getBoundingClientRect();
        const rect = sticker.getBoundingClientRect();

        // Kunci posisi saat ini ke left/top dalam px agar mulus saat digeser
        origLeft = rect.left - bandRect.left;
        origTop = rect.top - bandRect.top;
        sticker.style.left = `${origLeft}px`;
        sticker.style.top = `${origTop}px`;
        sticker.style.right = "auto";
        sticker.style.bottom = "auto";

        startX = e.clientX;
        startY = e.clientY;
      });

      sticker.addEventListener("pointermove", (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        sticker.style.left = `${origLeft + dx}px`;
        sticker.style.top = `${origTop + dy}px`;
      });

      const stopDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        sticker.classList.remove("dragging");
      };

      sticker.addEventListener("pointerup", stopDrag);
      sticker.addEventListener("pointercancel", stopDrag);
    });
  }

  // Jalankan semua inisialisasi
  initConfig();
  renderMemories();
  renderLetters();
  initDraggableStickers();
});
