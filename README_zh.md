# Chat History · YouSee 插件说明

## 插件作用

这是一个 DSH 插件，用于在右侧边栏可视化展示当前工作区的会话历史。它会按会话创建时间将会话编号为 `a1..a100, b1..b100, ...` 的形式，支持全文搜索与排序，并可将会话以可折叠的时间线方式打开，显示每条消息的时间、全部展开、复制 / 刷新 / 导出以及跳转到指定会话等操作。

主要功能：

- 在当前工作区范围内列出所有会话，并生成折叠后的标题与预览。
- 支持按消息内容进行全文检索与排序。
- 以时间线形式查看单个会话的完整消息记录，可展开 / 折叠。
- 提供复制、刷新、导出以及一键跳转到对应会话的操作。
- 在侧边栏会话行上显示标记徽标，便于快速定位。
- 所有界面文案通过客户端的 locale 服务提供，主题仅使用 `--dsw-alias-*` 令牌。

## 安装命令

```bash
dsh plugin add github
```

> 说明：本插件当前也以本地 bundle 形式（`@local/chat-history-yousee`）安装到 `desktop` 配置档中。安装完成后，打开任意会话，点击侧边栏或会话行上的眼睛图标，即可在右侧边栏打开可视化面板。

## 使用方式

1. 执行上面的安装命令安装插件。
2. 打开任意一个 DSH 会话。
3. 点击侧边栏或会话行上的眼睛图标，打开右侧可视化面板。
4. 在面板中搜索、排序并点击会话，查看完整时间线。

## 目录结构

- `index.js` — Host 端：基于 `ctx.sessionQuery` 提供两个只读 JSON 路由，并受 Host 的 `connection` 准入机制保护。
  - `GET /api/chat-history-yousee/sessions?cwd=...` — 工作区范围的会话列表（含折叠标题、预览、消息数与全文索引）。
  - `GET /api/chat-history-yousee/history?sessionId=...` — 单个会话的时间线。
- `client.js` — Client 端：右侧边栏列表 / 搜索面板、时间线详情、侧边栏徽标。
- `locale/zh.json`、`locale/en.json` — 插件管理器显示元数据。
- `icon.svg` — 插件图标。
- `test/projection.test.mjs` — 无依赖的冒烟测试（`node test/projection.test.mjs`）。

## 配置

可调参数来自配置档补丁中对应行的 `config` 块，默认值如下：

```yaml
- insert:
    - id: chat-history-yousee
      name: '@local/chat-history-yousee'
      config:
        titleTimeoutMs: 2500     # 单个会话标题折叠超时
        sessionTimeoutMs: 4000   # 单个会话日志读取超时
        listTimeoutMs: 5000      # 会话枚举超时
        httpTimeoutMs:  12000    # 客户端请求超时（客户端默认值）
        concurrency: 4           # 并行会话处理数
```

Host 端改动需要重启 DSH 后生效；Client 端改动在页面刷新后生效。
