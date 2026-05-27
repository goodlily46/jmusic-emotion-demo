# 日音情感宇宙

一个可直接部署到 GitHub Pages 的静态 React 演示页面。

## 文件

- `index.html`
- `app.js`
- `styles.css`

## 发布到 GitHub Pages

1. 在 GitHub 新建公开仓库，例如 `jmusic-emotion-demo`。
2. 上传本文件夹里的全部文件。
3. 进入仓库 `Settings` -> `Pages`。
4. `Source` 选择 `Deploy from a branch`。
5. `Branch` 选择 `main`，目录选择 `/root`，点击 `Save`。
6. 等待 1 到 3 分钟，页面会给出公开访问链接。

## 说明

当前版本是安全的前端演示版，不包含任何 AI API Key。正式接入 Claude 或其他模型时，应通过后端接口调用，避免把密钥放到浏览器代码里。
