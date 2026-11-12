(function () {
  if (window.__awAvatar) return;
  window.__awAvatar = true;

  var script = document.querySelector("script[data-aw-avatar]");
  if (!script || !document.body) return;

  var site = script.getAttribute("data-site") || "web";
  var api = script.getAttribute("data-api") || "/api/avatar/chat";
  var posKey = "aw-avatar-pos";
  var openKey = "aw-avatar-open";

  var scriptSrc = script.getAttribute("src") || "/avatar.js";
  var assetBase = scriptSrc.replace(/avatar\.js(?:\?.*)?$/, "");
  var host = document.createElement("div");
  host.className = "aw-host";
  host.innerHTML =
    '<section class="aw-panel" hidden>' +
    '<div class="aw-bar"><strong>qiubin的数字助理</strong><button type="button" class="aw-close" aria-label="收起">×</button></div>' +
    '<ul class="aw-log"></ul>' +
    '<form class="aw-form"><input name="utterance" autocomplete="off" placeholder="说一句" aria-label="说一句" /><button type="submit" class="aw-send">发送</button></form>' +
    "</section>" +
    '<button type="button" class="aw-figure" aria-label="打开对话" aria-expanded="false">' +
    '<img src="' + assetBase + 'avatar/digital-human-front.png" alt="" />' +
    "</button>";
  document.body.appendChild(host);

  var panel = host.querySelector(".aw-panel");
  var figure = host.querySelector(".aw-figure");
  var closer = host.querySelector(".aw-close");
  var form = host.querySelector(".aw-form");
  var input = host.querySelector("input");
  var send = host.querySelector(".aw-send");
  var log = host.querySelector(".aw-log");

  function readPos() {
    try {
      var saved = JSON.parse(localStorage.getItem(posKey) || "");
      if (saved && Number.isFinite(saved.right) && Number.isFinite(saved.bottom)) return saved;
    } catch (err) {
      /* 坏掉的位置记录直接回到默认角落 */
    }
    return { right: 24, bottom: 24 };
  }

  function clamp(pos) {
    var size = 90;
    var height = 186;
    var maxRight = Math.max(8, window.innerWidth - size - 8);
    var maxBottom = Math.max(8, window.innerHeight - height - 8);
    return {
      right: Math.min(Math.max(8, pos.right), maxRight),
      bottom: Math.min(Math.max(8, pos.bottom), maxBottom),
    };
  }

  function applyPos(pos) {
    var next = clamp(pos);
    host.style.right = next.right + "px";
    host.style.bottom = next.bottom + "px";
    host.style.left = "auto";
    host.style.top = "auto";
    return next;
  }

  function alignPanel() {
    var rect = figure.getBoundingClientRect();
    host.classList.toggle("align-start", rect.right - 320 < 8);
  }

  function setOpen(open) {
    panel.hidden = !open;
    host.classList.toggle("is-open", open);
    figure.setAttribute("aria-expanded", open ? "true" : "false");
    figure.setAttribute("aria-label", open ? "收起对话" : "打开对话");
    localStorage.setItem(openKey, open ? "1" : "0");
    alignPanel();
    if (open) input.focus();
  }

  applyPos(readPos());
  setOpen(localStorage.getItem(openKey) === "1");

  var dragging = false;
  var moved = false;
  var startX = 0;
  var startY = 0;
  var origin = readPos();

  figure.addEventListener("pointerdown", function (event) {
    if (event.button !== 0) return;
    dragging = true;
    moved = false;
    startX = event.clientX;
    startY = event.clientY;
    origin = readPos();
    host.classList.add("is-drag");
    figure.setPointerCapture(event.pointerId);
  });

  figure.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    var dx = event.clientX - startX;
    var dy = event.clientY - startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    var next = applyPos({ right: origin.right - dx, bottom: origin.bottom - dy });
    localStorage.setItem(posKey, JSON.stringify(next));
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    host.classList.remove("is-drag");
    alignPanel();
    if (!moved) setOpen(panel.hidden);
  }

  figure.addEventListener("pointerup", endDrag);
  figure.addEventListener("pointercancel", endDrag);

  closer.addEventListener("click", function () {
    setOpen(false);
  });

  function append(kind, text) {
    var item = document.createElement("li");
    item.className = kind === "you" ? "is-you" : "is-bot";
    item.textContent = text;
    log.appendChild(item);
    log.scrollTop = log.scrollHeight;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var utterance = input.value.trim();
    if (!utterance || send.disabled) return;
    input.value = "";
    append("you", utterance);
    send.disabled = true;
    fetch(api, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        utterance: utterance,
        site: site,
        path: location.pathname,
        title: document.title,
      }),
    })
      .then(function (res) {
        return res.json().catch(function () {
          return {};
        });
      })
      .then(function (data) {
        append("bot", typeof data.reply === "string" && data.reply ? data.reply : "没有收到回复");
      })
      .catch(function () {
        append("bot", "没有收到回复");
      })
      .finally(function () {
        send.disabled = false;
      });
  });

  window.addEventListener("resize", function () {
    applyPos(readPos());
    alignPanel();
  });
})();
