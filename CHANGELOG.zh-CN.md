# 更新日志 (Changelog)

[English](CHANGELOG.md) | **简体中文**

本文记录 `dsh-web-tools` 各版本的重点功能更新与问题修复。

---

## [0.7.0] - 2026-12-27

### 新增功能
- **DeepSeek 官方内置 Search + Fetch Provider（`deepseek`）**：
  - 新增内置 `deepseek` 适配器（`POST https://api.deepseek.com/v1/tools/search` 与 `POST https://api.deepseek.com/v1/tools/fetch`），支持 `site:` / `-site:` 操作符拼接、128 字符查询截断、多 Key 池、成本层级 `1` 与 Markdown 正文提取（`# title` + `content`）。
  - 完整接入 endpoints、路由策略、品牌图标（`#4D6BFE`）、仪表盘元数据、中英文词典及 MCP 服务（支持 `DEEPSEEK_SEARCH_API_KEY`、`DEEPSEEK_API_KEY`、`WEB_TOOLS_DEEPSEEK`、`WEB_TOOLS_DEEPSEEK_KEY` 并加入默认 `fallbackOrder`），同时保留原有 `deepseek-search` 自定义预设以兼容旧配置。
- **全局域名黑白名单与 24 小时健康度/延迟面板**：
  - 新增 `domain-rules.ts`：支持域名标准化去重、黑名单（`exclude`）优先于优先名单（`prefer`）、单次查询显式 `site:` 覆盖全局黑名单、结果过滤与稳定置顶。
  - 接入宿主配置、执行器与 MCP（`WEB_TOOLS_EXCLUDE_DOMAINS`、`WEB_TOOLS_PREFER_DOMAINS`），并在本机 loopback config plane 新增 `diagnostics/stats` 与 `health/reset` 接口。
  - 在 **设置 → 网页搜索 → 连接测试与超时设置** 下新增「全局域名黑白名单」与「24 小时运行健康与延迟」面板（含指标卡片、Provider 健康度明细表与熔断/冷却重置按钮）。
- **`web_read` 批量读取与智能预处理**：
  - 新增可选 `urls` 参数，支持最多 5 个 URL 并发批量聚焦读取与字符预算自动分配（总预算默认 `8000`，单页下限 `600`），同步覆盖 DSH 工具与 MCP 服务。
  - 新增 GitHub `blob` → `raw` URL 智能改写与保留围栏代码块原样的文档样板噪声清理。

### 问题修复
- **DeepSeek 搜索条数边界校验**：
  - 修复 `buildDeepSeekSearchBody` 将 `limit = 0` 误当作 `5` 而非 clamp 到 `1` 的问题（改为 `Number.isFinite(limit)` 判断）。

---

## [0.6.1] - 2026-12-24

### 新增功能
- **「显示帖子推荐卡片」独立开关（#21）**：
  - 在宿主配置、`ConfigView`、`/web-tools/api/config` 与 `/web-tools/api/social-posts/recent` 中新增 `showSocialPostCard`（默认 `true`），支持在不影响平台搜索的前提下单独关闭对话末尾的小红书 / X 帖子推荐卡片。
  - 在 **设置 → 网页搜索 → 平台搜索源** 底部新增「显示帖子推荐卡片」开关，切换后即时同步所有已挂载卡片并持久化至宿主配置，补齐中英文词典。

### 问题修复
- **修复旧缓存帖子卡片串到后续无关对话轮次（#21）**：
  - 更新 `TurnTailPicker` / `findSearchForTurn`：当已能定位当前轮次节点且本轮未调用 `web_search` 时，不再回退扫描旧轮次或拉取 `social-posts/recent` 缓存，避免关闭平台开关后继续对话仍弹出旧卡片。
  - 关闭 `showSocialPostCard` 时，`POST /web-tools/api/social-posts/recent` 直接返回 `{ enabled: false, recent: [] }`，彻底拦截本地与远程配对端的缓存下发。
  - 对并发挂载卡片的 `social-posts/recent` 请求增加模块级去重，减少重复调用。

