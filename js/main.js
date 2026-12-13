/* ==========================================================================
   รายวิชา การดูแลสุขภาพผู้สูงอายุ
   Main JavaScript: Accessibility font controls, mobile nav, search, quiz, checklist
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Font Size Accessibility Switcher (persisted in localStorage)
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const fontBtns = document.querySelectorAll('.font-btn[data-font]');
  const FONT_KEY = 'elderly_course_font_size';

  function applyFontSize(size) {
    htmlEl.classList.remove('font-sm', 'font-md', 'font-lg');
    htmlEl.classList.add(`font-${size}`);
    fontBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.font === size);
    });
    try {
      localStorage.setItem(FONT_KEY, size);
    } catch (_) {
      // Ignore storage errors in restricted file:// contexts
    }
  }

  let savedFont = 'md';
  try {
    savedFont = localStorage.getItem(FONT_KEY) || 'md';
  } catch (_) {
    savedFont = 'md';
  }
  applyFontSize(savedFont);

  fontBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFontSize(btn.dataset.font);
    });
  });

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('primaryNavLinks');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Lesson Filter / Search (lessons.html)
     ------------------------------------------------------------------------ */
  const lessonSearch = document.getElementById('lessonSearch');
  const lessonArticles = document.querySelectorAll('.lesson-article');
  const lessonEmptyMsg = document.getElementById('lessonEmptyMsg');

  if (lessonSearch && lessonArticles.length > 0) {
    lessonSearch.addEventListener('input', () => {
      const query = lessonSearch.value.trim().toLowerCase();
      let visibleCount = 0;

      lessonArticles.forEach((article) => {
        const text = article.textContent.toLowerCase();
        const matched = !query || text.includes(query);
        article.style.display = matched ? '' : 'none';
        if (matched) visibleCount += 1;
      });

      if (lessonEmptyMsg) {
        lessonEmptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Tabs Switcher (assessment.html)
     ------------------------------------------------------------------------ */
  const tabBtns = document.querySelectorAll('.tab-btn[data-tab]');
  const tabPanels = document.querySelectorAll('.tab-panel');

  function activateTab(tabId) {
    tabBtns.forEach((b) => {
      const active = b.dataset.tab === tabId;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle('active', panel.id === tabId);
    });
  }

  function syncTabFromHash() {
    if (window.location.hash === '#checklist') {
      activateTab('panel-checklist');
    } else if (window.location.hash === '#quiz') {
      activateTab('panel-quiz');
    }
  }

  if (tabBtns.length > 0) {
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activateTab(btn.dataset.tab);
      });
    });

    syncTabFromHash();
    window.addEventListener('hashchange', syncTabFromHash);
  }

  /* ------------------------------------------------------------------------
     5. Interactive Knowledge Quiz (assessment.html)
     ------------------------------------------------------------------------ */
  const quizForm = document.getElementById('quizForm');
  const quizResetBtn = document.getElementById('quizResetBtn');
  const quizResultBanner = document.getElementById('quizResultBanner');
  const quizScoreText = document.getElementById('quizScoreText');
  const quizAdviceText = document.getElementById('quizAdviceText');

  if (quizForm) {
    quizForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const questions = quizForm.querySelectorAll('.quiz-question');
      let score = 0;
      let unanswered = 0;

      questions.forEach((qEl) => {
        const correctVal = qEl.dataset.answer;
        const explanation = qEl.dataset.explain || '';
        const selected = qEl.querySelector('input[type="radio"]:checked');
        const options = qEl.querySelectorAll('.quiz-option');
        const feedbackEl = qEl.querySelector('.quiz-feedback');

        options.forEach((opt) => opt.classList.remove('correct', 'incorrect'));

        if (!selected) {
          unanswered += 1;
          if (feedbackEl) {
            feedbackEl.className = 'quiz-feedback show bad';
            feedbackEl.textContent = 'ยังไม่ได้เลือกคำตอบสำหรับข้อนี้';
          }
          return;
        }

        const chosenLabel = selected.closest('.quiz-option');
        if (selected.value === correctVal) {
          score += 1;
          if (chosenLabel) chosenLabel.classList.add('correct');
          if (feedbackEl) {
            feedbackEl.className = 'quiz-feedback show ok';
            feedbackEl.textContent = `ถูกต้อง! ${explanation}`;
          }
        } else {
          if (chosenLabel) chosenLabel.classList.add('incorrect');
          const rightInput = qEl.querySelector(`input[value="${correctVal}"]`);
          if (rightInput && rightInput.closest('.quiz-option')) {
            rightInput.closest('.quiz-option').classList.add('correct');
          }
          if (feedbackEl) {
            feedbackEl.className = 'quiz-feedback show bad';
            feedbackEl.textContent = `ยังไม่ถูกต้อง — ${explanation}`;
          }
        }
      });

      const total = questions.length;
      const pct = Math.round((score / total) * 100);
      if (quizScoreText && quizAdviceText && quizResultBanner) {
        quizScoreText.textContent = `คุณทำได้ ${score} จาก ${total} คะแนน (${pct}%)`;
        if (unanswered > 0) {
          quizAdviceText.textContent = `มี ${unanswered} ข้อที่ยังไม่ได้ตอบ สามารถเลือกคำตอบและกดตรวจซ้ำได้เลยครับ`;
        } else if (pct >= 80) {
          quizAdviceText.textContent = 'ยอดเยี่ยมมาก! คุณมีความเข้าใจหลักการดูแลสุขภาพผู้สูงอายุในเกณฑ์ดีเยี่ยม';
        } else if (pct >= 60) {
          quizAdviceText.textContent = 'ผ่านเกณฑ์พื้นฐาน แนะนำให้ทบทวนข้อที่ตอบผิดในหน้าบทเรียนเพิ่มเติมครับ';
        } else {
          quizAdviceText.textContent = 'แนะนำให้กลับไปทบทวนเนื้อหาในหน่วยที่ 1–6 แล้วลองทำแบบทดสอบอีกครั้งนะครับ';
        }
        quizResultBanner.classList.add('show');
        quizResultBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    if (quizResetBtn) {
      quizResetBtn.addEventListener('click', () => {
        quizForm.reset();
        quizForm.querySelectorAll('.quiz-option').forEach((opt) => {
          opt.classList.remove('correct', 'incorrect');
        });
        quizForm.querySelectorAll('.quiz-feedback').forEach((fb) => {
          fb.className = 'quiz-feedback';
          fb.textContent = '';
        });
        if (quizResultBanner) {
          quizResultBanner.classList.remove('show');
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Home Fall-Prevention Checklist (assessment.html)
     ------------------------------------------------------------------------ */
  const checklistBoxes = document.querySelectorAll('.safety-check');
  const checklistProgressFill = document.getElementById('checklistProgressFill');
  const checklistScoreLabel = document.getElementById('checklistScoreLabel');
  const checklistAdviceLabel = document.getElementById('checklistAdviceLabel');
  const checklistResetBtn = document.getElementById('checklistResetBtn');

  function updateChecklistProgress() {
    if (checklistBoxes.length === 0) return;
    const total = checklistBoxes.length;
    let checked = 0;
    checklistBoxes.forEach((box) => {
      if (box.checked) checked += 1;
    });
    const pct = Math.round((checked / total) * 100);

    if (checklistProgressFill) {
      checklistProgressFill.style.width = `${pct}%`;
    }
    if (checklistScoreLabel) {
      checklistScoreLabel.textContent = `สภาพแวดล้อมปลอดภัยแล้ว ${checked} จาก ${total} รายการ (${pct}%)`;
    }
    if (checklistAdviceLabel) {
      if (checked === 0) {
        checklistAdviceLabel.textContent = 'ติ๊กเลือกรายการที่บ้านของคุณมีอยู่แล้ว เพื่อประเมินความพร้อมด้านความปลอดภัย';
      } else if (pct >= 85) {
        checklistAdviceLabel.textContent = 'ดีมาก! สภาพแวดล้อมที่บ้านมีความปลอดภัยสูง ลดความเสี่ยงการหกล้มได้มาก';
      } else if (pct >= 50) {
        checklistAdviceLabel.textContent = 'อยู่ในระดับปานกลาง ควรปรับปรุงรายการที่ยังไม่ได้ติ๊ก โดยเฉพาะบริเวณห้องน้ำและทางเดิน';
      } else {
        checklistAdviceLabel.textContent = 'มีความเสี่ยงต่อการพลัดตกหกล้มสูง ควรเร่งปรับสภาพแวดล้อม เช่น ติดราวจับและเพิ่มแสงสว่าง';
      }
    }
  }

  if (checklistBoxes.length > 0) {
    checklistBoxes.forEach((box) => {
      box.addEventListener('change', updateChecklistProgress);
    });
    updateChecklistProgress();

      if (checklistResetBtn) {
        checklistResetBtn.addEventListener('click', () => {
          checklistBoxes.forEach((box) => {
            box.checked = false;
          });
          updateChecklistProgress();
        });
      }
    }

  /* ------------------------------------------------------------------------
     7. Offline QR Code Renderer & Share Actions (index.html)
     ------------------------------------------------------------------------ */
  const qrContainer = document.getElementById('siteQrContainer');
  const qrUrlText = document.getElementById('qrUrlText');
  const qrCopyBtn = document.getElementById('qrCopyBtn');
  const qrDownloadBtn = document.getElementById('qrDownloadBtn');
  const qrStatusMsg = document.getElementById('qrStatusMsg');

  if (qrContainer && window.OfflineQR) {
    const CANONICAL_URL = 'https://nopamasro-coder.github.io/Health-Elderly/';
    const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    const targetUrl = isHttp
      ? window.location.origin + window.location.pathname.replace(/index\.html$/, '')
      : CANONICAL_URL;

    const svgMarkup = window.OfflineQR.toSVG(targetUrl, {
      size: 220,
      quiet: 3,
      fg: '#134e48',
      bg: '#ffffff'
    });
    qrContainer.innerHTML = svgMarkup;

    if (qrUrlText) {
      qrUrlText.textContent = targetUrl;
    }

    if (qrCopyBtn) {
      qrCopyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(targetUrl);
          if (qrStatusMsg) qrStatusMsg.textContent = 'คัดลอกลิงก์เว็บไซต์เรียบร้อยแล้ว';
        } catch (_) {
          if (qrStatusMsg) qrStatusMsg.textContent = 'ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกลิงก์ด้านบน';
        }
      });
    }

    if (qrDownloadBtn) {
      qrDownloadBtn.addEventListener('click', () => {
        const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = 'health-elderly-qrcode.svg';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(blobUrl);
        if (qrStatusMsg) qrStatusMsg.textContent = 'ดาวน์โหลดไฟล์ QR Code (.svg) เรียบร้อยแล้ว';
      });
    }
  }
})();
