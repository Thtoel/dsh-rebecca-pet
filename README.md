# DSH 丽贝卡桌宠 (Rebecca Desk Pet)

在 DeepSeek Harness (DSH) Web 界面右下角显示的赛博朋克风像素桌宠。角色为《赛博朋克:边缘行者》丽贝卡的同人致敬版,外观由用户用图像生成工具创作的图片自动转换而来。

## 功能

- 96×96 像素精灵,24 色限色 + 深色描边,经典像素画质感
- 自动眨眼(红色义眼位置由转换脚本自动检测)
- 空闲漂浮动画 + 青色霓虹光晕
- 单击:跳跃 + 随机台词气泡
- 拖动:自由移动到屏幕任意位置(双击复位)
- 悬停:收起为圆形徽章,点击恢复

## 快速使用

1. 在 DSH Web 会话中调用 `cordis_define`:将 `client/rebecca-desk-pet-client.js` 的完整内容作为 `code.client` 传入(`plugin.kind: "new"`,`idPrefix` 用任意 3–6 位小写字母)。
2. 调用 `cordis_run` 激活该包,在页面批准后,桌宠即出现在右下角。
3. 修改外观:编辑 `sprite/rbt96-sprite.json` 的 `rows`/`palette` 后重新运行生成脚本,再用新代码更新包。

## 用你自己的图片生成新皮肤

```bash
node rb-pet-convert.js <图片路径> <网格尺寸> <输出前缀> [背景阈值=30] [色板上限=16]
node rb-pet-gencode.js <输出前缀>
```

- 支持 PNG / JPEG / WebP(其他格式依赖 macOS `sips` 转换),**透明背景 PNG 效果最佳**
- 管线:背景分离 → 方形裁剪 → 区域平均缩放 → 饱和度增强 → k-means 限色 → 连通域去噪 → 空洞填充 → 轮廓描边 → 红色义眼检测
- 输出:`<前缀>-sprite.json`(精灵数据)、`<前缀>-converted.png`(预览)、`<前缀>-pet-client-body.txt`(插件代码)

## 目录结构

```
rb-pet-convert.js               图片 → 像素精灵转换器
rb-pet-gencode.js               精灵数据 → 插件代码生成器
client/rebecca-desk-pet-client.js  当前版本的完整插件代码
sprite/rbt96-sprite.json        当前精灵数据(网格 + 调色板 + 眼睛)
docs/preview.png                转换结果预览
```

## 隐私

- 插件为纯前端实现:**无网络请求、无数据收集**。
- 转换脚本仅在本机读取图片并输出本地文件,不上传任何内容。
- 仓库不包含任何原始生成图片;精灵数据是由图片自动派生的数据。

## 版权声明

- 角色「丽贝卡」(Rebecca) © CD PROJEKT RED / TRIGGER,出自《赛博朋克:边缘行者》(Cyberpunk: Edgerunners)。
- 本项目为**粉丝同人致敬作品**,与 CD PROJEKT RED / TRIGGER 无任何关联,亦未获其背书。仅限个人、非商业用途;请勿用于任何商业场景。
- 代码以 MIT 许可证开源(见 LICENSE);精灵数据与预览图仅作为转换管线的示例输出随仓库提供。