---

## [0.6.0] - 2026-12-15

### 新增功能
- **DeepSeek Web Search API 一键预设模板**：
  - 在「添加自定义搜索源」预设栏新增 `deepseek-search` 模板（`POST https://api.deepseek.com/v1/tools/search`，Bearer 认证，自动映射 `results` / `url` / `title` / `summary`），并补齐请求构造与解析单元测试。
- **DSH 0.3.0 远程 Web / 移动端配对权限分层**：
  - 保留 `configPlaneTrust` 严格本机 loopback 限制（API 密钥、自定义源、本地浏览器登录绝对不出本机），新增 `sessionPlaneTrust`，放行携带有效认证 Cookie/Token 且同源的远程配对端调用 `search-mode/get`、`search-mode/set` 与 `social-posts/recent`。
  - 远程端打开「网页搜索」设置页遇到 `403` 时展示清晰的中英文只读提示横幅。
- **IM 通道与 Chat 模式增强**：
  - 升级 `/search` 斜杠指令支持显式参数与中文别名（`/search [auto|on|off|status]`），方便 QQ / Telegram / 飞书 / Lark 等 `dsh-im` 通道直接设置或查看当前联网模式与搜索源状态。
  - 为 Chat 模式及最小工具白名单会话增加防卡死保护：若会话无任何可见联网工具，自动跳过 `required` 策略注入与 `steer`/`cancel` 循环拦截。
- **多级 SubAgent 与 `/side` 侧边对话策略继承**：
  - 当父会话处于「关闭联网（`off`）」模式（含中途切换）时，子 SubAgent 与 `/side` 自动继承禁用工具与拦截保护；父会话的 `required` 保持作用域隔离，不误伤纯本地子 Agent。

### 改进与重构
- **DSH 0.2.2 / 0.3.0 生态兼容**：
  - 扩展 `peerDependencies` 覆盖 `@deepseek-ai/dsh-*`（`^0.2.2-0 || ^0.3.0-0`）、`react`（`^18.2.0 || ^19.0.0`）与 `@deepseek-ai/cordis`（`^4.0.1 || ^4.1.0`），补充插件市场检索 `keywords` 与 `engines.node >=22.0.0`，并在中英文 README 补充 Node `24.22.3+`、Connectors / `cua-mcp` 及原生 Server-Side Search 共存指引。
- **并行工具调用（Parallel Tool Calls）并发加固**：
  - 在 `SpecializedSourceRegistry` 为小红书与 X 分别引入独立的 FIFO 操作队列，串行化同一平台的浏览器操作并支持排队期间 `AbortSignal` 立即中止。
- **编辑界面视觉重构与主题兼容**：
  - 重构「策略与顺序编辑区」：3×2 策略网格、序号徽章 `1..N`、克制描边移除按钮与拖拽落点指示线。
  - 重构「自定义搜索源编辑弹窗」：吸顶头部与吸底操作栏、单一滚动容器（消除双滚动条）、胶囊预设高亮激活态、统一 `36px` 表单控件与聚焦光环，同时补齐 `<=640px` 窄屏适配与透明毛玻璃主题 `backdrop-filter` 模糊支持。

---

## [0.5.2] - 2026-11-25

### 紧急修复
- **修复插件激活报错 `Error: cannot get property "tools" without inject`**：
  - 移除 `apply(ctx)` 同步阶段对未静态注入属性 `ctx.tools` 的直接读取，统一通过可选 `ctx.inject(["tools"], ...)` 获取带作用域的子上下文并在服务卸载时清理 `web_read`，修复 `v0.5.1` 将 `"tools"` 移出静态 `inject` 后触发 Cordis 4 `Context` Proxy 拦截导致插件无法激活的问题。
  - 在 `registerWebRead` 与 `installSearchModeRuntime`（`agent/created`）中改用 `ctx.get("tools")` / `agent.ctx.get("tools")` 安全读取可选服务，避免因 `SessionController` 未静态注入 `"tools"` 而在创建会话时抛错。
  - 会话处于「关闭联网（`off`）」模式调用 `tools.restrict` 前，先按 `tools.view(agent).restrictableNames` 过滤实际已注册的全局工具，避免关闭 `web_read` 开关后因传入未注册工具名触发异常。

