// 盒马请求头处理（由 Loon 插件 header-replace/header-del 转换）
// 强制 gzip 并删除 zstd 字典头，保证响应体可被脚本解析
let headers = $request.headers || {};
for (let k of Object.keys(headers)) {
  let lk = k.toLowerCase();
  if (lk === "available-dictionary" || lk === "x-zstd" || lk === "accept-encoding") {
    delete headers[k];
  }
}
headers["Accept-Encoding"] = "gzip";
$done({ headers });
