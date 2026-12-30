// 龙湖天街签到（圈X版，自写；接口参考 ohhh_QL-Script longhu_signin.js 审计）
// 抓取：打开「龙湖天街」小程序逛逛，自动存 token/dx/UA
// 任务：每天签到小程序+App 两个入口；遇滑块风控通知手动签一次
const KEY = "longhu_capture";
const BASE = "https://gw2c-hw-open.longfor.com";
const ACTS = [
  ["小程序", "11111111111686241863606037740000"],
  ["App入口", "11111111111736501868255956070000"],
];

if (typeof $request !== "undefined") {
  const h = {};
  for (const k in $request.headers) h[k.toLowerCase()] = $request.headers[k];
  const token = h["x-lf-usertoken"] || h["token"] || h["lmtoken"];
  if (token) {
    const old = JSON.parse($prefs.valueForKey(KEY) || "{}");
    const data = {
      token: token,
      dx: h["x-lf-dxrisk-token"] || old.dx || "",
      ua: h["user-agent"] || old.ua || "",
    };
    if (JSON.stringify(data) !== JSON.stringify(old)) {
      $prefs.setValueForKey(JSON.stringify(data), KEY);
      $notify("龙湖天街", "抓取成功", "每天自动签到");
    }
  }
  $done({});
} else {
  (async () => {
    const cap = JSON.parse($prefs.valueForKey(KEY) || "{}");
    if (!cap.token) { $notify("龙湖天街", "未抓取", "打开小程序逛逛抓一次"); $done(); return; }
    const headers = {
      "Content-Type": "application/json;charset=UTF-8",
      "User-Agent": cap.ua || "Mozilla/5.0 MicroMessenger MiniProgramEnv/iOS",
      Origin: "https://longzhu.longfor.com",
      Referer: "https://longzhu.longfor.com/",
      "X-LF-DXRisk-Source": "5",
      "X-LF-Bu-Code": "C20400",
      "X-GAIA-API-KEY": "c06753f1-3e68-437d-b592-b94656ea5517",
      "X-LF-UserToken": cap.token,
      "X-LF-Channel": "C2",
      "X-LF-DXRisk-Captcha-Token": "undefined",
      token: cap.token,
    };
    if (cap.dx) headers["X-LF-DXRisk-Token"] = cap.dx;
    const post = (path, body) => $task.fetch({ url: BASE + path, method: "POST", headers, body: JSON.stringify(body) })
      .then(r => { try { return JSON.parse(r.body); } catch (e) { try { return JSON.parse(atob(r.body)); } catch (e2) { return { code: "BAD", message: r.body.slice(0, 80) }; } } });
    let msgs = [];
    for (const [label, act] of ACTS) {
      const info = await post("/lmarketing-task-api-mvc-prod/openapi/task/v1/signature/page-info", { activity_no: act });
      let signed = false;
      const d = info.data || {};
      const today = d.current_date_time ? new Date(Number(d.current_date_time)) : new Date();
      for (const it of d.seven_days_signs || []) {
        if (it.sign_year == today.getFullYear() && it.sign_month == today.getMonth() + 1 && it.sign_day == today.getDate() && it.sign_status == 20) signed = true;
      }
      if (signed) { msgs.push(label + "已签"); continue; }
      const j = await post("/lmarketing-task-api-mvc-prod/openapi/task/v1/signature/clock", { activity_no: act });
      if (String(j.code) === "0000") msgs.push(label + "签到成功");
      else if (["8040012", "8040016", "801810", "801811", "801812"].includes(String(j.code))) msgs.push(label + "遇滑块风控，打开小程序手动签一次");
      else msgs.push(label + "失败 " + j.code + " " + (j.message || ""));
    }
    $notify("龙湖天街签到", "", msgs.join("；"));
    $done();
  })().catch(e => { $notify("龙湖天街签到", "异常", String(e)); $done(); });
}