---

## [0.5.1] - 2026-11-25

> ⚠️ **账号安全提醒**：小红书搜索会直接驱动你本地已登录的浏览器窗口执行搜索、滚动与翻页操作，高频或连续调用可能触发平台风控导致**限流甚至封号**。请务必使用小号登录并控制调用频率；Twitter / X 同样受账号速率配额限制。

### 问题修复与深层加固
- **自定义搜索源与网络传输层（#18 后续排查）**：
  - 统一归一化带方括号的 IPv6 地址（如 `[::1]`）与大小写，修复 Undici 剥离方括号后被连接守卫误判为未授权地址、以及内网授权规则无法匹配 IPv6 的问题。
  - 直连 IP 字面量（IPv4/IPv6）发起 HTTPS 请求时不再向 TLS SNI `servername` 填入 IP，符合 RFC 6066 规范，消除 Node.js `DEP0123` 警告与严格服务端握手拒绝。
  - 补齐自定义搜索源对 `NO_PROXY` / `no_proxy` 的支持；当本机 DNS 无法解析境外自定义 API 域名、但已配置受信任代理时，自动交由代理完成远端解析而不再提前报错退出。
  - 内置搜索源覆盖地址指向已授权局域网私有 IP 时，自动直连绕过系统代理。
- **联网模式状态与会话恢复（#17 后续排查）**：
  - 对 `agent.session?.deriveMessages?.()` 增加安全判空与会话内内存去重兜底，确保不含该接口的旧版 DSH 宿主不会在 `agent/pre-step` 中报错。
  - 补齐「关闭联网（`off`）」模式在连续多轮对话中的提示去重（仅在上下文压缩清掉旧提示后才自动补回）。
  - 修复重启 DSH 或重新打开历史会话后联网模式退回默认「智能联网」的问题：自动从会话可见记录恢复上次的 `auto` / `required` / `off` 模式，并在恢复 `off` 会话时立即禁用联网工具。
- **`web_read` 动态开关与旧版宿主兼容**：
  - 将 `@deepseek-ai/dsh-tools` 改为运行时可选加载，并从硬依赖 `inject` 数组中移除 `"tools"`，确保未安装 `dsh-tools` 的旧版 DSH 宿主仍能正常挂载 `web_search` 与 `web_fetch`。
  - 打通 `webReadEnabled` 在 `/web-tools/api/config`、设置页开关、启动挂载同步与在线保存时的动态启停，无需重启即可实时挂载或卸载 `web_read`。
- **社媒检索、界面与文档完善**：
  - 修复已登录状态下 `XSource.fetch` 遇到浏览器页临时限流/报错时未回退至 Syndication / FxTwitter 公开接口的问题，并在会话校验后立即响应取消信号。
  - 在设置页「平台搜索源」下方直接展示小红书 / X 封号限流提示；新增**智谱 Web Search (BigModel)** 与**博查 Web Search (Bocha)** 一键预设模板；补齐中英文界面词典；彻底重写中英文 README。

---

## [0.5.0] - 2026-11-24

### 问题修复
- **#18**：修复自定义 HTTPS 搜索源省略默认端口时，Undici 传入 `port: ""` 被连接守卫误算为端口 `0` 拦截的问题，同时补充同端口 `http:`/`https:` 协议校验。
- **#17**：将「智能联网」判据改为基于模型当前可见的有效会话历史按需复用，恢复会话不重复注入，上下文压缩移除后自动补回。
- **X 公开回退通道校验**：在未登录走 Syndication / FxTwitter 公开接口时核对返回推文 ID 与请求目标一致，防止串贴，并收紧请求超时上限与取消传播。

