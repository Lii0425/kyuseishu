/* ============================================================
   www.救世主 — ARG State & Progress Engine (localStorage only)
   Strictly local browser storage. Zero network telemetry,
   zero privacy/device fingerprinting, zero camera access.
   Prevents softlocks: every unlocked route/ending persists safely.
   ============================================================ */

(function () {
  "use strict";

  var STATE_KEY = "kyuseishu_99_arg_state_v2";

  var SEAL_CODES = {
    A: ["WHITE_SKY_1999", "FENCE-0720", "0716-1432"],
    B: ["60HZ-SORA-432", "60HZ-CH3", "SORA-432"],
    C: ["TEMPORARY_BODY", "GHOST_VESSEL", "SHIORI-WARD3"],
    D: ["SHIORI99", "WIRED", "ADMIN_SHIORI99"],
    E: ["OBSERVER_ZERO", "NO_TOMORROW", "SORANOMUKOU"]
  };

  function randomTag() {
    var chars = "0123456789ABCDEF";
    var out = "OBS-";
    for (var i = 0; i < 4; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  function defaultState() {
    return {
      sessionTag: randomTag(),
      visited: {},
      photoStares: [],
      worldFlips: 0,
      bbsPosts: 0,
      seals: { A: false, B: false, C: false, D: false, E: false },
      flags: {},
      endings: [],
      safeMode: false,
      firstSeen: new Date().toISOString().slice(0, 10),
      lastPage: ""
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STATE_KEY);
      if (!raw) {
        var s = defaultState();
        saveState(s);
        return s;
      }
      var parsed = JSON.parse(raw);
      var base = defaultState();
      for (var k in base) {
        if (parsed[k] === undefined) parsed[k] = base[k];
      }
      if (!parsed.seals) parsed.seals = base.seals;
      if (!parsed.flags) parsed.flags = {};
      if (!parsed.visited) parsed.visited = {};
      if (!Array.isArray(parsed.photoStares)) parsed.photoStares = [];
      if (!Array.isArray(parsed.endings)) parsed.endings = [];
      return parsed;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(s) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(s));
    } catch (e) {}
  }

  function getRootPrefix() {
    return document.body.getAttribute("data-root") || "";
  }

  var state = loadState();

  var API = {
    getState: function () {
      state = loadState();
      return state;
    },

    getRoot: getRootPrefix,

    recordVisit: function (pageId) {
      state = loadState();
      state.visited[pageId] = (state.visited[pageId] || 0) + 1;
      state.lastPage = pageId;
      saveState(state);
      return state.visited[pageId];
    },

    recordPhotoStare: function (photoTitle) {
      state = loadState();
      if (state.photoStares.indexOf(photoTitle) === -1) {
        state.photoStares.push(photoTitle);
      }
      saveState(state);
    },

    recordWorldFlip: function () {
      state = loadState();
      state.worldFlips = (state.worldFlips || 0) + 1;
      saveState(state);
    },

    recordBbsPost: function () {
      state = loadState();
      state.bbsPosts = (state.bbsPosts || 0) + 1;
      saveState(state);
    },

    setFlag: function (name, val) {
      state = loadState();
      state.flags[name] = val === undefined ? true : val;
      saveState(state);
    },

    hasFlag: function (name) {
      state = loadState();
      return Boolean(state.flags[name]);
    },

    unlockSeal: function (routeLetter) {
      state = loadState();
      if (state.seals.hasOwnProperty(routeLetter)) {
        state.seals[routeLetter] = true;
        saveState(state);
      }
      return state.seals;
    },

    sealCount: function () {
      state = loadState();
      var c = 0;
      ["A", "B", "C", "D", "E"].forEach(function (k) {
        if (state.seals[k]) c += 1;
      });
      return c;
    },

    recordEnding: function (endId) {
      state = loadState();
      if (state.endings.indexOf(endId) === -1) {
        state.endings.push(endId);
        saveState(state);
      }
    },

    isSafeMode: function () {
      state = loadState();
      return Boolean(state.safeMode);
    },

    setSafeMode: function (enabled) {
      state = loadState();
      state.safeMode = Boolean(enabled);
      saveState(state);
      if (state.safeMode) {
        document.body.classList.add("safe-mode");
      } else {
        document.body.classList.remove("safe-mode");
      }
    },

    // Master keyword evaluator for sys/console.html (diegetic 1999 auth.cgi)
    verifyCode: function (rawInput) {
      var code = String(rawInput || "").trim().toUpperCase();
      if (!code) return { ok: false, msg: "入力が空です。" };

      // Route A codes
      if (code === "0716-1432" || code === "SOLAR" || code === "FENCE-0720") {
        this.setFlag("shiori_memo_unlocked", true);
        if (code === "FENCE-0720") this.setFlag("p07_solved", true);
        return {
          ok: true,
          route: "A",
          msg: "認証一致（A系統）：1999年7月16日 14:32 屋上記録のロックを解除しました。",
          link: "archive/shiori_memo.html",
          linkLabel: "佐伯栞のノート（archive/shiori_memo.html）を開く"
        };
      }
      if (code === "WHITE_SKY_1999" || code === "KEY_A:WHITE_SKY_1999") {
        this.unlockSeal("A");
        this.setFlag("shiori_memo_unlocked", true);
        return {
          ok: true,
          route: "A",
          seal: "A",
          msg: "【封印A 解除】写真LSB記録を確認。ルートA「屋上の晴天」の照合が完了しました。",
          link: "archive/shiori_memo.html",
          linkLabel: "佐伯栞のノート原本を確認する"
        };
      }

      // Route B codes
      if (code === "60HZ-CH3" || code === "SORA") {
        this.setFlag("b_partial", true);
        return {
          ok: true,
          route: "B",
          msg: "波形断片を照合しました（B系統）。ステレオ左右および差信号（L-R）の3桁と結合し、「60HZ-SORA-???」形式で入力してください。",
          link: "club/60hz.html",
          linkLabel: "60Hz周波数記録（club/60hz.html）を確認する"
        };
      }
      if (code === "60HZ-SORA-432" || code === "60HZ-CH3-SORA-432") {
        this.unlockSeal("B");
        return {
          ok: true,
          route: "B",
          seal: "B",
          msg: "【封印B 解除】第三放送室60Hz・逆再生・差信号の全照合完了。ルートBの鍵を登録しました。",
          link: "club/60hz.html",
          linkLabel: "第三放送室・最終解析ログを開く"
        };
      }

      // Route C codes
      if (code === "SHIORI-WARD3" || code === "MINASE") {
        this.setFlag("c_partial", true);
        return {
          ok: true,
          route: "C",
          msg: "保健室暗号を照合しました（C系統）。鍵「MINASE」で白石医師の秘匿所見を復号してください。",
          link: "clinic/shiraishi.html",
          linkLabel: "白石医師・臨床所見（clinic/shiraishi.html）へ"
        };
      }
      if (code === "GHOST_VESSEL") {
        this.setFlag("truth_c_unlocked", true);
        return {
          ok: true,
          route: "C",
          msg: "白石医師の秘匿所見を復号しました。削除された診察カード原本への接続を許可します。",
          link: "clinic/truth_c.html",
          linkLabel: "削除された診察カード原本（clinic/truth_c.html）を開く"
        };
      }
      if (code === "TEMPORARY_BODY" || code === "SEAL_C:TEMPORARY_BODY") {
        this.unlockSeal("C");
        this.setFlag("truth_c_unlocked", true);
        return {
          ok: true,
          route: "C",
          seal: "C",
          msg: "【封印C 解除】肉体仮所有契約書のXOR原本を確認。ルートC「臨床記録」の照合を完了しました。",
          link: "clinic/truth_c.html",
          linkLabel: "診察カード原本（clinic/truth_c.html）を確認する"
        };
      }

      // Route D codes
      if (code === "WIRED" || code === "K.S") {
        return {
          ok: true,
          route: "D",
          msg: "旧リンク網の識別子を確認。削除ログ退避所に残された管理人パスワードを特定してください。",
          link: "mail/deleted.html",
          linkLabel: "自動削除ログ退避所（mail/deleted.html）を開く"
        };
      }
      if (code === "SHIORI99" || code === "ADMIN_PASS=SHIORI99") {
        this.unlockSeal("D");
        this.setFlag("admin_pass_known", true);
        return {
          ok: true,
          route: "D",
          seal: "D",
          msg: "【封印D 解除】管理人認証パスワード「SHIORI99」一致。1999年7月20日以降の改竄履歴を開示します。",
          link: "mail/deleted.html",
          linkLabel: "自動削除ログ退避所（完全版）を見る"
        };
      }

      // Route E codes
      if (code === "NO_TOMORROW" || code === "SORANOMUKOU" || code === "そらのむこう") {
        this.setFlag("e_partial", true);
        return {
          ok: true,
          route: "E",
          msg: "白昼・過曝領域の暗号語を確認しました。鏡像プロトコルにて3つの矛盾を照合してください。",
          link: "sys/observer.html",
          linkLabel: "観測者照合ページ（sys/observer.html）を開く"
        };
      }
      if (code === "OBSERVER_ZERO") {
        this.unlockSeal("E");
        return {
          ok: true,
          route: "E",
          seal: "E",
          msg: "【封印E 解除】観測者照合完了。すべての矛盾が一点に収束しました。終端分岐への扉が開きます。",
          link: "end/gate.html",
          linkLabel: "終端分岐（end/gate.html）へ進む"
        };
      }

      return {
        ok: false,
        msg: "ERR_401：該当する観測コードは登録されていません。各記録の注釈・暗号・波形を再確認してください。"
      };
    },

    // Carefully staged, foreshadowed narrative rupture (strictly respects safeMode, never loud)
    triggerRupture: function (flagKey, captionText) {
      state = loadState();
      if (flagKey && state.flags["rupture_" + flagKey]) return;
      if (flagKey) {
        state.flags["rupture_" + flagKey] = true;
        saveState(state);
      }

      if (state.safeMode) {
        var note = document.createElement("div");
        note.className = "world-whisper show";
        note.textContent = captionText || "……画面の向こうに、誰かの影が記録されました。";
        document.body.appendChild(note);
        setTimeout(function () {
          if (note.parentNode) note.parentNode.removeChild(note);
        }, 3200);
        return;
      }

      var root = getRootPrefix();
      var ov = document.createElement("div");
      ov.className = "rupture-overlay";
      ov.innerHTML =
        '<div class="rupture-inner">' +
        '<img src="' + root + 'img/silhouette_rupture.jpg" alt="" />' +
        '<div class="rupture-caption">' +
        (captionText || "1999/07/16 14:32 — 誰かが、まだそこに立っている。") +
        "</div>" +
        "</div>";
      document.body.appendChild(ov);

      // Gentle low-frequency tape thump (strictly quiet, max gain 0.08 — never loud!)
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          var ac = new AC();
          var osc = ac.createOscillator();
          var g = ac.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(58, ac.currentTime);
          osc.frequency.exponentialRampToValueAtTime(36, ac.currentTime + 0.55);
          g.gain.setValueAtTime(0.06, ac.currentTime);
          g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.6);
          osc.connect(g);
          g.connect(ac.destination);
          osc.start();
          osc.stop(ac.currentTime + 0.62);
        }
      } catch (e) {}

      setTimeout(function () {
        if (ov.parentNode) ov.parentNode.removeChild(ov);
      }, 680);
    },

    resetProgress: function () {
      try {
        var keys = [];
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k.indexOf("kyuseishu_99_") === 0) keys.push(k);
        }
        keys.forEach(function (k) {
          localStorage.removeItem(k);
        });
      } catch (e) {}
      state = defaultState();
      saveState(state);
    }
  };

  window.KYUSEI = API;
})();
