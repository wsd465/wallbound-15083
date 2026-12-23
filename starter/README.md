# 从这里开始

在包根目录按 README 启动服务，打开 /starter/。页面提供 Phaser 场景、可编辑的像素画、关卡数据、音效、固定时钟和输入。按空格会提示“已接收起跳输入”。起始版本尚未实现运动和得分。

1. 阅读 ../docs/BRIEF.md。独立发题时保留本目录、../shared、../vendor、题面和授权文件，保持相对路径不变。
2. 在 rules.js 中实现 Rules.step(s, press)，去掉 starter 标志及示例 practice 事件。每次调用推进 1/120 秒。press 表示本步有新的跳跃请求。不要依赖显示器刷新频率。
3. 从 ../shared/level.js 的 Well.empty() 查看状态字段。每步清空 events，按需写入 jump、land、gold、hurt、return、checkpoint、win。设置 phase 为 won 后，场景管理器自动切到结算。
4. ../shared/landscape.js 绘制背景和砖墙。../shared/render.js 包含狐狸点阵、配色、特效和文字布局。../shared/game.js 管理加载、输入、音效、场景切换与暂停。可在浏览器控制台调用 wallState() 读取状态快照。
5. 默认 /tests/ 测试参考工程。在副本中把 tests/suite.js 的 ../reference/?replay 改为 ../starter/?replay 即可测自己的实现。保持测试的输入和预期值不变。
