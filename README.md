<img src="public/logo.svg" width="56" alt="简序">

# 简序 JianxuCV · Windows

让经历有序，让优势被看见。

[下载 Windows x64 版](https://github.com/returnSGD/JianxuCV/releases/latest/download/JianxuCV.exe) · [版本与 SHA256 校验文件](https://github.com/returnSGD/JianxuCV/releases) · [网页端源码](https://github.com/returnSGD/JianxuCV-Web)

Windows 10/11 x64 单文件应用。内置简历编辑器，支持 41 套模板、19 套配色、AI 整理、岗位 JD 微调与 PDF 打印。无需安装 .NET，需有 [Microsoft Edge WebView2 Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。程序未签名，请从本仓库 Releases 获取。桌面版与网页版草稿分开存储，可通过 JSON 备份迁移。

## 构建与发版

安装 .NET 10 SDK，在 Windows 上运行 `dotnet publish JianxuCV.csproj -c Release -r win-x64 --self-contained true -o dist`。编辑器资源位于 public/。修改后重新编译即可嵌入 EXE。使用 --smoke-test 参数启动程序会创建独立临时配置，检查内置编辑器、Logo、模板与配色，并导出示例 smoke.pdf。

向 main 发起的 PR 执行 Windows 构建与启动测试。合并或直接推送至 main 后，GitHub Actions 会重新构建，验证成功后按流水线序号发布 v1.0.N，附带 JianxuCV.exe 与 SHA256SUMS.txt。手动运行同一工作流也可在 main 发版。两个仓库独立维护，推送网页仓库不会触发桌面版发布。

## 使用

- 初次打开显示虚构示例。选「新建」从空白填写，或用「AI 整理」粘贴原始资料。展开模块可改名、调整顺序、增删条目。正文换行分点，使用 **加粗** 和 ==高亮==。点击预览可定位模块。
- 选择模板会重置四级排版参数，之后可在「排版」微调。预览比例只影响屏幕。小屏可在底部切换编辑与预览。
- 「模型设置」填写完整 Chat Completions 地址或以 /v1 结尾的基础地址、模型 ID 与 Key。服务必须允许WebView2从站点源跨域 POST 并允许 Authorization、Content-Type。使用 HTTPS，环回本机可用 HTTP。请求 90 秒超时。
- 「JD 微调」将岗位描述和当前简历发送给配置的服务。「AI 整理」只发送输入的原始资料及整理指令。生成后对照检查事实、数字、删减内容，再决定应用或关闭。模型可能出错。
- 导出时使用WebView2打印窗口的「另存为 PDF」，A4 纵向，无边距，缩放 100%，关闭页眉页脚并开启背景图形。字体取决于设备，推荐 Windows。更换设备后请检查分页。
- 「我的简历」可下载 JSON 或恢复备份。每个WebView2来源只保存一份草稿，多个标签页可能互相覆盖。WebView2本地存储与 JSON 均为明文，请避免在公共设备使用。API Key 只保留在页面内存，刷新清除。使用本人信任的部署和接口，建议使用限额密钥。没有内置服务端或代理。


## 版式与配色

- 「模板」有 28 套精选、9 套本地、4 套原版。单栏、双栏、时间轴是精选中的分类。点击卡片查看实际简历，缩略图只作首页构图参考，右侧显示实际分页。双栏将个人资料、教育、技能等放入侧栏，超出首页后按独立内容流转为全宽续页。缺少主栏或侧栏时回到单栏。
- 「独立配色」提供 19 套方案。点击任一方案后，切换模板保留颜色。点「跟随模板」恢复当前模板的默认颜色并清除自定义值。切换方案同样会清除手动调整，可撤销。自定义配色随本地草稿和 JSON 备份保存。
- 自定义可用色块或六位 HEX 输入。企业、科研、项目和开源可单独设岗位色及底纹。无背景的条目不会强制增加底纹，反白区域自动选黑白字。对比度按常用文字和底色组合估算，低于 4.5∶1 给出提示，仅作参考。打印前检查字形、对比度和断页。

## 工作台与反馈

桌面宽度下，拖动编辑栏右侧分隔条即可调整宽度，双击恢复默认。键盘聚焦分隔条后可用左右方向键调整，也可按 Enter 重置。宽度随当前设备保存。横排经历按 5∶5∶1 分列，窄侧栏保留竖排。

新增极光、笺谱、松间、潮汐、墨线、蓝图侧记、朱笺和巡迹，可从「模板 → 新增」查看。

联系作者 · [X @Sundayai_](https://x.com/Sundayai_) · [sunday.xu@ttcadvisory.com](mailto:sunday.xu@ttcadvisory.com)
