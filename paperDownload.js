const fs = require("fs");

const outputFile = "viewer.html";

// ===== 生成 viewer.html =====
function generate(input) {
  // 删除水印 div
  let content = input.replace(/<div[^>]*>XJTLU Academic Use[^<]*<\/div>/gi, "");
  content = content.replace(/<div[^>]*>Use Responsibly[^<]*<\/div>/gi, "");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PDF Viewer</title>
<style>
  body {
    margin: 0;
    background: #525659;
    font-family: Arial, sans-serif;
  }
  #viewerContainer {
    width: 100%;
    display: flex;
    justify-content: center;
    padding: 30px 0;
    box-sizing: border-box;
  }
  .pdfViewer {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
  }
  .page {
    position: relative;
    background: white;
    box-shadow: 0 2px 8px rgba(0,0,0,.15), 0 8px 30px rgba(0,0,0,.1);
  }
  .page:hover {
    box-shadow: 0 4px 16px rgba(0,0,0,.2), 0 12px 40px rgba(0,0,0,.15);
  }
  .canvasWrapper canvas, .canvasWrapper img { display: block; width: 100%; height: auto; }
  .textLayer {
    position: absolute;
    left: 0; top: 0; right: 0; bottom: 0;
    overflow: hidden;
  }
  .textLayer > div {
    position: absolute;
    white-space: pre;
    transform-origin: 0 0;
    color: #000;
    cursor: text;
  }
  .textLayer > div::selection {
    background: rgba(0, 120, 255, 0.3);
  }
  .textLayer > div[style*="rotate"] {
    color: rgba(0, 0, 0, 0.08);
  }
  .endOfContent { display: none; }
</style>
</head>
<body>
<div id="viewerContainer" tabindex="0">
  <div id="viewer" class="pdfViewer">
    ${content}
  </div>
</div>
<script>
// 在离线生成的 HTML 中执行清理和样式修补
document.querySelectorAll(".page").forEach(function(page) {
  var textLayer = page.querySelector(".textLayer");
  var canvasWrapper = page.querySelector(".canvasWrapper");
  var canvas = page.querySelector("canvas, img");
  
  if (textLayer) {
    // 1. 去除水印
    textLayer.querySelectorAll("div").forEach(function(d) {
      var text = d.textContent.trim();
      if (text.startsWith("XJTLU Academic Use") || text.startsWith("Use Responsibly")) {
        d.remove();
      }
    });

    // 2. 混合排层：如果这个页面实际有真画布（不仅仅是空 wrapper），则文字设为透明以露出底图
    if (canvasWrapper && canvas) {
      textLayer.style.color = "transparent";
    }
  }

  // 3. 空画布容器清理
  if (canvasWrapper && !canvas) {
    canvasWrapper.style.display = "none";
  }
});
</script>
</body>
</html>
`;

  fs.writeFileSync(outputFile, html);
  console.log("Generated: " + outputFile);
}

// ===== 主入口 =====
const args = process.argv.slice(2);

if (args.includes("--devtools") || args.includes("-d")) {
  // 打印完整 DevTools 提取脚本（支持图片保留与水印清理）
  console.log(`// 请在原版试卷 PDF 页面（非提取后）按下 F12 打开 Console，粘贴并回车运行：
(function() {
  const container = document.getElementById("viewer") || document.querySelector(".pdfViewer");
  if (!container) return alert("未找到 PDF 容器，请确保在正确的页面执行");

  const clone = container.cloneNode(true);
  const origs = container.querySelectorAll("canvas");
  const clones = clone.querySelectorAll("canvas");

  // 1. 将原 Canvas 像素转 Base64，否则 HTML 下载后图片为空白！
  origs.forEach((c, i) => {
    try {
      const img = document.createElement("img");
      img.src = c.toDataURL("image/jpeg", 0.85);
      img.style.cssText = c.style.cssText;
      clones[i].parentNode.replaceChild(img, clones[i]);
    } catch(e) { console.error("Canvas 图片提取失败", e); }
  });

  // 2. 清理水印和优化混合排版层级
  clone.querySelectorAll(".page").forEach(page => {
    const textLayer = page.querySelector(".textLayer");
    const canvasWrapper = page.querySelector(".canvasWrapper");

    if (textLayer) {
      textLayer.querySelectorAll("div").forEach(d => {
        const text = d.textContent.trim();
        // 清除干扰水印
        if (text.startsWith("XJTLU Academic Use") || text.startsWith("Use Responsibly")) {
          d.remove();
        }
      });
      // 将底层有图时的文字层设为透明，方便选中又不会遮挡底层图案
      textLayer.style.color = "transparent";
    }
    if (canvasWrapper && !origs.length) {
      // 纯文本页面且没有任何真实 canvas 画布，直接隐藏空壳
      canvasWrapper.style.display = "none";
      if(textLayer) textLayer.style.color = "#000"; // 恢复为黑色以可见
    }
  });

  // 3. 构建最终 HTML 与下载
  const html = \`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PDF Viewer (Offline)</title>
<style>
  body { margin: 0; background: #525659; font-family: Arial, sans-serif; }
  #viewerContainer { width: 100%; display: flex; justify-content: center; padding: 30px 0; }
  .pdfViewer { display: flex; flex-direction: column; align-items: center; gap: 24px; }
  .page { position: relative; background: white; box-shadow: 0 2px 8px rgba(0,0,0,.15); }
  .canvasWrapper canvas, .canvasWrapper img { display: block; width: 100%; height: 100%; }
  .textLayer { position: absolute; left: 0; top: 0; right: 0; bottom: 0; overflow: hidden; }
  .textLayer > div { position: absolute; white-space: pre; transform-origin: 0 0; cursor: text; }
  .textLayer > div::selection { background: rgba(0, 120, 255, 0.3); }
  .endOfContent { display: none; }
</style>
</head>
<body>
<div id="viewerContainer"><div class="pdfViewer">\${clone.innerHTML}</div></div>
</body>
</html>\`;

  const blob = new Blob([html], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "viewer-offline.html";
  a.click();
  console.log("✅ 带图片的离线版生成并下载完毕");
})();
`);
} else if (!process.stdin.isTTY) {
  // 管道模式
  let input = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", chunk => { input += chunk; });
  process.stdin.on("end", () => generate(input));
} else if (fs.existsSync("content.html")) {
  // 文件模式
  generate(fs.readFileSync("content.html", "utf8"));
} else {
  console.log("用法：");
  console.log("  node paperDownload.js             从 content.html 读取");
  console.log("  cat content.html | node paperDownload.js  管道输入");
  console.log("  node paperDownload.js --devtools  打印 DevTools 清理脚本");
}
