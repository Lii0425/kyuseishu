/* ============================================================
   www.救世主 — Real Client-Side Forensic Applets (1999 Style)
   1. Photo Darkroom (club/darkroom.html):
      - Real binary JPEG EXIF parser (sky_exif.jpg)
      - Real RGB Channel Splitter & R-G difference (rooftop_ch.png)
      - Real Pixel Red-Channel LSB Stego Extractor (classroom_lsb.png)
   2. Broadcast Spectrum Lab (club/spectrum.html):
      - Real STFT Spectrogram Canvas Renderer (signal_60hz.wav -> 60HZ-CH3)
      - Real PCM Audio Reverser + Morse Envelope (tape_b_rev.wav -> SORA)
      - Real Stereo L / R / L-R Isolator (duet_stereo.wav -> 07 / 16 / 432)
   ============================================================ */

(function () {
  "use strict";

  // ------------------------------------------------------------
  // PART 1: DARKROOM IMAGE FORENSICS (EXIF + RGB + LSB)
  // ------------------------------------------------------------
  function parseJpegExifAscii(buffer) {
    var view = new DataView(buffer);
    if (view.getUint16(0, false) !== 0xffd8) return [{ tag: "ERROR", val: "JPEG形式ではありません" }];

    var offset = 2;
    while (offset < view.byteLength) {
      var marker = view.getUint16(offset, false);
      offset += 2;
      if (marker === 0xffe1) {
        // APP1 Exif
        var size = view.getUint16(offset, false);
        var exifStart = offset + 2;
        var header = "";
        for (var i = 0; i < 4; i++) header += String.fromCharCode(view.getUint8(exifStart + i));
        if (header !== "Exif") {
          offset += size;
          continue;
        }
        var tiff = exifStart + 6;
        var little = view.getUint16(tiff, false) === 0x4949;
        var ifdOffset = view.getUint32(tiff + 4, little);
        var entries = view.getUint16(tiff + ifdOffset, little);
        var tagNames = {
          0x010e: "ImageDescription",
          0x010f: "Make",
          0x0110: "Model",
          0x0132: "DateTime",
          0x013b: "Artist",
          0x8298: "Copyright"
        };
        var results = [];
        for (var e = 0; e < entries; e++) {
          var pos = tiff + ifdOffset + 2 + e * 12;
          var tag = view.getUint16(pos, little);
          var type = view.getUint16(pos + 2, little);
          var count = view.getUint32(pos + 4, little);
          if (type === 2 && tagNames[tag]) {
            var valPos = count > 4 ? tiff + view.getUint32(pos + 8, little) : pos + 8;
            var str = "";
            for (var c = 0; c < count - 1 && valPos + c < view.byteLength; c++) {
              str += String.fromCharCode(view.getUint8(valPos + c));
            }
            results.push({ tag: tagNames[tag], val: str });
          }
        }
        return results;
      } else if ((marker & 0xff00) !== 0xff00) {
        break;
      } else {
        var segLen = view.getUint16(offset, false);
        offset += segLen;
      }
    }
    return [{ tag: "INFO", val: "EXIFヘッダが見つかりませんでした。" }];
  }

  function initDarkroom() {
    var exifBtn = document.getElementById("btn-parse-exif");
    var exifOut = document.getElementById("exif-output");
    if (exifBtn && exifOut) {
      exifBtn.addEventListener("click", function () {
        exifOut.textContent = "解析中 (../img/sky_exif.jpg) ...";
        fetch("../img/sky_exif.jpg")
          .then(function (r) { return r.arrayBuffer(); })
          .then(function (buf) {
            var tags = parseJpegExifAscii(buf);
            var lines = ["[EXIF APP1 DUMP: img/sky_exif.jpg]"];
            tags.forEach(function (t) {
              lines.push("  " + t.tag + " : " + t.val);
            });
            exifOut.textContent = lines.join("\n");
          })
          .catch(function (err) {
            exifOut.textContent = "読込エラー：" + err.message;
          });
      });
    }

    // RGB Channel Splitter
    var rgbCanvas = document.getElementById("rgb-canvas");
    if (rgbCanvas) {
      var ctx = rgbCanvas.getContext("2d", { willReadFrequently: true });
      var img = new Image();
      var origData = null;

      function renderChannel(mode) {
        if (!origData) return;
        var out = ctx.createImageData(origData.width, origData.height);
        var s = origData.data;
        var d = out.data;
        for (var i = 0; i < s.length; i += 4) {
          var r = s[i], g = s[i + 1], b = s[i + 2];
          if (mode === "normal") {
            d[i] = r; d[i + 1] = g; d[i + 2] = b;
          } else if (mode === "red") {
            d[i] = r; d[i + 1] = 0; d[i + 2] = 0;
          } else if (mode === "green") {
            d[i] = 0; d[i + 1] = g; d[i + 2] = 0;
          } else if (mode === "blue") {
            d[i] = 0; d[i + 1] = 0; d[i + 2] = b;
          } else if (mode === "diff") {
            // R - G boosted contrast isolates hidden Red channel message crisply!
            var diff = Math.max(0, Math.min(255, (r - g) * 6));
            d[i] = diff; d[i + 1] = Math.floor(diff * 0.2); d[i + 2] = Math.floor(diff * 0.2);
          }
          d[i + 3] = 255;
        }
        ctx.putImageData(out, 0, 0);
      }

      img.onload = function () {
        rgbCanvas.width = img.width;
        rgbCanvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        origData = ctx.getImageData(0, 0, img.width, img.height);
        renderChannel("normal");
      };
      img.src = "../img/rooftop_ch.png";

      document.querySelectorAll("[data-rgb-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          renderChannel(btn.getAttribute("data-rgb-mode"));
        });
      });
    }

    // LSB Bit-Plane Extractor
    var lsbBtn = document.getElementById("btn-extract-lsb");
    var lsbOut = document.getElementById("lsb-output");
    if (lsbBtn && lsbOut) {
      lsbBtn.addEventListener("click", function () {
        lsbOut.textContent = "LSB(最下位ビット)走査中 (../img/classroom_lsb.png) ...";
        var im = new Image();
        im.onload = function () {
          var c = document.createElement("canvas");
          c.width = im.width;
          c.height = im.height;
          var cx = c.getContext("2d", { willReadFrequently: true });
          cx.drawImage(im, 0, 0);
          var data = cx.getImageData(0, 0, im.width, im.height).data;
          var bytes = [];
          var cur = 0, bitCount = 0;
          for (var i = 0; i < data.length; i += 4) {
            cur = (cur << 1) | (data[i] & 1);
            bitCount += 1;
            if (bitCount === 8) {
              if (cur === 0) break;
              bytes.push(cur);
              cur = 0;
              bitCount = 0;
              if (bytes.length > 512) break;
            }
          }
          var text = new TextDecoder("utf-8").decode(new Uint8Array(bytes));
          lsbOut.textContent = "[RED-CHANNEL LSB EXTRACTED]\n" + text;
        };
        im.onerror = function () {
          lsbOut.textContent = "画像の読み込みに失敗しました。";
        };
        im.src = "../img/classroom_lsb.png";
      });
    }
  }

  // ------------------------------------------------------------
  // PART 2: BROADCAST SPECTRUM, REVERSE & STEREO L/R LAB
  // ------------------------------------------------------------
  function fftRadix2(re, im) {
    var n = re.length;
    for (var i = 1, j = 0; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        var tr = re[i]; re[i] = re[j]; re[j] = tr;
        var ti = im[i]; im[i] = im[j]; im[j] = ti;
      }
    }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = (-2 * Math.PI) / len;
      var wlenR = Math.cos(ang), wlenI = Math.sin(ang);
      for (var i2 = 0; i2 < n; i2 += len) {
        var wR = 1, wI = 0;
        for (var j2 = 0; j2 < len / 2; j2++) {
          var uR = re[i2 + j2], uI = im[i2 + j2];
          var vR = re[i2 + j2 + len / 2] * wR - im[i2 + j2 + len / 2] * wI;
          var vI = re[i2 + j2 + len / 2] * wI + im[i2 + j2 + len / 2] * wR;
          re[i2 + j2] = uR + vR;
          im[i2 + j2] = uI + vI;
          re[i2 + j2 + len / 2] = uR - vR;
          im[i2 + j2 + len / 2] = uI - vI;
          var nextR = wR * wlenR - wI * wlenI;
          wI = wR * wlenI + wI * wlenR;
          wR = nextR;
        }
      }
    }
  }

  function initSpectrumLab() {
    var specBtn = document.getElementById("btn-render-spec");
    var specCanvas = document.getElementById("spec-canvas");
    var specStatus = document.getElementById("spec-status");
    var activeSource = null;
    var audioCtx = null;

    function getAC() {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    }

    function stopLabAudio() {
      if (activeSource) {
        try { activeSource.stop(); } catch (e) {}
        activeSource = null;
      }
    }

    function fetchDecode(url) {
      var ac = getAC();
      return fetch(url)
        .then(function (r) { return r.arrayBuffer(); })
        .then(function (ab) { return ac.decodeAudioData(ab); });
    }

    // 1. Real STFT Spectrogram of signal_60hz.wav
    if (specBtn && specCanvas) {
      specBtn.addEventListener("click", function () {
        if (specStatus) specStatus.textContent = "FFT解析中 (signal_60hz.wav)...";
        fetchDecode("../audio/signal_60hz.wav")
          .then(function (buf) {
            var ch = buf.getChannelData(0);
            var sr = buf.sampleRate;
            var fftSize = 512;
            var cols = 360;
            var hop = Math.max(1, Math.floor((ch.length - fftSize) / cols));
            var minBin = Math.floor((900 / (sr / 2)) * (fftSize / 2));
            var maxBin = Math.min(fftSize / 2 - 1, Math.ceil((4600 / (sr / 2)) * (fftSize / 2)));
            var rows = maxBin - minBin;

            specCanvas.width = cols;
            specCanvas.height = rows * 2;
            var ctx = specCanvas.getContext("2d");
            var imgData = ctx.createImageData(cols, rows * 2);
            var win = new Float32Array(fftSize);
            for (var w = 0; w < fftSize; w++) {
              win[w] = 0.5 * (1 - Math.cos((2 * Math.PI * w) / (fftSize - 1)));
            }

            var re = new Float32Array(fftSize);
            var im = new Float32Array(fftSize);
            for (var x = 0; x < cols; x++) {
              var start = x * hop;
              for (var k = 0; k < fftSize; k++) {
                re[k] = (ch[start + k] || 0) * win[k];
                im[k] = 0;
              }
              fftRadix2(re, im);
              for (var r = 0; r < rows; r++) {
                var bin = maxBin - r;
                var mag = Math.sqrt(re[bin] * re[bin] + im[bin] * im[bin]);
                var db = Math.min(255, Math.max(0, Math.floor(Math.log1p(mag * 18) * 62)));
                for (var dup = 0; dup < 2; dup++) {
                  var py = r * 2 + dup;
                  var pIdx = (py * cols + x) * 4;
                  imgData.data[pIdx] = db;
                  imgData.data[pIdx + 1] = Math.floor(db * 0.25);
                  imgData.data[pIdx + 2] = Math.floor(db * 0.20);
                  imgData.data[pIdx + 3] = 255;
                }
              }
            }
            ctx.putImageData(imgData, 0, 0);
            if (specStatus) specStatus.textContent = "解析完了：900Hz〜4600Hz 帯域を表示中。";
          })
          .catch(function (err) {
            if (specStatus) specStatus.textContent = "解析エラー：" + err.message;
          });
      });

      var playSpecBtn = document.getElementById("btn-play-spec");
      if (playSpecBtn) {
        playSpecBtn.addEventListener("click", function () {
          stopLabAudio();
          fetchDecode("../audio/signal_60hz.wav").then(function (buf) {
            var ac = getAC();
            var src = ac.createBufferSource();
            src.buffer = buf;
            src.connect(ac.destination);
            src.start();
            activeSource = src;
          });
        });
      }
    }

    // 2. Real Reversed Audio Player + Morse Envelope Visualizer (tape_b_rev.wav)
    function playTapeB(reversed) {
      var st = document.getElementById("rev-status");
      var cv = document.getElementById("rev-canvas");
      stopLabAudio();
      if (st) st.textContent = reversed ? "逆再生バッファ生成中..." : "通常再生中...";
      fetchDecode("../audio/tape_b_rev.wav").then(function (buf) {
        var ac = getAC();
        var data = new Float32Array(buf.getChannelData(0));
        if (reversed) data.reverse();
        var newBuf = ac.createBuffer(1, data.length, buf.sampleRate);
        newBuf.copyToChannel(data, 0);
        var src = ac.createBufferSource();
        src.buffer = newBuf;
        src.connect(ac.destination);
        src.start();
        activeSource = src;

        // Draw high-contrast 784Hz band energy envelope so Morse dots/dashes are visible!
        if (cv) {
          cv.width = 360;
          cv.height = 70;
          var cx = cv.getContext("2d");
          cx.fillStyle = "#080808";
          cx.fillRect(0, 0, cv.width, cv.height);
          var step = Math.floor(data.length / cv.width);
          var sr = buf.sampleRate;
          cx.fillStyle = reversed ? "#cc2222" : "#777777";
          for (var x = 0; x < cv.width; x++) {
            var i0 = x * step;
            // Goertzel-like 784Hz correlation for crisp Morse pulses
            var cSum = 0, sSum = 0;
            var nWin = Math.min(step, 512);
            for (var k = 0; k < nWin; k++) {
              var s = data[i0 + k] || 0;
              var ang = (2 * Math.PI * 784 * k) / sr;
              cSum += s * Math.cos(ang);
              sSum += s * Math.sin(ang);
            }
            var e = Math.sqrt(cSum * cSum + sSum * sSum) / (nWin * 0.22);
            var h = Math.min(62, Math.floor(e * 56));
            cx.fillRect(x, 66 - h, 1, h);
          }
        }
        if (st) {
          st.textContent = reversed
            ? "逆再生中（赤波形＝784Hzモールス信号：点と線を下の表で照合してください）"
            : "通常再生中（逆回転テープ音声）";
        }
      });
    }

    var revFwd = document.getElementById("btn-rev-fwd");
    var revBack = document.getElementById("btn-rev-back");
    if (revFwd) revFwd.addEventListener("click", function () { playTapeB(false); });
    if (revBack) revBack.addEventListener("click", function () { playTapeB(true); });

    // 3. Real Stereo L / R / L-R Phase Isolator (duet_stereo.wav)
    function playStereo(mode) {
      var st = document.getElementById("stereo-status");
      var cv = document.getElementById("stereo-canvas");
      stopLabAudio();
      if (st) st.textContent = "ステレオ成分分離中 (" + mode + ")...";
      fetchDecode("../audio/duet_stereo.wav").then(function (buf) {
        var ac = getAC();
        var L = buf.getChannelData(0);
        var R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L;
        var out = new Float32Array(L.length);
        var targetFreq = 660;
        for (var i = 0; i < L.length; i++) {
          if (mode === "L") { out[i] = L[i]; targetFreq = 660; }
          else if (mode === "R") { out[i] = R[i]; targetFreq = 880; }
          else if (mode === "DIFF") { out[i] = (L[i] - R[i]) * 0.85; targetFreq = 432; }
          else { out[i] = (L[i] + R[i]) * 0.5; targetFreq = 660; }
        }
        var nb = ac.createBuffer(1, out.length, buf.sampleRate);
        nb.copyToChannel(out, 0);
        var src = ac.createBufferSource();
        src.buffer = nb;
        src.connect(ac.destination);
        src.start();
        activeSource = src;

        if (cv) {
          cv.width = 360;
          cv.height = 70;
          var cx = cv.getContext("2d");
          cx.fillStyle = "#080808";
          cx.fillRect(0, 0, cv.width, cv.height);
          var step = Math.floor(out.length / cv.width);
          var sr = buf.sampleRate;
          cx.fillStyle = mode === "DIFF" ? "#cc2222" : "#99bbff";
          for (var x = 0; x < cv.width; x++) {
            var i0 = x * step;
            var cSum = 0, sSum = 0;
            var nWin = Math.min(step, 512);
            for (var k = 0; k < nWin; k++) {
              var s = out[i0 + k] || 0;
              var ang = (2 * Math.PI * targetFreq * k) / sr;
              cSum += s * Math.cos(ang);
              sSum += s * Math.sin(ang);
            }
            var e = Math.sqrt(cSum * cSum + sSum * sSum) / (nWin * 0.16);
            var h = Math.min(62, Math.floor(e * 56));
            cx.fillRect(x, 66 - h, 1, h);
          }
        }

        var labels = {
          "L": "左チャンネル(L)抽出中 — 660Hz モールス波（前半）",
          "R": "右チャンネル(R)抽出中 — 880Hz モールス波（前半）",
          "DIFF": "差信号(L-R)抽出中 — 中央伴奏を消去、432Hz逆位相モールス波（後半）",
          "MIX": "通常ステレオ(L+R)再生中 — 逆位相の信号は打ち消されています"
        };
        if (st) st.textContent = labels[mode] || mode;
      });
    }

    document.querySelectorAll("[data-stereo-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        playStereo(b.getAttribute("data-stereo-mode"));
      });
    });

    var stopAll = document.getElementById("btn-lab-stop");
    if (stopAll) stopAll.addEventListener("click", stopLabAudio);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDarkroom();
    initSpectrumLab();
  });
})();
