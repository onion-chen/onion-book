---
title: "坐标系与投影的工程化理解"
description: "从工程角度梳理常用坐标系与投影选型，以及坐标转换中的常见坑。"
pubDate: 2026-11-02
updatedDate: 2026-11-20
category: gis
tags: ["坐标系", "地图"]
featured: true
related: [lesson/coordinates/order, tool/coordinate-check, lab/axis-swap]
---

坐标系不是地图库里的一个配置项，而是整条空间数据链路的隐含契约。前端拿到的经纬度、后端入库的几何、切片服务使用的瓦片坐标，只要有一层假设不一致，最终展示出来的点位就会整体偏移。把这件事当成工程问题而不是数学问题来处理，先定义清楚每一层的坐标假设，再谈转换。

## 为什么坐标系会出错

最常见的错误是默认 WGS84 与 Web Mercator 可以随意互换。前者以度为单位，后者以米为单位，直接混用会让距离计算放大到无法接受的程度。另一个高频问题是把投影后的平面坐标当作经纬度写入数据库，后续空间查询再也不会命中索引。

## 投影选型的判断顺序

投影的目标是回答「你要在地图上量什么」。需要量距离时优先等距投影，需要看面积分布时选择等积投影，只做展示和切片则使用 Web Mercator。国内业务还要单独处理 GCJ-02 与 BD-09 的偏移，[常见坐标转换说明](https://example.com/gis-guide) 里给出了各坐标系之间可逆性的边界。

## 工程化的转换流程

把转换逻辑收敛到一个明确的入口，避免各页面各自实现。下面的封装只接受显式的源坐标系与目标坐标系，调用方无法省略假设：

```ts
type Crs = 'EPSG:4326' | 'EPSG:3857' | 'GCJ:02';

export function transform(point: [number, number], from: Crs, to: Crs, fn: Transform) {
  if (from === to) return point;
  return fn(point, from, to);
}
```

转换结果要带回归测试，用已知控制点比对偏差，并把偏差上限写进验收标准。这样即使依赖库升级，也能第一时间发现行为漂移。
