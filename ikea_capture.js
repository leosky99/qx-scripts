// IKEA QX capture: intercept login/refresh responses on bff.app.ikea.cn,
// extract refreshToken/idToken, POST to cloud receiver. Args via #hook=..&hookToken=..
(function () {
  function args() {
    var out = {};
    try {
      var sp = ($environment && $environment.sourcePath) || '';
      var h = sp.indexOf('#');
      if (h >= 0) sp.slice(h + 1).split('&').forEach(function (p) {
        var i = p.indexOf('='); if (i > 0) out[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1));
      });
    } catch (e) {}
    return out;
  }
  function find(obj, key) {
    if (!obj || typeof obj !== 'object') return '';
    if (typeof obj[key] === 'string' && obj[key].indexOf('eyJ') === 0) return obj[key];
    for (var k in obj) { var v = find(obj[k], key); if (v) return v; }
    return '';
  }
  try {
    var a = args();
    var body = {};
    try { body = JSON.parse($response.body || '{}'); } catch (e) {}
    var rt = find(body, 'refreshToken');
    var it = find(body, 'idToken');
    if ((rt || it) && a.hook) {
      $task.fetch({
        url: a.hook, method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-IK-Token': a.hookToken || '' },
        body: JSON.stringify({ refreshToken: rt, idToken: it })
      }).then(function (r) {
        $notify('宜家取CK', r.statusCode === 200 ? '已同步到云上' : '同步失败 HTTP ' + r.statusCode,
                rt ? 'refreshToken 已抓到，可长期自动续期' : '只抓到 idToken（7天）');
        $done({});
      }, function () { $notify('宜家取CK', '同步失败', '网络错误，稍后再打开 App 试'); $done({}); });
      return;
    }
  } catch (e) {}
  $done({});
})();
