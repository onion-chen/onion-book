# 内容模型与发布

## 作者如何选择位置

| 类型 | 建议位置 | 标识示例 | 特有信息 |
| --- | --- | --- | --- |
| 工程文章 | src/content/posts/ | post/coordinate-systems-guide | 发布日期、主分类、标签 |
| 章节 | src/content/learn/coordinates/ | lesson/coordinates/order | 专题、正整数字段 order |
| 工具说明 | src/content/tools/ | tool/coordinate-check | module、输入格式、使用限制 |
| 实验说明 | src/content/lab/ | lab/axis-swap | module、初始条件、观察目标 |

标识由类型和相对文件名生成，省略扩展名。发布后改标题不改文件名。若确需更换路径，先登记旧地址到新地址的永久重定向并验证。栏目路径与标识的映射见[页面地图](02-experience.md)。

保留现有文章的 title、description、pubDate、category、tags、draft、featured、cover 和 updatedDate。新增可选 related 列表。现有文章从 category 和 tags 生成主题集合，无需批量改写。其他类型使用 topics 数组，必须有标题、摘要和发布日期。

### 新章节示例

文件位置为 src/content/learn/coordinates/order.md。以下片段用于说明拟议格式。

~~~markdown
---
title: 经纬度的书写顺序
description: 用一对经纬度检查输入顺序，并判断范围检查的局限。
pubDate: 2026-12-12
order: 2
topics: [gis, 坐标系]
related: [post/coordinate-systems-guide, tool/coordinate-check, lab/axis-swap]
draft: true
---

先查看数据源规定的轴顺序。两个数值都小于 90 度时，仅靠范围无法确定顺序。
~~~

## 校验规则

- 同一专题的章节顺序唯一，允许留空号。上一节和下一节只从公开章节推导。
- draft 为 true 或尚未到发布时间的资源不得生成公开页面、列表、计数、搜索结果和静态数据。纯日期按上海时区零点处理。精确时间请加引号并带时区，例如 "2026-12-12T08:00:00+08:00"。未加引号的 UTC 零点时间可能被 Markdown 解析器当作纯日期。
- 重复标识、冲突路由、未知模块、失效引用、公开页面显式引用未公开内容均阻止发布。草稿可引用尚未完成的资源。正文中普通内部链接也要检查。
- 交互页的 module 只能取代码登记过的值。正文说明、处理函数和页面控件分别维护，避免把脚本写进 Markdown。

## 从草稿到上线

1. 本地新建 Markdown，先设为草稿。校对正文、代码示例和数据来源，清除真实凭据及敏感坐标。
2. 准备发布时解除草稿标记，核对日期，运行类型检查、测试、构建和本地预览。预览搜索必须使用完整构建产物。
3. 审阅差异，中文提交说明。推送需要作者明确同意。计划在发布分支变更后自动构建，分支名、托管商和域名待部署时确定。
4. 构建通过后保留上一份可用产物，发布完整 dist。抽查旧文章、章节、搜索和 404。失败则切回上一份产物，修复后重新构建，不改写 Git 历史。

仅设置未来日期不会触发静态发布。计划由部署平台每天上海时间 00:05 重建，精确到分钟的发布另行触发。当前文档没有启用任何工作流或定时任务。
