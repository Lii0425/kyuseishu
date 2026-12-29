/* ============================================================
   www.救世主 — 掲示板 (kyuseishu_bbs.cgi localStorage edition)
   Authentic 1999 Japanese CGI BBS feel with eerie pre-existing
   archived logs and quiet ghost auto-responses.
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
      msg: "リンク集から辿り着きました。まだサーバー残ってるんですね。\nカウンターの数字がさっきより減っている気がするのですが仕様でしょうか？"
    },
    {
      num: 13,
      name: "匿名希望",
      admin: false,
      date: "2001/07/20(金) 14:32:00",
      msg: "あの日の空、本当に白かったですよね。\n管理人さんはまだここにいますか。"
    },
    {
      num: 12,
      name: "（削除済）",
      admin: false,
      deleted: true,
      date: "2000/02/29(火) 03:12:44",
      msg: "[ この記事は自動管理システムにより削除されました ]"
    },
    {
      num: 11,
      name: "K.S",
      admin: false,
      date: "1999/08/03(火) 23:54:08",
      msg: "相互リンクの件でメール送ったのですが戻ってきました。\n最終更新が7月20日で止まってるけど、日記の文章だけ昨日と違っていませんか？気のせいかな。"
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
      msg: "写真館の電柱の写真、うちの近所と同じ角度に見えます。\nでも電線の数が一本多いです。"
    },
    {
      num: 8,
      name: "管理人（救世主）",
      admin: true,
      date: "1999/07/15(木) 03:04:12",
      msg: "ご来訪ありがとうございます。\n音楽室の音は深夜に聴くと少し低く聞こえることがあります。\n仕様ではありません。"
    }
  ];

  var GHOST_REPLIES = [
    "書き込みを受信しました。肉体は仮所有のため、確認には時間がかかります。",
    "観測を記録しました。明日も昨日と同じです。",
    "すべては正常です。すべては正常です。",
    "応答なし。（自動送信：1999/07/20）"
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
      d.getFullYear() +
      "/" +
      pad2(d.getMonth() + 1) +
      "/" +
      pad2(d.getDate()) +
      "(" +
      days[d.getDay()] +
      ") " +
      pad2(d.getHours()) +
      ":" +
      pad2(d.getMinutes()) +
      ":" +
      pad2(d.getSeconds())
    );
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function render() {
    var list = document.getElementById("bbs-list");
    if (!list) return;
    var posts = loadPosts();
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
      var nextNum = posts.length ? posts[0].num + 1 : 15;
      posts.unshift({
        num: nextNum,
        name: name,
        admin: false,
        date: format1999Date(false),
        msg: msg
      });
      savePosts(posts);
      render();
      msgInput.value = "";
      if (status) status.textContent = "記録しました。（No." + nextNum + "）";

      // Quiet phantom auto-reply from abandoned system after 2.6 seconds
      setTimeout(function () {
        var latest = loadPosts();
        var replyNum = latest[0].num + 1;
        var replyText = GHOST_REPLIES[Math.floor(Math.random() * GHOST_REPLIES.length)];
        latest.unshift({
          num: replyNum,
          name: "自動応答（管理人不在）",
          admin: true,
          date: format1999Date(true),
          msg: ">>" + nextNum + "\n" + replyText
        });
        savePosts(latest);
        render();
        if (status) status.textContent = "新着応答が1件あります。";
      }, 2600);
    });
  });
})();
