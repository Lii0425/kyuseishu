/* ============================================================
   www.救世主 — 音楽室 (1999 Minimalist Web Audio MIDI/Drone)
   Strictly user-triggered, quiet, melancholic, zero jump scares.
   ============================================================ */

(function () {
  "use strict";

  var ctx = null;
  var activeTimer = null;
  var masterGain = null;
  var currentTrack = null;

  var TRACKS = {
    "1": {
      title: "01. 屋上の送電線 (60Hz_hum.mid)",
      notes: [220.0, 261.63, 246.94, 196.0, 174.61, 220.0, 164.81, 0],
      tempo: 1450,
      wave: "sine"
    },
    "2": {
      title: "02. 無人教室の午後三時 (musicbox_99.mid)",
      notes: [523.25, 493.88, 392.0, 329.63, 440.0, 392.0, 329.63, 293.66],
      tempo: 980,
      wave: "triangle"
    },
    "3": {
      title: "03. 1999年7月20日 晴天 (null_hymn.mid)",
      notes: [196.0, 220.0, 246.94, 293.66, 261.63, 220.0, 196.0, 146.83],
      tempo: 1700,
      wave: "sine"
    }
  };

  function stopAudio() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
    if (ctx && masterGain) {
      try {
        masterGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
      } catch (e) {}
    }
    currentTrack = null;
    updateUI("停止中");
  }

  function updateUI(statusText) {
    var display = document.getElementById("midi-status");
    if (display) display.textContent = statusText;
    var btns = document.querySelectorAll("[data-track]");
    btns.forEach(function (b) {
      if (b.getAttribute("data-track") === currentTrack) {
        b.classList.add("active");
      } else {
        b.classList.remove("active");
      }
    });
  }

  function playNote(freq, waveType, durSec) {
    if (!ctx || !masterGain || !freq) return;
    var osc = ctx.createOscillator();
    var noteGain = ctx.createGain();
    osc.type = waveType || "sine";
    // Very slight analog cassette detune
    var detune = (Math.random() - 0.5) * 9;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.detune.setValueAtTime(detune, ctx.currentTime);

    noteGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    noteGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durSec);

    osc.connect(noteGain);
    noteGain.connect(masterGain);
    osc.start();
    osc.stop(ctx.currentTime + durSec + 0.05);
  }

  function startTrack(id) {
    var t = TRACKS[id];
    if (!t) return;
    if (currentTrack === id) {
      stopAudio();
      return;
    }

    stopAudio();

    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      updateUI("このブラウザは音源再生に対応していません。");
      return;
    }

    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.55, ctx.currentTime);
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    masterGain.gain.setValueAtTime(0.55, ctx.currentTime);

    currentTrack = id;
    updateUI("再生中：" + t.title);

    var step = 0;
    function tick() {
      var note = t.notes[step % t.notes.length];
      // Late at night or in alt-world, pitch drops slightly like a dying tape
      var mult = document.body.classList.contains("is-midnight") ? 0.96 : 1.0;
      playNote(note * mult, t.wave, (t.tempo / 1000) * 1.15);
      step += 1;
    }

    tick();
    activeTimer = setInterval(tick, t.tempo);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var btns = document.querySelectorAll("[data-track]");
    btns.forEach(function (btn) {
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
