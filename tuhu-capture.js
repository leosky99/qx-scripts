// 途虎养车抓取（适配 iOS 小程序实际域名 cl-gateway/mkt-gateway.tuhu.cn）
// 原脚本只认 api.tuhu.cn/User/*，iOS 小程序实际不调该域名，故自写抓取存同一 tuhu_token 键
try {
  const h = {};
  Object.keys($request.headers || {}).forEach(k => h[k.toLowerCase()] = $request.headers[k]);
  const auth = h['authorization'] || '';
  if (h['blackbox']) $prefs.setValueForKey(h['blackbox'], 'tuhu_blackbox');
  if (auth && auth.length > 20) {
    let arr = [];
    try { arr = JSON.parse($prefs.valueForKey('tuhu_token') || '[]'); } catch (e) {}
    if (!Array.isArray(arr)) arr = [arr];
    if (!arr.includes(auth)) {
      arr.push(auth);
      $prefs.setValueForKey(JSON.stringify(arr), 'tuhu_token');
      $prefs.setValueForKey('', 'tuhu_status');
      $prefs.setValueForKey(String(Date.now()), 'tuhu_ck');
      $notify('途虎养车', '✅ Cookie 获取成功', '每天 07:17 自动签到');
    }
  }
} catch (e) { console.log('tuhu capture error: ' + e); }
$done({});
