// ==UserScript==
// @name         ShopBack 检测误报修复
// @namespace    leo.shopback
// @version      1.0.0
// @description  ShopBack 试探域名 lashou/daodao 已死导致误报广告阻挡，本地应答成功
// @match        *://*.shopback.com.hk/*
// @match        *://*.shopback.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  const bait = /(^|\.)(lashou|daodao)\.com/i;
  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (bait.test(url)) return Promise.resolve(new Response('', { status: 200 }));
    return origFetch.apply(this, arguments);
  };
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__bait = bait.test(String(url));
    return origOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    if (this.__bait) {
      const xhr = this;
      setTimeout(() => {
        Object.defineProperty(xhr, 'readyState', { value: 4 });
        Object.defineProperty(xhr, 'status', { value: 200 });
        Object.defineProperty(xhr, 'responseText', { value: '' });
        xhr.dispatchEvent(new Event('readystatechange'));
        xhr.dispatchEvent(new Event('load'));
        if (xhr.onload) xhr.onload();
      }, 0);
      return;
    }
    return origSend.apply(this, arguments);
  };
})();
