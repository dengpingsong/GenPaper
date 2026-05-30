// === 在浏览器 DevTools Console 中粘贴并回车，从当前页面生成可阅读的 viewer.html ===

(function() {
  const container = document.getElementById("viewerContainer");
  if (!container) {
    console.error("未找到 #viewerContainer 元素");
    return;
  }

  // 获取页面内容
  let content = container.innerHTML;

  // 删除水印 div
  content = content.replace(/<div[^>]*>XJTLU Academic Use[^<]*<\/div>/gi, "");
  content = content.replace(/<div[^>]*>Use Responsibly[^<]*<\/div>/gi, "");

  // 组装完整 HTML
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
  .canvasWrapper canvas { display: block; width: 100%; height: auto; }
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
    cursor: default;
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
document.querySelectorAll(".page").forEach(function(page) {
  var textLayer = page.querySelector(".textLayer");
  var canvasWrapper = page.querySelector(".canvasWrapper");
  if (!textLayer || !canvasWrapper) return;
  var hasText = false;
  textLayer.querySelectorAll("div").forEach(function(d) {
    if (!d.classList.contains("endOfContent") && d.textContent.trim()) {
      hasText = true;
    }
  });
  if (hasText) {
    canvasWrapper.style.display = "none";
  } else {
    textLayer.style.display = "none";
  }
});
<\/script>
</body>
</html>`;

  // 下载文件
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "viewer.html";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  console.log("✅ viewer.html 已下载，水印已清除");
})();
