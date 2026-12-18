// TestFlight 名额监控（圈X 版，适配自 Surge 模块功能）
// 用法：任务链接后加 #links=链接1,链接2  例如 #links=https://testflight.apple.com/join/AbCd1234
// 只请求 testflight.apple.com，状态存本机，名额开放才通知。
const arg = ($environment && $environment.sourcePath || "").split("#")[1] || "";
const params = {};
arg.split("&").forEach(kv => { const [k, v] = kv.split("="); if (k) params[k] = decodeURIComponent(v || ""); });
const links = (params.links || "").split(",").map(s => s.trim()).filter(Boolean);
const KEY = "tf_monitor_state";
let state = {};
try { state = JSON.parse($persistentStore.read(KEY) || "{}"); } catch (e) {}

if (!links.length) {
  $notify("TF名额监控", "未配置链接", "在任务链接后加 #links=你的TF链接，多个用英文逗号隔开");
  $done();
} else {
  (async () => {
    for (const link of links) {
      const code = (link.match(/join\/([A-Za-z0-9]+)/) || [])[1] || link;
      try {
        const resp = await $task.fetch({ url: "https://testflight.apple.com/join/" + code, headers: { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15" } });
        const body = resp.body || "";
        let status = "unknown";
        if (/This beta is full|beta is full|已满/i.test(body)) status = "full";
        else if (/Start Testing|开始测试|Join the/i.test(body)) status = "open";
        else if (/not accepting|no longer accepting|已停止|isn.t accepting/i.test(body)) status = "closed";
        const prev = state[code];
        if (status === "open" && prev !== "open") {
          $notify("TestFlight 名额开放", code, "快去加入：https://testflight.apple.com/join/" + code, { "open-url": "https://testflight.apple.com/join/" + code });
        }
        state[code] = status;
        console.log(code + ": " + status);
      } catch (e) { console.log(code + " error " + e); }
    }
    $persistentStore.write(JSON.stringify(state), KEY);
    $done();
  })();
}
