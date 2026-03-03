# 狼人杀平台 - 微信小程序迁移指南

现有的 Web 项目基于 React + Vite 开发，直接运行在浏览器环境中（使用 DOM API）。微信小程序使用一套非标准的运行环境（WXML/WXSS，无 DOM），因此无法直接“提交”现有的 Web 代码。

我们需要使用 **Taro** 框架将现有的 React 代码“桥接”到微信小程序环境。

## 1. 核心差异

| 特性 | Web (当前) | 微信小程序 | 解决方案 |
| :--- | :--- | :--- | :--- |
| **视图层** | HTML (div, span) | WXML (view, text) | 使用 Taro 的 `<View>`, `<Text>` 组件替代 |
| **样式** | CSS/Tailwind | WXSS (部分 CSS 支持) | 配置 `weapp-tailwindcss` 或使用原生 CSS |
| **路由** | react-router-dom | 小程序原生路由 | 使用 Taro 的路由 API (`Taro.navigateTo`) |
| **网络** | HTTP/WebSocket | HTTPS/WSS (必须加密) | 服务器配置 SSL 证书，域名备案 |
| **状态** | LocalStorage | Taro.setStorage | API 替换 |

## 2. 迁移步骤

### 第一步：初始化 Taro 项目
我们需要在项目根目录下创建一个新的前端目录，例如 `client-weapp`。

```bash
# 安装 Taro CLI
npm install -g @tarojs/cli

# 初始化项目 (选择 React + TypeScript)
taro init client-weapp
```

### 第二步：代码移植 (Porting)
将 `src` 中的逻辑迁移到 Taro 项目中。

1.  **类型定义**：可以直接复用 `api/game/types.ts`。
2.  **Store**：`zustand` 支持小程序环境，可以直接复用 `gameStore.ts`（需移除 `localStorage`，改为 `Taro.setStorage`）。
3.  **Socket**：`socket.io-client` 在小程序中需要使用兼容版本（如 `weapp.socket.io`）或配置 Taro 的 Socket 适配器。
4.  **组件**：
    *   将 `<div>` 替换为 `<View>`。
    *   将 `<button>` 替换为 `<Button>`。
    *   移除 `react-router-dom`，改用 `Taro.navigateTo`。

### 第三步：后端改造
小程序强制要求后端使用 **HTTPS** 和 **WSS** (WebSocket Secure)。

1.  **域名**：购买域名并完成 ICP 备案。
2.  **SSL 证书**：申请免费证书（阿里云/腾讯云/Let's Encrypt）。
3.  **Nginx 反向代理**：
    ```nginx
    server {
        listen 443 ssl;
        server_name your-game.com;
        
        ssl_certificate /path/to/cert.pem;
        ssl_certificate_key /path/to/key.pem;

        location /socket.io/ {
            proxy_pass http://localhost:3001;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
        }
    }
    ```
4.  **小程序后台配置**：在微信公众平台 -> 开发设置 -> 服务器域名中，填入你的域名（`wss://your-game.com`）。

## 3. 提交审核
1.  下载 **微信开发者工具**。
2.  导入 `client-weapp` 项目。
3.  点击“上传”按钮，提交代码到微信后台。
4.  在微信公众平台提交审核（需选择游戏/娱乐类目，个人开发者可能受限，建议选择“工具”类目或申请企业主体）。

## 4. 推荐行动
如果您希望现在开始小程序的开发，我可以为您：
1.  在项目中初始化一个 Taro 基础脚手架。
2.  尝试移植核心的 `socket.service.ts` 和 `gameStore.ts` 以适配小程序。
