/* ============================================================
   www.救世主 — 音楽室 (1999 Galgame Soundtrack & Tape Drag Engine)
   Plays 5 real multi-track original MP3 compositions with subtle
   midnight pitch drag and revisit tape dropout anomalies.
   ============================================================ */

(function () {
  "use strict";

  var audioEl = null;
  var currentTrack = null;
  var anomalyTimer = null;

  function getRoot() {
    return document.body.getAttribute("data-root") || "";
  }

  var TRACKS = {
    "1": {
      title: "01. 過曝の晴天 (01_tsui_no_sora.mp3)",
      file: "audio/01_tsui_no_sora.mp3"
    },
    "2": {
      title: "02. 無人教室の午後三時 (02_classroom_3pm.mp3)",
      file: "audio/02_classroom_3pm.mp3"
    },
    "3": {
      title: "03. 電線と60Hzの夜 (03_wired_60hz.mp3)",
      file: "audio/03_wired_60hz.mp3"
    },
    "4": {
      title: "04. 1999年7月16日・屋上 (04_rooftop_0716.mp3)",
      file: "audio/04_rooftop_0716.mp3"
    },
    "5": {
      title: "05. 最初の昨日 — True End Theme (05_first_yesterday.mp3)",
      file: "audio/05_first_yesterday.mp3"
    }
  };

  function updateUI(text) {
    var display = document.getElementById("midi-status");
    if (display) display.textContent = text;
    document.querySelectorAll("[data-track]").forEach(function (b) {
      if (b.getAttribute("data-track") === currentTrack) {
        b.classList.add("active");
      } else {
        b.classList.remove("active");
      }
    });
  }

  function stopAudio() {
    if (anomalyTimer) {
      clearInterval(anomalyTimer);
      anomalyTimer = null;
    }
    if (audioEl) {
      audioEl.pause();
      audioEl.currentTime = 0;
    }
    currentTrack = null;
    updateUI("停止中");
  }

  function startTrack(id) {
    var t = TRACKS[id];
    if (!t) return;
    if (currentTrack === id) {
      stopAudio();
      return;
    }
    stopAudio();

    if (!audioEl) {
      audioEl = new Audio();
      audioEl.loop = true;
      audioEl.preload = "auto";
    }

    audioEl.src = getRoot() + t.file;
    // Midnight or Overexposed Day slightly drags tape speed like an old deck
    var baseRate = document.body.classList.contains("is-midnight")
      ? 0.94
      : document.body.classList.contains("alt-world")
      ? 0.97
      : 1.0;
    audioEl.playbackRate = baseRate;
    audioEl.preservesPitch = false;
    audioEl.volume = 0.72;

    var playPromise = audioEl.play();
    if (playPromise && playPromise.catch) {
      playPromise.catch(function () {
        updateUI("再生ブロック中：もう一度ボタンを押してください。");
      });
    }

    currentTrack = id;
    updateUI("再生中：" + t.title + (baseRate < 1 ? " [回転低下]" : ""));

    // Subtle narrative tape anomaly: occasional gentle pitch dip or 0.45s dropout (no loud scare)
    anomalyTimer = setInterval(function () {
      if (!audioEl || audioEl.paused) return;
      if (window.KYUSEI && window.KYUSEI.isSafeMode()) return;
      var r = Math.random();
      if (r < 0.22) {
        // Brief analog tape wobble
        audioEl.playbackRate = baseRate * 0.88;
        setTimeout(function () {
          if (audioEl) audioEl.playbackRate = baseRate;
        }, 1100);
      } else if (r < 0.32) {
        // Brief uncanny note dropout (silence gap)
        audioEl.volume = 0.08;
        setTimeout(function () {
          if (audioEl) audioEl.volume = 0.72;
        }, 480);
      }
    }, 9000);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-track]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        startTrack(btn.getAttribute("data-track"));
      });
    });

    var stopBtn = document.getElementById("midi-stop");
    if (stopBtn) {
      stopBtn.addEventListener("click", stopAudio);
    }
  });
})();
