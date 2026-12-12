---
title: 交换坐标轴
description: 在同一张经纬网中对照交换前后的点位。
pubDate: 2026-12-01
topics: [gis, 坐标系]
module: axis-swap
related: [post/coordinate-systems-guide, lesson/coordinates/order, tool/coordinate-check]
---
## 为什么两个点都合法

输入 `30, 60` 时，圆点在东经 30°、北纬 60°，方框在东经 60°、北纬 30°。交换后，两者互换。试试 `30, 30`，两个点会重合。

横轴表示经度，纵轴表示纬度。每格 30°，示意图不反映实际距离。越界的点不会绘制。
