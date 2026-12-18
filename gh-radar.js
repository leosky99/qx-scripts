// GitHub 版本更新雷达（圈X 版，适配自 Surge 模块功能）
// 用法：任务链接后加 #repos=owner/repo,owner2/repo2
// 只请求 api.github.com，首次静默建基线，新 Release 才通知。面板功能已丢弃。
const arg = ($environment && $environment.sourcePath || "").split("#")[1] || "";
const params = {};
arg.split("&").forEach(kv => { const [k, v] = kv.split("="); if (k) params[k] = decodeURIComponent(v || ""); });
const repos = (params.repos || "").split(",").map(s => s.trim()).filter(Boolean);
const KEY = "gh_radar_state";
let state = {};
try { state = JSON.parse($persistentStore.read(KEY) || "{}"); } catch (e) {}

if (!repos.length) {
  $notify("版本更新雷达", "未配置仓库", "在任务链接后加 #repos=owner/repo，多个用英文逗号隔开");
  $done();
} else {
  (async () => {
    for (const repo of repos) {
      try {
        const resp = await $task.fetch({ url: "https://api.github.com/repos/" + repo + "/releases/latest", headers: { "User-Agent": "QuantumultX", "Accept": "application/vnd.github+json" } });
        const data = JSON.parse(resp.body || "{}");
        const tag = data.tag_name;
        if (!tag) { console.log(repo + ": no release"); continue; }
        if (state[repo] && state[repo] !== tag) {
          $notify("GitHub 新版本", repo + " " + tag, data.name || "", { "open-url": data.html_url || ("https://github.com/" + repo + "/releases") });
        }
        state[repo] = tag;
        console.log(repo + ": " + tag);
      } catch (e) { console.log(repo + " error " + e); }
    }
    $persistentStore.write(JSON.stringify(state), KEY);
    $done();
  })();
}
