(function () {
  "use strict";

  const ta = document.getElementById("ta");
  const rowsEl = document.getElementById("rows");
  const sugEl = document.getElementById("suggestions");
  const toastEl = document.getElementById("toast");
  const chipEl = document.getElementById("layoutChip");
  const emojiStrip = document.getElementById("emojiStrip");
  const charCount = document.getElementById("charCount");
  const clipPanel = document.getElementById("clipPanel");
  const clipBackdrop = document.getElementById("clipBackdrop");
  const clipList = document.getElementById("clipList");

  const ZWNJ = "\u200c";
  const LS_CLIP = "hoosha_kb_clip";
  const LS_WORDS = "hoosha_kb_words";

  /* ---------------- واژه‌نامه‌ها ---------------- */
  const DICT_FA = (
    "سلام خوبی چطوری ممنون مرسی باشه بله نه امروز فردا دیروز امشب " +
    "صبح بخیر شب خداحافظ کجایی چیکار میکنی می‌کنی می‌خوام می‌تونم نمی‌تونم " +
    "الان واقعا حتما شاید چون برای اینکه ولی اما خیلی خوب بهتر بهترین " +
    "دوست عزیز دل جان جانم عزیزم هوشا فارسی کوردی کوردستان ایران تهران " +
    "اصفهان مشهد شیراز تبریز ان‌شاءالله ماشاءالله اینترنت گوشی پیام " +
    "تصویر عکس موسیقی ویدیو برنامه شبکه سایت دانلود آپلود سلامتی " +
    "روز عصر وقت شب‌بخیر دستت درد نکنه لطف داری زحمت کشیدی دمت گرم " +
    "چشم حتماً بریم بیا باشه پس فردا پس‌فردا هفته آخر شبانه‌روز کار " +
    "خانه مدرسه دانشگاه معلم دانشجو کتاب خوراک ناهار شام صبحانه چای " +
    "بفرست بگیر بیار ببر بنویس بخون بگو ببین بشنو"
  ).split(/\s+/);

  const DICT_KU = (
    "سڵاو چۆنی چونی باش باشە سوپاس زۆر کوردی کوردستان سلێمانی هەولێر دهۆک " +
    "کەرکووک ئازادی ژیان دڵ گیان خۆشەویستی ئەمڕۆ بەیانی دوێنێ ئێوارە " +
    "شەو من تۆ ئەو ئێمە ئێوە ئەوان بە بۆ لە لەگەڵ چۆن بۆچی کێ چی چەند " +
    "هەرێم هەرێمی زمان قسە پێکەوە باشی سپاس خۆشبێ خەریکی چاک ئێستا " +
    "سبەینێ دوێنێ خوێندن کار ماڵ خانوو کتێب نان چا خۆش دڵخۆش بەخێر بێی " +
    "بەیانیت باش شەویت باش کێی لەکوێ چەندی تەمەن ساڵ ڕۆژ مانگ"
  ).split(/\s+/);

  const DICT_EN = (
    "hello hi thanks thank you please today tomorrow yesterday good morning " +
    "night how what where who when yes no sorry okay the and for with that " +
    "this from have will just about keyboard persian kurdish english message " +
    "send home work love time people day night name friend"
  ).split(/\s+/);

  /* ---------------- حرف‌های جایگزین (کوردی و عربی) ---------------- */
  const ALT = {
    "ا": ["آ", "أ", "إ"],
    "ر": ["ڕ"],
    "ل": ["ڵ"],
    "ف": ["ڤ"],
    "ک": ["ك"],
    "و": ["ۆ", "ؤ"],
    "ی": ["ێ", "ئ"],
    "ه": ["ھ", "ە", "ة"],
    "#": ["٪"],
    "_": ["-", "—"],
    "،": [".", ",", "؛"],
    "؟": ["?", "!"],
    "ء": ["ؤ", "ئ"],
    ".": ["،", ",", "؛", "!", "?", "'"],
  };

  /* ---------------- ساختار صفحه‌ها ---------------- */
  const FA_DIGITS = ["۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹", "۰"];
  const EN_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

  function chars(str) {
    return Array.from(str).map(function (c) { return { c: c }; });
  }
  function digits(row) {
    return row.map(function (c) { return { c: c }; });
  }

  let layout = "fa";      // fa | en | sym | sym2
  let base = "fa";        // last letter layout (fa | en)
  let shift = 0;          // 0 off, 1 once, 2 caps
  let lastShiftTap = 0;

  function lettersLabel() { return base === "en" ? "ABC" : "ابپ"; }

  function rowsFor(lay) {
    if (lay === "fa") {
      return [
        { keys: digits(FA_DIGITS) },
        { keys: chars("ضصثقفغعهخحج") },
        { keys: chars("شسیبلاتنمکگ") },
        { keys: chars("ظطزژرذدپوچ").concat([{ t: "bksp", w: 1.35 }]) },
        { keys: [
          { t: "sym", label: "?۱۲۳", w: 1.3 },
          { c: "ء" }, { c: "#" }, { c: "_" }, { c: "." },
          { t: "lang" },
          { t: "space", label: "فارسی", w: 4 },
          { c: "؟" },
          { t: "enter", w: 1.25 },
        ] },
      ];
    }
    if (lay === "en") {
      const up = shift ? "QWERTYUIOPASDFGHJKLZXCVBNM" : "qwertyuiopasdfghjklzxcvbnm";
      return [
        { keys: digits(EN_DIGITS) },
        { keys: chars(up.slice(0, 10)) },
        { keys: chars(up.slice(10, 19)), pad: true },
        { keys: [{ t: "shift", w: 1.35 }].concat(chars(up.slice(19, 26)), [{ t: "bksp", w: 1.35 }]) },
        { keys: [
          { t: "sym", label: "?123", w: 1.3 },
          { c: "#" }, { c: "_" }, { c: "." },
          { t: "lang" },
          { t: "space", label: "QWERTY", w: 4 },
          { c: "." },
          { t: "enter", w: 1.25 },
        ] },
      ];
    }
    if (lay === "sym") {
      return [
        { keys: digits(FA_DIGITS) },
        { keys: [
          { c: "@" }, { c: "#" }, { c: "ریال", label: "ریال", w: 1.4, out: "ریال " },
          { c: "_" }, { c: "&" }, { c: "-" }, { c: "+" }, { c: "(" }, { c: ")" }, { c: "/" },
        ] },
        { keys: [
          { t: "more", label: "=\\<", w: 1.35 },
          { c: "/" }, { c: "«" }, { c: "»" }, { c: ":" }, { c: "؛" }, { c: "!" }, { c: "؟" },
          { t: "bksp", w: 1.35 },
        ] },
        { keys: [
          { t: "letters", label: lettersLabel(), w: 1.35 }, { c: "," }, { t: "space", label: "فاصله", w: 4 },
          { c: "." }, { t: "enter", w: 1.25 },
        ] },
      ];
    }
    // sym2
    return [
      { keys: digits(FA_DIGITS) },
      { keys: chars("٪٫٬﷼€$£¥°±") },
      { keys: [
        { t: "more", label: "۱۲۳", w: 1.35 },
        { c: "×" }, { c: "÷" }, { c: "~" }, { c: "^" }, { c: "|" }, { c: "\\" },
        { c: "<" }, { c: ">" },
        { t: "bksp", w: 1.35 },
      ] },
      { keys: [
        { t: "letters", label: lettersLabel(), w: 1.35 }, { c: "," }, { t: "space", label: "فاصله", w: 4 },
        { c: "." }, { t: "enter", w: 1.25 },
      ] },
    ];
  }

  const ICONS = {
    bksp: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M20.5 5h-10a2 2 0 0 0-1.5.7L4 12l5 6.3a2 2 0 0 0 1.5.7h10A1.5 1.5 0 0 0 22 17.5v-11A1.5 1.5 0 0 0 20.5 5Zm-4.1 10.2-1.4 1.4L13 14.6l-2 2-1.4-1.4 2-2-2-2 1.4-1.4 2 2 2-2 1.4 1.4-2 2Z"/></svg>',
    shift: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 4 4 13h4.5v6h7v-6H20Z"/></svg>',
    enter: '<svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M5 12.6 9.8 17.4 19 7.4"/></svg>',
    lang: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.6 2.4 4 5.4 4 9s-1.4 6.6-4 9m0-18c-2.6 2.4-4 5.4-4 9s1.4 6.6 4 9M3.4 9h17.2M3.4 15h17.2"/></svg>',
  };

  const ARIA = {
    bksp: "پاک کردن", shift: "حرف بزرگ", enter: "تایید", space: "فاصله",
    lang: "تغییر زبان", sym: "نمادها", more: "نمادهای بیشتر", letters: "بازگشت به حروف",
  };

  /* ---------------- ساخت کلیدها ---------------- */
  let keyNode = null;

  function makeKey(k) {
    if (!k.t) k.t = "c";
    const b = document.createElement("button");
    b.type = "button";
    b.className = "key";
    b.style.flexGrow = String(k.w || 1);

    if (k.t !== "c") {
      b.classList.add("key--fn");
      if (k.t === "space") { b.classList.add("key--space"); b.removeAttribute("style"); b.style.flexGrow = String(k.w || 4); }
      if (k.t === "enter") b.classList.add("key--enter");
      if (k.t === "shift") { b.classList.add("key--shift"); if (shift === 2) b.classList.add("is-active"); }
      if (k.t === "bksp" || k.t === "shift" || k.t === "enter" || k.t === "lang") {
        b.innerHTML = ICONS[k.t];
        b.setAttribute("aria-label", ARIA[k.t] || "");
      } else {
        b.textContent = k.label || "";
        b.setAttribute("aria-label", ARIA[k.t] || k.label || "");
        if (k.t === "space") b.setAttribute("aria-label", "فاصله");
      }
      if (k.t === "shift") b.setAttribute("aria-label", shift === 2 ? "قفل حروف بزرگ" : "حرف بزرگ");
    } else {
      b.textContent = k.label || k.c;
      if (k.c === "ء") b.classList.add("key--hamza");
      b.setAttribute("aria-label", k.c);
    }
    b.dataset.type = k.t || "c";
    return b;
  }

  function renderRows() {
    rowsEl.textContent = "";
    keyNode = new Map();
    rowsFor(layout).forEach(function (row) {
      const r = document.createElement("div");
      r.className = "kb-row" + (row.pad ? " kb-row--pad" : "");
      row.keys.forEach(function (k) {
        const el = makeKey(k);
        keyNode.set(el, k);
        r.appendChild(el);
      });
      rowsEl.appendChild(r);
    });
    updateChip();
  }

  function updateChip() {
    const names = {
      fa: "فارسی / کوردی",
      en: "English",
      sym: "نمادها",
      "sym2": "نمادهای بیشتر",
    };
    chipEl.textContent = names[layout] || "";
  }

  /* ---------------- درج متن ---------------- */
  function insertText(str) {
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    ta.value = ta.value.slice(0, start) + str + ta.value.slice(end);
    const pos = start + str.length;
    ta.selectionStart = ta.selectionEnd = pos;
    ta.focus();
    afterEdit();
  }

  function backspace() {
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    if (start === end) {
      if (start === 0) return;
      // حذف کاراکتر ترکیبی (پایه + اعراب/همزه) به‌صورت یک واحد
      let from = start - 1;
      const cp = ta.value.charCodeAt(from);
      if (cp >= 0x064b && cp <= 0x065f && from > 0) from -= 1;
      ta.value = ta.value.slice(0, from) + ta.value.slice(end);
      ta.selectionStart = ta.selectionEnd = from;
    } else {
      ta.value = ta.value.slice(0, start) + ta.value.slice(end);
      ta.selectionStart = ta.selectionEnd = start;
    }
    ta.focus();
    afterEdit();
  }

  function deleteWord() {
    const before = ta.value.slice(0, ta.selectionStart);
    const m = before.match(/[\u0600-\u06FF\u0750-\u077F\u200cA-Za-z'’]+[\s]*$/);
    const n = m ? m[0].length : 1;
    ta.selectionStart = Math.max(0, ta.selectionStart - n);
    backspace();
  }

  function afterEdit() {
    updateSuggest();
    updateCount();
  }

  function updateCount() {
    const n = ta.value.replace(/\n/g, "").length;
    charCount.textContent = n.toLocaleString("fa-IR") + " نویسه";
  }

  /* ---------------- واژه‌نامه‌ی شخصی ---------------- */
  function personalWords() {
    try { return JSON.parse(localStorage.getItem(LS_WORDS)) || []; } catch (e) { return []; }
  }
  function addPersonal(word) {
    word = (word || "").trim();
    if (word.length < 3) return false;
    const list = personalWords();
    if (list.indexOf(word) !== -1) return false;
    list.unshift(word);
    try { localStorage.setItem(LS_WORDS, JSON.stringify(list.slice(0, 600))); } catch (e) {}
    return true;
  }

  function currentWord() {
    const before = ta.value.slice(0, ta.selectionStart);
    const m = before.match(/[\u0600-\u06FF\u0750-\u077F\u200cA-Za-z'’]+$/);
    return m ? m[0] : "";
  }

  function isLatin(s) { return /^[A-Za-z'’]+$/.test(s); }

  let suggestWords = [];

  function updateSuggest() {
    const w = currentWord();
    suggestWords = [];
    if (w && w.length >= 1) {
      const pool = isLatin(w) ? DICT_EN : personalWords().concat(DICT_FA, DICT_KU);
      const seen = Object.create(null);
      for (let i = 0; i < pool.length; i++) {
        const item = pool[i];
        if (item === w || seen[item]) continue;
        if (item.toLowerCase().indexOf(w.toLowerCase()) === 0) {
          seen[item] = 1;
          suggestWords.push(item);
          if (suggestWords.length >= 3) break;
        }
      }
    }
    sugEl.textContent = "";
    suggestWords.forEach(function (s) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = s;
      b.dataset.word = s;
      sugEl.appendChild(b);
    });
  }

  function replaceCurrentWord(word, withSpace) {
    const cur = currentWord();
    const start = ta.selectionStart;
    const from = start - cur.length;
    ta.value = ta.value.slice(0, from) + word + (withSpace ? " " : "") + ta.value.slice(ta.selectionEnd);
    const pos = from + word.length + (withSpace ? 1 : 0);
    ta.selectionStart = ta.selectionEnd = pos;
    ta.focus();
    afterEdit();
  }

  // کلیک روی پیشنهاد / نگه‌داشتن برای ذخیره در واژه‌نامه
  let chipTimer = null, chipLong = false;
  sugEl.addEventListener("pointerdown", function (e) {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    e.preventDefault();
    chipLong = false;
    clearTimeout(chipTimer);
    chipTimer = setTimeout(function () {
      chipLong = true;
      if (addPersonal(chip.dataset.word)) toast("«" + chip.dataset.word + "» به واژه‌نامه‌ی شخصی اضافه شد");
      else toast("این واژه از قبل ذخیره شده بود");
    }, 450);
  });
  sugEl.addEventListener("pointerup", function (e) {
    const chip = e.target.closest(".chip");
    clearTimeout(chipTimer);
    if (!chip || chipLong) return;
    e.preventDefault();
    replaceCurrentWord(chip.dataset.word, true);
  });
  sugEl.addEventListener("pointercancel", function () { clearTimeout(chipTimer); });

  /* ---------------- توست ---------------- */
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 1900);
  }

  /* ---------------- اجرای کلید ---------------- */
  function doKey(k) {
    if (k.t === "c") {
      let ch = k.out !== undefined ? k.out : k.c;
      if (layout === "en" && shift) {
        ch = ch.toUpperCase();
        if (shift === 1) { shift = 0; renderRows(); }
      }
      insertText(ch);
      return;
    }
    switch (k.t) {
      case "space": {
        const w = currentWord();
        if (w) addPersonal(w);
        insertText(" ");
        break;
      }
      case "enter":
        insertText("\n");
        break;
      case "bksp":
        break; // در pointerdown انجام می‌شود
      case "shift": {
        const now = Date.now();
        if (now - lastShiftTap < 340) shift = shift === 2 ? 0 : 2;
        else shift = shift === 1 ? 0 : 1;
        lastShiftTap = now;
        renderRows();
        break;
      }
      case "lang": {
        if (layout === "sym" || layout === "sym2") { layout = base === "en" ? "en" : "fa"; }
        else { base = layout === "fa" ? "en" : "fa"; layout = base; shift = 0; }
        renderRows();
        break;
      }
      case "sym":
        layout = "sym";
        renderRows();
        break;
      case "more":
        layout = layout === "sym2" ? "sym" : "sym2";
        renderRows();
        break;
      case "letters":
        layout = base;
        renderRows();
        break;
    }
  }

  /* ---------------- لمس، نگه‌داشتن و پاپ‌آپ ---------------- */
  let press = null;         // { el, k, x, y }
  let lpTimer = null;
  let longHandled = false;
  let popupEl = null;
  let popupItems = [];
  let popupActive = 0;

  function openPopup(el, k) {
    const alts = ALT[k.c];
    if (!alts || !alts.length) return;
    popupEl = document.createElement("div");
    popupEl.className = "popup";
    alts.forEach(function (a, i) {
      const it = document.createElement("button");
      it.type = "button";
      it.className = "popup-item" + (i === 0 ? " is-active" : "");
      it.textContent = a;
      it.tabIndex = -1;
      popupEl.appendChild(it);
    });
    document.body.appendChild(popupEl);
    popupItems = alts;
    popupActive = 0;
    positionPopup(el);
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
  }

  function positionPopup(el) {
    if (!popupEl) return;
    const r = el.getBoundingClientRect();
    const pr = popupEl.getBoundingClientRect();
    let left = r.left + r.width / 2 - pr.width / 2;
    left = Math.max(6, Math.min(left, window.innerWidth - pr.width - 6));
    let top = r.top - pr.height - 8;
    if (top < 6) top = r.bottom + 8;
    popupEl.style.left = left + "px";
    popupEl.style.top = top + "px";
  }

  function setPopupActive(i) {
    if (!popupEl || i === popupActive) return;
    popupActive = i;
    Array.prototype.forEach.call(popupEl.children, function (c, idx) {
      c.classList.toggle("is-active", idx === i);
    });
    if (navigator.vibrate) { try { navigator.vibrate(4); } catch (e) {} }
  }

  function clearPopup() {
    if (popupEl && popupEl.parentNode) popupEl.parentNode.removeChild(popupEl);
    popupEl = null;
    popupItems = [];
  }

  // تکرار حذف با نگه‌داشتن
  let bkspDelay = null, bkspRep = null, bkspWordTimer = null;

  function startBksp() {
    backspace();
    bkspDelay = setTimeout(function () {
      bkspRep = setInterval(backspace, 70);
    }, 480);
    bkspWordTimer = setTimeout(function () {
      clearTimeout(bkspDelay);
      clearInterval(bkspRep);
      deleteWord();
    }, 900);
  }
  function stopBksp() {
    clearTimeout(bkspDelay); clearInterval(bkspRep); clearTimeout(bkspWordTimer);
    bkspDelay = bkspRep = bkspWordTimer = null;
  }

  rowsEl.addEventListener("pointerdown", function (e) {
    const el = e.target.closest(".key");
    if (!el) return;
    e.preventDefault();
    const k = keyNode.get(el);
    if (!k) return;

    el.classList.add("is-down");
    press = { el: el, k: k };
    longHandled = false;

    if (k.t === "c" && ALT[k.c]) {
      lpTimer = setTimeout(function () {
        clearTimeout(lpTimer);
        openPopup(el, k);
      }, 380);
    } else if (k.t === "space") {
      lpTimer = setTimeout(function () {
        longHandled = true;
        insertText(ZWNJ);
        toast("نیم‌فاصله (ZWNJ) درج شد");
      }, 520);
    } else if (k.t === "bksp") {
      startBksp();
    }
  });

  window.addEventListener("pointermove", function (e) {
    if (!press) return;
    if (popupEl) {
      let best = -1, bestDist = Infinity;
      Array.prototype.forEach.call(popupEl.children, function (c, i) {
        const r = c.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const d = Math.abs(e.clientX - cx) + Math.abs(e.clientY - cy) * 0.35;
        if (d < bestDist) { bestDist = d; best = i; }
      });
      if (best >= 0) setPopupActive(best);
      return;
    }
    // لغزش افقی روی کلیدها (رد شدن با انگشت)
    if (press && Math.abs(e.clientX - press.el.getBoundingClientRect().left - press.el.getBoundingClientRect().width / 2) > 26) {
      // فقط جابه‌جایی حالت فشرده
    }
  }, { passive: true });

  window.addEventListener("pointerup", function (e) {
    if (!press) return;
    const el = press.el, k = press.k;
    el.classList.remove("is-down");
    clearTimeout(lpTimer);
    if (k.t === "bksp") stopBksp();

    if (longHandled) {
      longHandled = false;
      clearPopup();
      press = null;
      return;
    }
    if (popupEl) {
      const chosen = popupItems[popupActive];
      clearPopup();
      press = null;
      if (chosen) insertText(chosen);
      return;
    }
    press = null;
    if (k.t !== "bksp") doKey(k);
  });

  window.addEventListener("pointercancel", function () {
    if (!press) return;
    press.el.classList.remove("is-down");
    clearTimeout(lpTimer);
    stopBksp();
    clearPopup();
    longHandled = false;
    press = null;
  });

  /* ---------------- ایموجی‌ها ---------------- */
  const EMOJIS = ["📍", "👆", "👍", "❤️", "🌹", "😭", "😊", "😘", "😂", "🤍"];
  EMOJIS.forEach(function (em) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = em;
    b.setAttribute("aria-label", "ایموجی " + em);
    b.addEventListener("click", function () { insertText(em); });
    emojiStrip.appendChild(b);
  });

  /* ---------------- کلیپ‌بورد ---------------- */
  function getClip() {
    try { return JSON.parse(localStorage.getItem(LS_CLIP)) || []; } catch (e) { return []; }
  }
  function setClip(arr) {
    try { localStorage.setItem(LS_CLIP, JSON.stringify(arr.slice(0, 24))); } catch (e) {}
    renderClip();
  }
  function addClip(text) {
    text = (text || "").replace(/\s+$/, "");
    if (!text.trim()) return false;
    const list = getClip().filter(function (x) { return x !== text; });
    list.unshift(text);
    setClip(list);
    return true;
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const t = document.createElement("textarea");
      t.value = text;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) {}
      document.body.removeChild(t);
      ta.focus();
      return ok;
    }
  }

  function renderClip() {
    const list = getClip();
    clipList.textContent = "";
    if (!list.length) {
      const li = document.createElement("li");
      li.className = "clip-empty";
      li.textContent = "هنوز چیزی ذخیره نشده. متن را کپی کن یا «افزودن از کادر متن» را بزن.";
      clipList.appendChild(li);
      return;
    }
    list.forEach(function (text, idx) {
      const li = document.createElement("li");
      li.className = "clip-item";

      const main = document.createElement("button");
      main.type = "button";
      main.className = "clip-text";
      main.dir = "auto";
      main.textContent = text;
      main.title = "چسباندن در کادر نوشتن";
      main.addEventListener("click", function () {
        insertText(text);
        closeClip();
        toast("چسبانده شد");
      });

      const actions = document.createElement("div");
      actions.className = "clip-actions";

      const cp = document.createElement("button");
      cp.type = "button";
      cp.className = "clip-act";
      cp.textContent = "کپی";
      cp.addEventListener("click", async function () {
        const ok = await copyToClipboard(text);
        toast(ok ? "در کلیپ‌بورد دستگاه کپی شد" : "کپی نشد؛ متن را دستی انتخاب کن");
      });

      const del = document.createElement("button");
      del.type = "button";
      del.className = "clip-act clip-act--del";
      del.textContent = "حذف";
      del.setAttribute("aria-label", "حذف مورد " + (idx + 1));
      del.addEventListener("click", function () {
        const cur = getClip();
        cur.splice(idx, 1);
        setClip(cur);
      });

      actions.appendChild(cp);
      actions.appendChild(del);
      li.appendChild(main);
      li.appendChild(actions);
      clipList.appendChild(li);
    });
  }

  function openClip() {
    renderClip();
    clipPanel.hidden = false;
    clipBackdrop.hidden = false;
    document.getElementById("clipClose").focus();
  }
  function closeClip() {
    clipPanel.hidden = true;
    clipBackdrop.hidden = true;
  }

  document.getElementById("clipBtn").addEventListener("click", openClip);
  document.getElementById("clipClose").addEventListener("click", closeClip);
  clipBackdrop.addEventListener("click", closeClip);
  document.getElementById("clipAddFromBox").addEventListener("click", function () {
    if (addClip(ta.value)) toast("متن کادر به کلیپ‌بورد اضافه شد");
    else toast("کادر نوشتن خالی است");
  });
  document.getElementById("clipClearAll").addEventListener("click", function () {
    setClip([]);
    toast("کلیپ‌بورد پاک شد");
  });

  document.addEventListener("copy", function () {
    const sel = (ta.selectionStart !== ta.selectionEnd)
      ? ta.value.slice(ta.selectionStart, ta.selectionEnd)
      : String(window.getSelection());
    if (sel && sel.trim()) addClip(sel);
  });

  /* ---------------- نوار ویرایشگر ---------------- */
  document.querySelector(".editor-bar").addEventListener("click", async function (e) {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === "copy") {
      if (!ta.value.trim()) { toast("کادر نوشتن خالی است"); return; }
      const ok = await copyToClipboard(ta.value);
      addClip(ta.value);
      toast(ok ? "متن کپی شد و در کلیپ‌بورد ذخیره شد" : "متن ذخیره شد؛ کپی خودکار ممکن نشد");
    } else if (act === "paste") {
      let text = "";
      try { text = await navigator.clipboard.readText(); } catch (err) { text = ""; }
      if (text) { insertText(text); toast("چسبانده شد"); }
      else { openClip(); toast("از کلیپ‌بورد یکی را انتخاب کن"); }
    } else if (act === "clear") {
      if (!ta.value) return;
      ta.select();
      document.execCommand("delete");
      afterEdit();
      ta.focus();
    }
  });

  ta.addEventListener("input", afterEdit);
  ta.addEventListener("click", updateSuggest);
  ta.addEventListener("keyup", updateSuggest);

  /* ---------------- شروع ---------------- */
  renderRows();
  renderClip();
  updateCount();
  updateSuggest();
  ta.focus({ preventScroll: true });
})();
