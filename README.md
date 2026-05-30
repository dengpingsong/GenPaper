# GenPaper

试卷 PDF 离线查看器生成工具，用于从在线 PDF 查看器中提取页面内容并生成可离线浏览的 HTML 文件，同时清理水印。

## 文件说明

| 文件 | 说明 |
|------|------|
| `paperDownload.js` | Node.js 脚本。从 `content.html` 或管道读取 PDF 页面 HTML，生成无水印的 `viewer.html` |
| `paperDevTool.js` | 浏览器 DevTools 脚本。在 PDF 查看页面 F12 Console 中粘贴运行，直接下载带图片的离线 HTML |

## 使用方法

### Node.js 模式

```bash
# 从 content.html 生成
node paperDownload.js

# 管道输入
cat content.html | node paperDownload.js

# 打印 DevTools 提取脚本
node paperDownload.js --devtools
```

### 浏览器 DevTools 模式

1. 打开试卷 PDF 页面
2. 按 F12 打开开发者工具 → Console
3. 运行 `node paperDownload.js --devtools` 打印脚本，复制并粘贴到 Console 中执行
4. 自动下载 `viewer-offline.html`
