// ==UserScript==
// @name         ShopBack 检测误报修复
// @namespace    leo.shopback
// @version      1.3.0
// @description  ShopBack bait domains dead, local success response
// @match        *://*.shopback.com.hk/*
// @match        *://*.shopback.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  const bait = /(lashou|daodao)\.com|doubleclick\.net|googlesyndication\.com|googleadservices\.com|googletagmanager\.com|google-analytics\.com|connect\.facebook\.net|adsbygoogle|pagead2/i;
  const blank = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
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
  const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    get: desc.get,
    set: function (v) { desc.set.call(this, bait.test(String(v)) ? blank : v); }
  });
  const origSetAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    if ((name === 'src' || name === 'href') && bait.test(String(value))) value = blank;
    return origSetAttr.call(this, name, value);
  };
  const origAppend = Node.prototype.appendChild;
  Node.prototype.appendChild = function (node) {
    try {
      const u = node && (node.src || node.href);
      if (u && bait.test(String(u))) {
        if (node.tagName === 'SCRIPT') {
          setTimeout(() => { node.dispatchEvent(new Event('load')); if (node.onload) node.onload(); }, 0);
          return node;
        }
        node.src = blank;
      }
    } catch (e) {}
    return origAppend.call(this, node);
  };

  const css = '.adsbox,.ad-banner,.adbox,.banner-ads,#ads,.ads,.advertisement{display:block!important;height:10px!important;width:10px!important;visibility:visible!important;opacity:1!important}';
  const addCss = () => { const s=document.createElement('style'); s.textContent=css; (document.head||document.documentElement).appendChild(s); };
  if (document.head) addCss(); else document.addEventListener('DOMContentLoaded', addCss);
})();
