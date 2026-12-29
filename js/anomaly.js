/* ============================================================
   www.救世主 — Anomaly & Worldview Engine (1999/07/20)
   Subtle artistic anomalies only. Zero jump scares.
   Features:
   1. Mechanical visitor counter (with occasional glitch digits)
   2. Per-page revisit text mutations (localStorage)
   3. Late-night greeting (00:00–04:59, or ?hour=2)
   4. Occasional Shift_JIS mojibake, impossible dates, repeated sentences
   5. 5-click trigger into Alternate Worldview (晴天・過曝世界)
   6. Self-updating abandoned-site ghost timestamps
   ============================================================ */

(function () {
  "use strict";

  var STORAGE_PREFIX = "kyuseishu_99_";

  function safeGet(key, fallback) {
    try {
      var v = localStorage.getItem(STORAGE_PREFIX + key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, String(val));
    } catch (e) {
      // Ignore private browsing quota errors
    }
  }

  function getParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (e) {
      return null;
    }
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  // ------------------------------------------------------------
  // 1. Page visit counter & subtle revisit mutations
  // ------------------------------------------------------------
  var pageKey = document.body.getAttribute("data-page") || "unknown";
  var visits = parseInt(safeGet("visit_" + pageKey, "0"), 10) + 1;
  safeSet("visit_" + pageKey, visits);

  var totalVisits = parseInt(safeGet("total_visits", "0"), 10) + 1;
  safeSet("total_visits", totalVisits);

  function applyRevisitMutations() {
    var nodes = document.querySelectorAll("[data-v2], [data-v3]");
    nodes.forEach(function (el) {
      if (!el.getAttribute("data-orig")) {
        el.setAttribute("data-orig", el.textContent);
      }
      if (visits >= 3 && el.getAttribute("data-v3")) {
        el.textContent = el.getAttribute("data-v3");
      } else if (visits >= 2 && el.getAttribute("data-v2")) {
        el.textContent = el.getAttribute("data-v2");
      }
    });

    var revealNodes = document.querySelectorAll("[data-revisit-show]");
    revealNodes.forEach(function (el) {
      var minV = parseInt(el.getAttribute("data-revisit-show"), 10) || 2;
      el.style.display = visits >= minV ? "" : "none";
    });

    var visitBadge = document.getElementById("visit-memory-note");
    if (visitBadge && visits >= 2) {
      visitBadge.textContent =
        "（※あなたはこのページを " + visits + " 回目の観測として開いています）";
    }
  }

  // ------------------------------------------------------------
  // 2. Mechanical Counter (6 digits)
  // ------------------------------------------------------------
  function initCounter() {
    var container = document.getElementById("retro-counter");
    if (!container) return;

    var base = parseInt(safeGet("hit_counter", "4198"), 10);
    // Slightly eerie increment on some visits
    var step = visits % 5 === 0 ? 7 : 1;
    var current = base + step;
    safeSet("hit_counter", current);

    function renderDigits(str, glitched) {
      container.innerHTML = "";
      for (var i = 0; i < str.length; i++) {
        var span = document.createElement("span");
        span.className = "counter-digit" + (glitched ? " glitched" : "");
        span.textContent = str.charAt(i);
        container.appendChild(span);
      }
    }

    var formatted = String(current).padStart(6, "0").slice(-6);
    renderDigits(formatted, false);

    // Subtle mechanical glitch occasionally
    var glitchValues = ["999999", "000000", "199907", "072099", "------"];
    setInterval(function () {
      if (Math.random() < 0.22) {
        var fake = glitchValues[Math.floor(Math.random() * glitchValues.length)];
        renderDigits(fake, true);
        setTimeout(function () {
          renderDigits(formatted, false);
        }, 1100);
      }
    }, 9500);
  }

  // ------------------------------------------------------------
  // 3. Late-Night Greeting (00:00 - 04:59, or ?hour=2)
  // ------------------------------------------------------------
  function initLateNight() {
    var now = new Date();
    var forcedHour = getParam("hour");
    var hour = forcedHour !== null ? parseInt(forcedHour, 10) : now.getHours();
    var min = pad2(now.getMinutes());
    var isLate = !isNaN(hour) && hour >= 0 && hour <= 4;

    if (isLate) {
      document.body.classList.add("is-midnight");
    }

    var banners = document.querySelectorAll("[data-late-night]");
    banners.forEach(function (el) {
      if (!isLate) return;
      var msg = "";
      if (hour === 0) {
        msg =
          "午前0時" + min + "分。日付が切り替わりましたが、ここでは1999年7月20日のままです。";
      } else if (hour <= 2) {
        msg =
          "午前" + hour + "時" + min + "分の接続を確認しました。まだ起きているのですね。画面の光だけが、部屋の中で実在しています。";
      } else {
        msg =
          "午前" + hour + "時" + min + "分。もうすぐ空が白くなります。晴天が来る前に、記録を閉じてください。";
      }
      el.textContent = msg;
      el.classList.add("active");
    });

    // Self-updating abandoned-site ghost date (shows today's real date)
    var ghostDates = document.querySelectorAll("[data-ghost-today]");
    var todayStr =
      now.getFullYear() + "/" + pad2(now.getMonth() + 1) + "/" + pad2(now.getDate());
    var timeStr = pad2(now.getHours()) + ":" + min;
    ghostDates.forEach(function (el) {
      var mode = el.getAttribute("data-ghost-today");
      if (mode === "datetime") {
        el.textContent = todayStr + " " + timeStr;
      } else {
        el.textContent = todayStr;
      }
    });
  }

  // ------------------------------------------------------------
  // 4. Mojibake, Date Errors, and Repeated Sentences
  // ------------------------------------------------------------
  var MOJIBAKE_POOL = [
    "縺吶∋縺ｦ縺ｯ豁｣蟶ｸ縺ｧ縺吶€・",
    "逾樊ｧ倥€∝ｿ懃ｭ斐↑縺・",
    "繧ｭ繝･繧ｦ繧ｻ繧､繧ｷ繝･",
    "荳也阜縺ｮ邨ゅｏ繧翫・譎ｴ螟ｩ",
    "実在性、譁・ｭ怜喧縺・",
    "1999/07/32 險倬鹸荳ｭ",
    "騾∽ｿ｡蜈井ｸ肴・ // NULL"
  ];

  var CORRUPT_DATES = [
    "1999/07/20",
    "1999/07/20",
    "1999/07/32",
    "1999/07/20 (自動更新)",
    "1999/00/00",
    "1999/07/20 25:61"
  ];

  function initSubtleAnomalies() {
    // Periodic quiet mojibake flicker
    var glitchTargets = Array.prototype.slice.call(
      document.querySelectorAll("[data-glitch]")
    );
    if (glitchTargets.length > 0) {
      setInterval(function () {
        if (Math.random() > 0.42) return;
        var el = glitchTargets[Math.floor(Math.random() * glitchTargets.length)];
        if (el.dataset.busy === "1") return;
        var prev = el.textContent;
        el.dataset.busy = "1";
        el.classList.add("is-glitching");
        el.textContent =
          MOJIBAKE_POOL[Math.floor(Math.random() * MOJIBAKE_POOL.length)];
        setTimeout(function () {
          el.textContent = prev;
          el.classList.remove("is-glitching");
          el.dataset.busy = "0";
        }, 780);
      }, 6500);
    }

    // Subtle date drift on Last Update / dated labels
    var dateNodes = Array.prototype.slice.call(
      document.querySelectorAll("[data-date-drift]")
    );
    if (dateNodes.length > 0) {
      if (visits >= 3 && Math.random() < 0.45) {
        dateNodes[0].textContent = "1999/07/32";
      }
      setInterval(function () {
        if (Math.random() > 0.35) return;
        var el = dateNodes[Math.floor(Math.random() * dateNodes.length)];
        var orig = el.getAttribute("data-date-drift") || "1999/07/20";
        el.textContent =
          CORRUPT_DATES[Math.floor(Math.random() * CORRUPT_DATES.length)];
        setTimeout(function () {
          el.textContent = orig;
        }, 2200);
      }, 11000);
    }

    // Repeated sentence echo on revisit or quiet delay
    var repeatNodes = document.querySelectorAll("[data-repeat]");
    repeatNodes.forEach(function (el) {
      var phrase = el.getAttribute("data-repeat");
      if (visits >= 2 && phrase && !el.dataset.repeated) {
        el.dataset.repeated = "1";
        el.textContent = el.textContent + " " + phrase;
      }
    });
  }

  // ------------------------------------------------------------
  // 5. Alternate Worldview (5-click trigger: 晴天・過曝世界)
  // ------------------------------------------------------------
  var clickCount = 0;
  var clickResetTimer = null;
  var whisperEl = null;

  function showWhisper(text, ms) {
    if (!whisperEl) {
      whisperEl = document.createElement("div");
      whisperEl.className = "world-whisper";
      document.body.appendChild(whisperEl);
    }
    whisperEl.textContent = text;
    whisperEl.classList.add("show");
    setTimeout(function () {
      if (whisperEl) whisperEl.classList.remove("show");
    }, ms || 2400);
  }

  function applyWorldview(isDay, animate) {
    if (animate) {
      document.body.classList.add("world-shifting");
      setTimeout(function () {
        document.body.classList.remove("world-shifting");
      }, 320);
    }

    if (isDay) {
      document.body.classList.add("alt-world");
    } else {
      document.body.classList.remove("alt-world");
    }

    // Swap alternate worldview text on any [data-alt] elements
    var altNodes = document.querySelectorAll("[data-alt]");
    altNodes.forEach(function (el) {
      if (!el.getAttribute("data-night-text")) {
        el.setAttribute("data-night-text", el.textContent);
      }
      if (isDay) {
        el.textContent = el.getAttribute("data-alt");
      } else {
        el.textContent = el.getAttribute("data-night-text");
      }
    });

    // Inject return bar at top of body when in alt-world
    var existingBar = document.getElementById("world-return-bar");
    if (!existingBar) {
      var bar = document.createElement("div");
      bar.id = "world-return-bar";
      bar.className = "world-return-bar";
      bar.innerHTML =
        '観測位相：<strong>白昼・過曝領域（終ノ空）</strong>　—　空が白すぎて境界が失われています。　<a href="javascript:void(0)" id="exit-alt-world">[ 元の夜へ戻る ]</a>';
      document.body.insertBefore(bar, document.body.firstChild);
      var exitBtn = document.getElementById("exit-alt-world");
      if (exitBtn) {
        exitBtn.addEventListener("click", function (e) {
          e.preventDefault();
          safeSet("world", "night");
          applyWorldview(false, true);
          showWhisper("夜の記録に戻りました。", 2200);
        });
      }
    }
  }

  function initWorldviewTriggers() {
    var paramWorld = getParam("world");
    if (paramWorld === "day" || paramWorld === "night") {
      safeSet("world", paramWorld);
    }

    var savedWorld = safeGet("world", "night");
    if (savedWorld === "day") {
      applyWorldview(true, false);
    }

    var triggers = document.querySelectorAll("[data-world-trigger]");
    triggers.forEach(function (el) {
      el.addEventListener("click", function () {
        clickCount += 1;
        clearTimeout(clickResetTimer);
        clickResetTimer = setTimeout(function () {
          clickCount = 0;
        }, 4500);

        if (clickCount === 2) {
          showWhisper("……応答なし。", 1400);
        } else if (clickCount === 3) {
          showWhisper("誰かが空を見上げている。", 1600);
        } else if (clickCount === 4) {
          showWhisper("あと一度で、晴天になります。", 1800);
        } else if (clickCount >= 5) {
          clickCount = 0;
          var nowDay = !document.body.classList.contains("alt-world");
          safeSet("world", nowDay ? "day" : "night");
          applyWorldview(nowDay, true);
          showWhisper(
            nowDay
              ? "世界の終わりは晴天でした。"
              : "元の夜へ戻りました。",
            2800
          );
        }
      });
    });
  }

  // ------------------------------------------------------------
  // Initialize on DOM ready
  // ------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", function () {
    applyRevisitMutations();
    initCounter();
    initLateNight();
    initSubtleAnomalies();
    initWorldviewTriggers();
  });
})();
