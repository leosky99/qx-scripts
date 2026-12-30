/**
 * 活力伊利签到 (Quantumult X)
 * 抓取: 打开「活力伊利」小程序随便逛逛, 自动抓 access-token
 * 签到: cron 定时自动签到. token 数小时~数天有效, 失效重新打开小程序抓
 * 注: 签到写操作依赖微信云托管注入 openid, 公网直连可能已提交未落库, 以小程序内状态为准
 *
 * [rewrite_local]
 * ^https:\/\/msmarket\.msx\.digitalyili\.com\/gateway\/api\/ url script-request-header https://raw.githubusercontent.com/leosky99/qx-scripts/main/yili.js
 * [task_local]
 * 20 11 * * * https://raw.githubusercontent.com/leosky99/qx-scripts/main/yili.js, tag=活力伊利签到, enabled=true
 * [mitm]
 * hostname = msmarket.msx.digitalyili.com
 */
const KEY = "yili_access_token";
const BASE = "https://msmarket.msx.digitalyili.com/gateway/api";
function headers(token) {
  return {
    "access-token": token,
    "tenant-id": "1559474730809618433",
    "scene": "1256",
    "xweb_xhr": "1",
    "content-type": "application/json",
    "referer": "https://servicewechat.com/wx06af0ef532292cd3/928/page-frame.html",
    "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.81 NetType/WIFI Language/zh_CN"
  };
}
function decode(body) {
  try { return JSON.parse(body); } catch (e) {}
  try { return JSON.parse(decodeURIComponent(escape(atob(body)))); } catch (e) { return null; }
}
if (typeof $request !== "undefined") {
  const h = $request.headers || {};
  const token = h["access-token"] || h["Access-Token"] || h["ACCESS-TOKEN"];
  if (token && token !== $prefs.valueForKey(KEY)) {
    $prefs.setValueForKey(token, KEY);
    $notify("活力伊利", "抓取成功", "access-token 已保存");
  }
  $done({});
} else {
  const token = $prefs.valueForKey(KEY);
  if (!token) { $notify("活力伊利", "未抓取", "打开活力伊利小程序逛逛抓 token"); $done(); }
  else {
    $task.fetch({ url: BASE + "/member//daily/sign?isUseNewLogic=1", method: "POST", headers: headers(token), body: "{}" }).then(resp => {
      const j = decode(resp.body);
      if (j && j.status === true) $notify("活力伊利", "签到已提交", "请以小程序内签到状态为准");
      else $notify("活力伊利", "签到失败", "token 可能失效, 打开小程序重新抓");
      $done();
    }, err => { $notify("活力伊利", "请求失败", String(err)); $done(); });
  }
}