### 新增功能
- **网页精读工具 (`web_read`)**：
  - 在本地将网页 Markdown 按标题与代码块结构切分，并用 BM25 相关性排序，在字符预算内只返回与 `focus` 问题最相关的段落及完整章节目录大纲，大幅节省长文档上下文占用。
  - 支持通过 `section` 参数按目录编号（如 `s2`）通读指定章节，复用 5 分钟网页抓取缓存与 SSRF 防护。
  - 引入 8 位 SHA-256 页面指纹 `contentId`，在多轮分节阅读期间若网页远端内容刷新会及时拦截提示，防止章节错位。
  - 同时接入 DSH 宿主工具注册表与独立 `dsh-web-tools-mcp` 服务；会话设为「关闭联网」时与 `web_search`、`web_fetch` 同步禁用。

### 并入 v0.5.0 发布的 v0.4 阶段功能
- **多源并发检索（对冲与融合）**：
  - **对冲模式 (`hedged`)**：首选源超过 1.2 秒未响应时自动并行启动第二顺位源，先返回者采用并立即取消慢请求。
  - **融合模式 (`fused`)**：双源并发查询并通过 RRF（倒数排名融合）去重合并结果。
- **6 种智能路由策略**：在原有顺序、轮询、随机之外，新增 **自适应 (`adaptive`)**（基于 24 小时成功率与延迟自动排序）、**最快优先 (`fastest`)** 与 **最省优先 (`cheapest`)**。
- **独立 MCP 服务 (`dsh-web-tools-mcp`)**：支持脱离 DSH，通过标准 stdio MCP 协议供 Cursor、Claude Code、Claude Desktop、Windsurf 等直接调用 `web_search`、`web_fetch`、`web_read`。
- **新增内置搜索源与抓取增强**：
  - 新增 **Serper (Google)** 原生适配（支持 `answerBox` 直接答案卡片、时效与域名过滤）。
  - **Keenable** 新增 `/v1/fetch` 原生正文抓取与响应头配额读取。
  - 内置通用抓取器对超过 8,000 字的长网页自动在开头生成 Markdown 目录大纲。
- **体验与稳定性提升**：
  - 聊天输入框支持 `Alt+S` 快捷键一键切换「智能联网 / 始终联网 / 关闭联网」。
  - 自定义搜索源弹窗新增一键预设模板（Serper、SearXNG、Elasticsearch / OpenSearch、Tavily 兼容网关）。
  - 新增搜索源连续故障熔断器（30s–5min 退避探测）、多 Key 健康状态 15 分钟自动恢复、短期缓存（搜索 60s / 抓取 5min）与并发同请求合并。
  - 支持按时间、点赞、评论、收藏排序（覆盖 SearchHints、小红书与 MCP 搜索），并修正国家代码误匹配、混合主题分类及 0 结果自动继续回退。

---

## [0.3.10] - 2026-11-24
- 在 `0.3.9` 基线上紧急修复自定义 HTTPS 搜索源默认端口误拦（#18）及同一 Agent 连续轮次重复追加智能联网提示（#17）。

## [0.3.9] - 2026-11-04
- 新增 **Keenable** 搜索源适配，支持 `site:` 域名限定、发布日期范围过滤与本地用量统计。

## [0.3.8] - 2026-10-25
- 适配 DSH 0.2.1-rc.3 插件展示元数据（插件图标与中英文名称描述）。

## [0.3.7] - 2026-10-18
- 为「智能联网」模式补充轻量按需联网判据，解决模型在默认模式下从不主动调用搜索工具的问题。

## [0.3.6] - 2026-10-18
- 新增自定义搜索源配置面板、DSH 0.2.1 兼容适配，以及「智能 / 始终 / 关闭」三态联网模式切换。

## [0.3.5] - 2026-10-05
- 适配 DSH 0.1.7 / 0.2.x 会话格式 v4 与设置服务变更（#6、#7）；支持小红书与 Twitter / X 本地独立浏览器 Profile 会话检索。

## [0.3.3] - 2026-09-03
- 内置通用网页抓取器（Defuddle 本地提取）加固，补齐 DNS 解析与重定向逐跳 SSRF 安全防护。
