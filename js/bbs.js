/* ============================================================
   www.救世主 — 掲示板 (kyuseishu_bbs.cgi v2 ARG Edition)
   Maintains 1999 CGI aesthetic + injects uncanny behavioral
   echoes reflecting the player's actual local browsing actions.
   ============================================================ */

(function () {
  "use strict";

  var KEY = "kyuseishu_99_bbs_posts";

  var DEFAULT_POSTS = [
    {
      num: 14,
      name: "通りすがり",
      admin: false,
      date: "2003/11/04(火) 02:41:19",
      msg: "リンク集から辿り着きました。まだサーバー残ってるんですね。\nカウンターの数字がさっきより減っている気がするのですが仕様でしょうか？\nそれと、さっき「削除された投稿」が一瞬だけ見えた気がします。"
    },
    {
      num: 13,
      name: "匿名希望",
      admin: false,
      date: "2001/07/20(金) 14:32:00",
      msg: "あの日の空、本当に白かったですよね。\n本当は7月20日じゃなくて、四日前の午後だったと聞いたのですが。\n管理人さんはまだここにいますか。"
    },
    {
      num: 12,
      name: "（削除済）",
      admin: false,
      deleted: true,
      date: "2000/02/29(火) 03:12:44",
      msg: "[ この記事は自動管理システムにより削除されました — 退避ログ参照 ]"
    },
    {
      num: 11,
      name: "K.S",
      admin: false,
      date: "1999/08/03(火) 23:54:08",
      msg: "相互リンクの件でメール送ったのですが戻ってきました。\n最終更新が7月20日で止まってるけど、日記の文章だけ昨日と違っていませんか？\n放送室のテープ、まだそのままになっています。"
    },
    {
      num: 10,
      name: "管理人（救世主）",
      admin: true,
      date: "1999/07/20(火) 14:29:51",
      msg: "すべては正常です。\n屋上の鍵は開いていました。空は晴天です。\nこれ以降の返信は自動で行われます。"
    },
    {
      num: 9,
      name: "観測者B",
      admin: false,
      date: "1999/07/18(日) 01:17:03",
      msg: "写真館の電柱の写真、うちの近所と同じ角度に見えます。\nでも電線の数が一本多いです。あと、No.01の空の写真の撮影日が「7月16日」になっていませんか？"
    },
    {
      num: 8,
      name: "管理人（救世主）",
      admin: true,
      date: "1999/07/15(木) 03:04:12",
      msg: "ご来訪ありがとうございます。\n音楽室の音は深夜に聴くと少し低く聞こえることがあります。\n仕様ではありません。旧ログ（No.01〜07）は過去ログ倉庫へ移しました。"
    }
  ];

  var GHOST_REPLIES = [
    "書き込みを受信しました。肉体は仮所有のため、確認には時間がかかります。",
    "観測を記録しました。明日も昨日と同じです。",
    "すべては正常です。すべては正常です。",
    "応答なし。（自動送信：1999/07/16 14:32）"
  ];

  function loadPosts() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return DEFAULT_POSTS.slice();
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_POSTS.slice();
    } catch (e) {
      return DEFAULT_POSTS.slice();
    }
  }

  function savePosts(posts) {
    try {
      localStorage.setItem(KEY, JSON.stringify(posts));
    } catch (e) {}
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function format1999Date(corrupt) {
    var d = new Date();
    var days = ["日", "月", "火", "水", "木", "金", "土"];
    if (corrupt) {
      return "1999/07/20(火) " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
    }
    return (
      d.getFullYear() + "/" + pad2(d.getMonth() + 1) + "/" + pad2(d.getDate()) +
      "(" + days[d.getDay()] + ") " +
      pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds())
    );
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Build uncanny behavioral echo posts from purely local ARG state
  function buildEchoPosts() {
    if (!window.KYUSEI) return [];
    var st = window.KYUSEI.getState();
    var echoes = [];
    var lines = [];

    if (st.photoStares && st.photoStares.length > 0) {
      lines.push("さっき写真館で「" + st.photoStares[st.photoStares.length - 1] + "」をじっと見ていましたね。");
    }
    if (st.worldFlips > 0) {
      lines.push("空を白く塗り替えましたね。屋上の光は眩しかったですか？");
    }
    if (st.visited["nowhere"] || st.visited["layer2"]) {
      lines.push("存在しないページの奥まで降りてきたことを確認しました。");
    }
    if (st.visited["archive_0716"] || st.visited["clinic_shiraishi"]) {
      lines.push("7月16日の記録に触れましたね。それでもまだ「管理人」を探しているのですか。");
    }

    if (lines.length > 0) {
      echoes.push({
        num: "??",
        name: "鏡像記録（" + st.sessionTag + "）",
        admin: true,
        date: format1999Date(true),
        msg: lines.join("\n") + "\n……すべては正常です。"
      });
    }
    return echoes;
  }

  function render() {
    var list = document.getElementById("bbs-list");
    if (!list) return;
    var posts = buildEchoPosts().concat(loadPosts());
    var html = "";
    posts.forEach(function (p) {
      var nameClass = p.admin ? "bbs-name admin" : "bbs-name";
      var msgClass = p.deleted ? "bbs-msg bbs-deleted" : "bbs-msg";
      html +=
        '<div class="bbs-post">' +
        '<div class="bbs-post-head">' +
        '<span class="bbs-num">[' + escapeHtml(String(p.num)) + ']</span> ' +
        '<span class="' + nameClass + '">' + escapeHtml(p.name) + '</span>' +
        '<span class="bbs-date">投稿日：' + escapeHtml(p.date) + '</span>' +
        '</div>' +
        '<div class="' + msgClass + '">' + escapeHtml(p.msg) + '</div>' +
        '</div>';
    });
    list.innerHTML = html;
  }

  document.addEventListener("DOMContentLoaded", function () {
    render();
    var form = document.getElementById("bbs-form");
    var status = document.getElementById("bbs-status");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameInput = document.getElementById("bbs-name-input");
      var msgInput = document.getElementById("bbs-msg-input");
      var name = (nameInput.value || "").trim() || "名無し";
      var msg = (msgInput.value || "").trim();
      if (!msg) {
        if (status) status.textContent = "本文が空です。送信できませんでした。";
        return;
      }

      var posts = loadPosts();
      var nextNum = posts.length ? Number(posts[0].num) + 1 : 15;
      posts.unshift({
        num: nextNum,
        name: name,
        admin: false,
        date: format1999Date(false),
        msg: msg
      });
      savePosts(posts);
      if (window.KYUSEI) window.KYUSEI.recordBbsPost();
      render();
      msgInput.value = "";
      if (status) status.textContent = "記録しました。（No." + nextNum + "）";

      // Check if user typed a secret keyword directly into BBS!
      var upper = msg.toUpperCase();
      var customReply = null;
      if (upper.indexOf("SHIORI") !== -1 || msg.indexOf("栞") !== -1) {
        customReply = ">>" + nextNum + "\nその名前は1999年7月16日以降、名簿から削除されました。\n確認先：club/roster99.html";
      } else if (upper.indexOf("0716") !== -1 || msg.indexOf("7月16日") !== -1) {
        customReply = ">>" + nextNum + "\n7月16日は記録上「欠損」となっています。\n退避先：archive/0716.html";
      }

      setTimeout(function () {
        var latest = loadPosts();
        var replyNum = Number(latest[0].num) + 1;
        var replyText =
          customReply ||
          (">>" + nextNum + "\n" + GHOST_REPLIES[Math.floor(Math.random() * GHOST_REPLIES.length)]);
        latest.unshift({
          num: replyNum,
          name: "自動応答（管理人不在）",
          admin: true,
          date: format1999Date(true),
          msg: replyText
        });
        savePosts(latest);
        render();
        if (status) status.textContent = "新着応答が1件あります。";
      }, 2400);
    });
  });
})();
