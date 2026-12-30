// 快手极速版 Cookie 抓取（Leo 自用，2026-12-30）
// iOS 极速版把 egid / kuaishou.api_st 放在 URL 查询参数里，不在 Cookie 头
// 从 $request.url 解析，拼成云上 ks_nebula_daily.js 要的 Cookie 串格式
// 抓完把通知里的整串复制发给元宝填云上，然后关掉本重写
const url = $request.url || '';
const q = url.split('?')[1] || '';
const params = {};
q.split('&').forEach((pair) => {
  const i = pair.indexOf('=');
  if (i > 0) params[pair.slice(0, i)] = pair.slice(i + 1);
});
if (params['kuaishou.api_st'] && params['egid']) {
  const keys = ['egid', 'kuaishou.api_st', 'did', 'ud', 'kpn', 'kpf', 'appver', 'mod', 'language', 'did_tag', 'oDid', 'browseType', 'grant_browse_type', 'rdid', 'userRecoBit'];
  const parts = keys.filter((k) => params[k]).map((k) => k + '=' + decodeURIComponent(params[k]));
  const cookie = parts.join('; ');
  const old = $prefs.valueForKey('ks_nebula_cookie') || '';
  if (old !== cookie) {
    $prefs.setValueForKey(cookie, 'ks_nebula_cookie');
    $notify('快手极速版 Cookie 抓取成功', '长按复制下面整串发给元宝，抓完关掉抓取重写', cookie);
  }
}
$done({});
