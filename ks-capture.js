// 快手极速版 Cookie 抓取（Leo 自用，2026-12-30）
// 打开快手极速版 App 刷视频，api.kuaishouzt.com / nebula.kuaishou.com 请求自动抓 Cookie
// 只抓带 kuaishou.api_st + egid 的完整 App Cookie，存 BoxJS 并弹通知
// 抓完把通知里的 Cookie 复制发给元宝填云上，然后关掉本重写
const cookie = ($request.headers['Cookie'] || $request.headers['cookie'] || '');
if (cookie.includes('kuaishou.api_st=') && cookie.includes('egid=')) {
  const old = $prefs.valueForKey('ks_nebula_cookie') || '';
  if (old !== cookie) {
    $prefs.setValueForKey(cookie, 'ks_nebula_cookie');
    $notify('快手极速版 Cookie 抓取成功', '长按复制下面整串发给元宝，抓完关掉抓取重写', cookie);
  }
}
$done({});
