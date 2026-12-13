---
title: "OGC 标准详解：数据编码、服务接口与 OGC API"
description: "OGC 标准覆盖数据编码、服务接口与 Web API。逐一拆解 WMS、WFS、WCS、WMTS、WPS 的请求与版本差异，说明 GML、GeoPackage 的结构、OGC API 的资源模型与对接排错方法。"
pubDate: 2026-12-13T10:00:00+08:00
topics: [标准规范, OGC, 空间服务]
order: 1
---

接口对接最费时间的，往往不是写代码，而是确认对方到底“支持哪个 OGC 标准的哪个版本”。合同里一句“支持 OGC 服务”，落到实现可能是 WMS 1.1.1，也可能是 OGC API Features，两者的请求格式、坐标系约定和分页方式几乎不通用。

OGC 标准不是一份文档，而是一整套体系：有描述概念模型的抽象规范，有规定接口与编码的实现标准，还有近年快速推进的 OGC API。把标准的层次、版本和操作拆开看，选型和排错才有抓手。

## 1. OGC 是什么

开放地理空间信息联盟（Open Geospatial Consortium，OGC）成立于 1994 年，是会员制的国际标准组织。标准从提案到发布要经过工作组起草、公开评审、成员投票和理事会采纳，最终进入 OGC 标准基线（Standards Baseline）。

基线里的文档分五类：

| 类型 | 内容 | 示例 |
|------|------|------|
| 抽象规范 | 概念模型，不规定实现 | 要素、覆盖、坐标、时间等主题卷 |
| 实现标准 | 具体的接口或编码规范 | WMS、WFS、GML、GeoPackage |
| 剖面 | 对通用标准施加约束的子集 | 行业剖面、国家剖面 |
| 社区标准 | 把成熟实践纳入标准体系 | 3D Tiles、云优化 GeoTIFF |
| 最佳实践 | 部署、测试与使用指南 | 服务实现注意事项 |

每份规范都有 OGC 文档编号（形如 `OGC 06-042`）与版本号，正式引用时应同时写明标准名称、版本和文档编号，避免“同名不同版”。

主要标准的发布时间线可以帮助判断技术代际：

| 年份 | 标准 | 意义 |
|------|------|------|
| 2004 | WMS 1.3.0 | 图片服务成熟，轴序约定改变 |
| 2007 | GML 3.2.1 | 成为 ISO 19136 |
| 2008 | KML 2.2 | 展示型编码纳入 OGC |
| 2010 | WFS 2.0、WMTS 1.0 | 要素服务与瓦片服务定型 |
| 2012 | WCS 2.0.1 | 覆盖服务引入扩展机制 |
| 2014 | GeoPackage 1.0 | 基于 SQLite 的单文件容器 |
| 2015 | WPS 2.0 | 处理服务支持异步作业 |
| 2019 起 | OGC API 系列 | REST、JSON、OpenAPI 的新接口 |
| 2021 | CityGML 3.0 | 三维城市模型模块化 |

OGC 与 ISO TC 211 长期联合制定标准，很多规范同时具有两套编号。工程文档引用时应写清双编号，例如 GML 3.2.1 对应 ISO 19136，WMS 1.3.0 对应 ISO 19128。

## 2. 标准的三种形态与版本

OGC 标准解决三类问题，混为一谈是选型出错的常见原因：

| 形态 | 解决的问题 | 描述方式 | 典型标准 |
|------|------------|----------|----------|
| 数据编码 | 数据怎样存、怎样交换 | 文件格式或 XML 模式 | GML、KML、GeoPackage、GeoTIFF |
| 服务接口 | 数据怎样按请求远程获取 | 固定操作 + 能力文档 | WMS、WFS、WCS、WMTS、WPS |
| Web API | 用 REST、JSON 与 OpenAPI 组织服务 | 资源路径 + 一致性类 | OGC API Features、Tiles、Maps |

版本号按“主版本.次版本.修订号”理解：主版本变化可能不兼容，次版本通常向后兼容并增加能力，修订号只做澄清与勘误。服务端一般通过请求参数协商版本，例如 WMS 的 `VERSION`、WFS 2.0 的 `ACCEPTVERSIONS`；协商失败时返回最高支持版本或异常报告。

“支持 OGC”这句话本身没有信息量。数据格式、服务接口和 API 是三套东西，必须问清是哪一个、哪个版本、实现了哪些操作。

## 3. 数据编码标准

### 3.1 GML

GML 用 XML 表达要素、几何、拓扑、坐标参考和时间。它不只是“矢量数据格式”，更接近一套地理对象建模语言：要素类型由应用模式（application schema）定义，几何用 `gml:Polygon`、`gml:LineString` 等元素表达，坐标系用 `srsName` 声明。

```xml
<gml:featureMember>
  <ns:Building gml:id="b1">
    <ns:name>图书馆</ns:name>
    <ns:geom>
      <gml:Polygon srsName="EPSG:4490">
        <gml:exterior>
          <gml:LinearRing>
            <gml:posList>116.39 39.90 116.40 39.90 116.40 39.91 116.39 39.90</gml:posList>
          </gml:LinearRing>
        </gml:exterior>
      </gml:Polygon>
    </ns:geom>
  </ns:Building>
</gml:featureMember>
```

优点是表达能力强、可带拓扑与复杂属性；缺点是冗长、解析成本高。WFS 默认输出 GML，不代表 GML 只能用于 WFS。

### 3.2 KML

KML 以 `Document`、`Placemark`、`Geometry` 组织内容，强调在三维地球上的展示：样式、图标、相机视角、时间动画都有专门元素。它适合汇报与浏览，不适合作为分析数据源，属性结构也比 GML 简单得多。

### 3.3 GeoPackage

GeoPackage 是 SQLite 数据库容器，把矢量、瓦片、属性表装进单个 `.gpkg` 文件。关键表有固定约定：

| 表 | 作用 |
|----|------|
| `gpkg_contents` | 数据集清单：名称、类型、范围、坐标系 |
| `gpkg_geometry_columns` | 几何列、几何类型、SRID |
| `gpkg_tile_matrix_set` | 瓦片矩阵集定义 |
| `gpkg_tile_matrix` | 各级瓦片分辨率与行列数 |
| `gpkg_extensions` | 扩展声明，如 RTree 索引 |

查看内容可以直接用 SQL：

```sql
SELECT table_name, data_type, srs_id, min_x, min_y, max_x, max_y
FROM gpkg_contents;
```

GeoPackage 的优势是单文件、跨平台、支持要素与瓦片共存；限制是并发写入弱，复杂拓扑与三维语义不如 GML、CityGML。

### 3.4 GeoTIFF 与 COG

GeoTIFF 在 TIFF 标签中写入像元比例、坐标原点与坐标系，是栅格交换的事实标准，也是 OGC 标准。云优化 GeoTIFF（COG）在 GeoTIFF 基础上规定分块、内部概览与文件布局，支持 HTTP 范围请求按需读取，已成为 OGC 社区标准。两者关系是“COG 是满足特定布局要求的 GeoTIFF”，不是另一种文件扩展名。

### 3.5 CityGML 与 3D Tiles

CityGML 3.0 用模块（Building、Transportation、Vegetation 等）和 ADE 扩展描述三维城市的语义：建筑构件、用途、高度、拓扑关系。3D Tiles 面向渲染，用 `tileset.json` 组织瓦片，内容可以是 b3dm、i3dm、pnts 等二进制格式，按层次细节调度。前者重语义与分析，后者重海量模型的高效绘制。

| 标准 | 编码 | 容器 | 适用场景 | 限制 |
|------|------|------|----------|------|
| GML 3.2.1 | XML | 文本 | 要素、拓扑、复杂模型 | 体积大，解析慢 |
| KML 2.2 | XML | 文本或 KMZ | 三维浏览、汇报 | 分析能力弱 |
| GeoPackage 1.x | SQLite | 单文件 | 矢量、瓦片、属性一体交付 | 并发写入弱 |
| GeoTIFF 1.1 / COG | 二进制 | 单文件 | 影像、DEM 交换与云发布 | 需概览与分块优化 |
| CityGML 3.0 | XML | 文本 | 三维城市语义模型 | 数据重，需转换渲染 |
| 3D Tiles | JSON + 二进制 | 目录或单文件 | 大规模三维场景 | 语义信息有限 |

GeoJSON 由 IETF 以 RFC 7946 发布，不是 OGC 制定的标准；OGC API Features 普遍以它作为输出格式，但引用时应写 IETF RFC，而不是“OGC GeoJSON”。

## 4. 服务接口标准

传统 OGC 服务（OWS 家族）基于 OWS Common 约定组织：同一服务入口，用 `SERVICE`、`VERSION`、`REQUEST` 三个参数区分操作；先读能力文档，再发业务请求；参数既可以用 KVP（URL 查询串），也可以用 XML 请求体：

| 约定 | 说明 |
|------|------|
| 服务入口 | 一个 URL 承载全部操作，靠 REQUEST 区分 |
| 能力文档 | `GetCapabilities` 返回服务元数据与图层清单 |
| 参数风格 | KVP 或 XML POST，二者语义相同 |
| 异常响应 | `ServiceExceptionReport` 或 `ows:ExceptionReport` |
| 版本协商 | `VERSION` 指定，WFS 2.0 另有 `ACCEPTVERSIONS` |

### 4.1 WMS：地图图片服务

WMS 输出渲染后的地图图片，不返回原始要素。核心操作是 `GetCapabilities`、`GetMap`、`GetFeatureInfo`。

| GetMap 参数 | 含义 |
|-------------|------|
| `LAYERS` | 要渲染的图层，多个用逗号分隔 |
| `STYLES` | 每个图层对应的样式，空串表示默认样式 |
| `CRS`（1.3.0）/ `SRS`（1.1.1） | 坐标系 |
| `BBOX` | 请求范围 |
| `WIDTH`、`HEIGHT` | 输出图片像素尺寸 |
| `FORMAT` | 图片格式，如 `image/png` |
| `TRANSPARENT` | 背景是否透明 |

一个 1.3.0 请求示例（`CRS:84` 表示经度在前）：

```text
https://example.com/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap
&LAYERS=buildings&STYLES=&CRS=CRS:84
&BBOX=116.2,39.8,116.5,40.0&WIDTH=1024&HEIGHT=768&FORMAT=image/png
```

版本差异必须逐项核对：

| 对比项 | WMS 1.1.1 | WMS 1.3.0 |
|--------|-----------|-----------|
| 坐标系参数 | `SRS` | `CRS` |
| `EPSG:4326` BBOX 顺序 | 经度、纬度 | 纬度、经度 |
| 经度纬度顺序的写法 | `EPSG:4326` | `CRS:84` |
| 异常格式 | `ServiceExceptionReport` | `ServiceExceptionReport`，结构有调整 |

`GetFeatureInfo` 按像素坐标（`I`、`J`）查询点击位置的地物属性，需要服务端为该图层开启查询能力，且只返回服务端愿意暴露的字段。

### 4.2 WMTS：瓦片服务

WMTS 返回预先切好的瓦片，用瓦片矩阵集（tile matrix set）描述分辨率层级与行列划分：

| 参数 | 含义 |
|------|------|
| `TILEMATRIXSET` | 瓦片矩阵集，如 `WebMercatorQuad` 或自定义 |
| `TILEMATRIX` | 层级编号 |
| `TILEROW`、`TILECOL` | 该层级的行、列号 |
| `FORMAT` | 瓦片格式，如 `image/png` |

WMTS 同时支持 KVP 与 RESTful 两种请求风格，RESTful 形式形如 `/wmts/{layer}/{tileMatrixSet}/{tileMatrix}/{tileRow}/{tileCol}.png`。瓦片矩阵集定义了坐标系、每级比例尺分母与左上角原点，客户端必须按矩阵集计算行列号，不能自行假设。

### 4.3 WFS：要素服务

WFS 返回带属性的矢量要素，支持查询、描述与事务编辑：

| 操作 | 作用 |
|------|------|
| `GetCapabilities` | 服务元数据、要素类型清单 |
| `DescribeFeatureType` | 返回要素类型的 GML 应用模式 |
| `GetFeature` | 查询要素，可带空间与属性过滤 |
| `Transaction` | 插入、更新、删除要素 |
| `LockFeature` | 锁定要素，配合长事务 |

GetFeature 示例（WFS 2.0）：

```text
https://example.com/wfs?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature
&TYPENAMES=ns:buildings&COUNT=100&STARTINDEX=0
&SRSNAME=EPSG:4326&OUTPUTFORMAT=application/json
```

两个版本的参数名不同，迁移时最容易踩坑：

| 对比项 | WFS 1.1.0 | WFS 2.0.0 |
|--------|-----------|-----------|
| 要素类型参数 | `TYPENAME` | `TYPENAMES` |
| 最大返回数 | `MAXFEATURES` | `COUNT` |
| 分页 | 无标准分页 | `STARTINDEX` + `COUNT` |
| 存储查询 | 不支持 | `STOREDQUERY_ID` |
| 连接查询 | 不支持 | 支持 Join 扩展 |
| 输出格式 | GML 为主 | 可协商 JSON、GML 等 |

事务编辑用 XML 请求体，一次可提交多个操作：

```xml
<wfs:Transaction service="WFS" version="2.0.0"
  xmlns:wfs="http://www.opengis.net/wfs/2.0" xmlns:ns="https://example.com/ns">
  <wfs:Insert>
    <ns:buildings>
      <ns:name>新建筑</ns:name>
    </ns:buildings>
  </wfs:Insert>
</wfs:Transaction>
```

### 4.4 WCS：覆盖服务

WCS 返回栅格或覆盖数据本身，而不是渲染图片。2.0.1 通过扩展模块组织能力：子集裁剪（subsetting）、重采样（scaling）、插值（interpolation）、波段子集（range subset）等。

```text
https://example.com/wcs?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage
&COVERAGEID=dem&SUBSET=x(116.2,116.5)&SUBSET=y(39.8,40.0)
&FORMAT=image/tiff
```

WCS 1.0 与 2.0 的请求结构差异很大：1.0 用 `IDENTIFIER` 与 `BBOX`、`CRS` 描述范围，2.0 用 `COVERAGEID` 与按轴命名的 `SUBSET`。对接旧系统时不要拿 2.0 的参数套 1.0 服务。

### 4.5 WPS：处理服务

WPS 把空间分析封装成可远程调用的流程：`GetCapabilities` 列出流程，`DescribeProcess` 描述输入输出，`Execute` 提交任务。1.0 以同步执行为主，2.0 支持异步作业：提交后返回作业标识，再查询状态与结果。

```xml
<wps:Execute service="WPS" version="2.0.0"
  xmlns:wps="http://www.opengis.net/wps/2.0">
  <wps:Identifier>buffer</wps:Identifier>
  <wps:Input id="geometry"><wps:Data><wps:LiteralData>...</wps:LiteralData></wps:Data></wps:Input>
</wps:Execute>
```

### 4.6 CSW 与 SOS

CSW 是元数据目录服务，按 ISO 19115/19139 组织记录，用 `GetRecords` 做条件检索，适合发现“有哪些数据”而不是直接取数据。SOS 面向传感器观测，用 `GetObservation` 按观测属性、时间与空间范围检索，传感器描述与观测结果分离，观测模型可追溯。

一条经验：WMS“看图”、WFS“取要素”、WCS“取栅格值”、WMTS“取瓦片”、WPS“算结果”、CSW“找数据”，六个动词对应六类需求，选服务先选动词。

## 5. OGC API：新一代接口

OGC API 用 REST 风格重新组织服务：资源有固定路径，响应以 JSON 为主，接口描述用 OpenAPI，服务通过 `/conformance` 声明实现了哪些一致性类。

典型的要素服务资源树：

```text
/
/conformance
/collections
/collections/{collectionId}
/collections/{collectionId}/items
/collections/{collectionId}/items/{featureId}
/collections/{collectionId}/queryables
```

一个带空间过滤与分页的请求：

```text
GET /collections/buildings/items?bbox=116.2,39.8,116.5,40.0&limit=100&offset=0&f=json
```

| OGC API | 对应传统服务 | 主要资源与能力 |
|---------|--------------|----------------|
| Features | WFS | 集合、要素、查询参数、CRS 扩展、CQL2 过滤 |
| Tiles | WMTS | 瓦片矩阵集、瓦片资源、矢量瓦片 |
| Maps | WMS | 渲染地图图片，参数化样式 |
| Coverages | WCS | 覆盖数据、子集查询、多格式输出 |
| Processes | WPS | 流程列表、执行作业、结果获取 |
| EDR | SOS 与部分 WCS | position、radius、area、cube 等查询 |
| Records | CSW | 元数据记录检索 |

一致性类是一组可验证的能力声明，例如 Features 核心类、OpenAPI 类、HTML 类、GeoJSON 类，以及 CRS、过滤（CQL2）扩展。客户端应先读 `/conformance`，确认所需能力被声明，而不是看到 `200` 就假设功能齐全。

与传统 OWS 的差异不只在格式：

| 对比项 | 传统 OWS | OGC API |
|--------|----------|---------|
| 请求风格 | KVP 参数或 XML 请求体 | REST 路径 + 查询参数 |
| 响应格式 | XML 为主 | JSON 为主，可选 HTML、GeoJSON |
| 接口描述 | Capabilities 文档 | OpenAPI 文档 + `/conformance` |
| 分页 | WFS 2.0 用 STARTINDEX/COUNT | `limit` 与 `offset` |
| 过滤 | Filter Encoding | CQL2（Part 3） |
| 错误响应 | ServiceExceptionReport | Problem Details（JSON） |
| 坐标系 | `SRSNAME=EPSG:4326` | CRS URI，如 `.../EPSG/0/4326` |

新旧接口会长期并存。OGC API 适合新系统与 Web 前端；既有系统、桌面 GIS 与部分行业规范仍依赖 WFS/WMS。选型时不能只按“新不新”判断，要看客户端生态与对方系统支持。

## 6. OGC 与 ISO 的关系

很多标准由 OGC 与 ISO TC 211 联合发布，工程引用时两套编号都应写明：

| OGC 标准 | ISO 编号 | 内容 |
|----------|----------|------|
| GML 3.2.1 | ISO 19136 | 地理标记语言 |
| WMS 1.3.0 | ISO 19128 | Web 地图服务 |
| WFS 2.0 | ISO 19142 | Web 要素服务 |
| WCS 2.0.1 | 基于 ISO 19123 覆盖模型 | Web 覆盖服务 |

ISO 侧还规定了大量基础模型：ISO 19115 元数据、ISO 19139 元数据 XML 编码、ISO 19162 坐标系 WKT2。OGC 标准通过引用这些模型描述元数据、坐标系与质量信息，所以“一个 EPSG 编号”背后至少涉及注册表、WKT 表达和轴序约定三层内容。

剖面（Profile）是对通用标准的约束子集：行业或国家剖面会限定必选要素、必选操作和编码格式，使不同厂商的实现可以互操作。看到“符合某剖面”时，要问清剖面的名称与版本，而不是只看它基于哪个通用标准。

## 7. 标准在工程中的位置

标准不是孤立存在的文档，它贯穿数据、服务、客户端与验证四个环节：

| 环节 | 常用工具 | 涉及标准 |
|------|----------|----------|
| 数据组织 | PostGIS、GDAL/OGR、QGIS | GeoPackage、GML、GeoTIFF |
| 服务发布 | GeoServer、MapServer、QGIS Server | WMS、WFS、WCS、WMTS、WPS |
| 客户端调用 | OpenLayers、Leaflet、Cesium | WMS、WFS、WMTS、OGC API、3D Tiles |
| 元数据检索 | GeoNetwork、pycsw | CSW、ISO 19115/19139 |
| 一致性验证 | OGC TEAM Engine、厂商测试套件 | 各标准的抽象测试套件（ATS） |

每个实现标准都附带抽象测试套件，把“符合标准”拆成可执行的断言。发布服务的合理顺序是：

| 步骤 | 检查内容 |
|------|----------|
| 1. 数据准备 | 坐标系、几何有效性、属性完整性 |
| 2. 服务配置 | 图层名、样式、坐标顺序、输出格式 |
| 3. 能力回读 | 读取 Capabilities 或 OpenAPI，确认实际暴露的能力 |
| 4. 一致性测试 | 跑官方或厂商测试套件，记录通过的一致性类 |
| 5. 客户端联调 | 用目标客户端真实请求，核对范围、属性与轴序 |
| 6. 版本留档 | 记录标准名、版本、剖面与一致性类，便于后续验收 |

## 8. 选型与组合

| 场景 | 首选 | 备选 | 说明 |
|------|------|------|------|
| 网页底图 | WMTS | OGC API Tiles | 预切瓦片，性能稳定 |
| 动态专题地图 | WMS | OGC API Maps | 按请求渲染，样式在服务端 |
| 要素查询 | OGC API Features | WFS 2.0 | 新系统优先 REST/JSON |
| 要素编辑入库 | WFS 2.0 Transaction | 专用 REST 接口 | 需评估事务、锁与权限 |
| 栅格原始值获取 | WCS 2.0.1 | OGC API Coverages | 强调按范围、波段、重采样取值 |
| 在线处理分析 | OGC API Processes | WPS 2.0 | 异步作业与结果下载 |
| 数据成果交付 | GeoPackage | GML | 单文件、要素与瓦片一体 |
| 三维城市模型 | CityGML 3.0 | 3D Tiles | 前者重语义，后者重渲染 |
| 元数据检索 | CSW 2.0.2 | OGC API Records | 存量系统以 CSW 为主 |

几个组合的实践经验：

**底图发布**用 WMTS 或 OGC API Tiles，服务端预先切片并配置缓存；叠加的专题图层再用 WMS 或 Maps，避免每次缩放都重绘全量数据。瓦片矩阵集必须与客户端底图一致，否则会出现层级错位。

**要素共享**新系统用 OGC API Features，直接拿 GeoJSON 进前端；既有系统继续用 WFS 2.0，迁移时重点核对 `TYPENAMES`、`COUNT` 与坐标系参数。要素编辑优先选支持事务与锁的实现，并在应用层做权限校验，不能只依赖服务端。

**栅格获取**用 WCS 或 Coverages 做子集裁剪，只取需要的窗口与波段；公开底图类影像直接用 COG，让客户端按范围请求，不必为一次裁剪部署完整服务。

**三维交付**常用 CityGML 保存语义模型，再转换成 3D Tiles 发布，兼顾分析与渲染；反过来从 3D Tiles 还原语义模型会丢失属性与拓扑，转换方向要提前确定。

## 9. 对接实战

### 9.1 版本协商

| 标准 | 协商方式 | 失败表现 |
|------|----------|----------|
| WMS | `VERSION` 参数 | 返回最高支持版本或异常报告 |
| WFS 2.0 | `ACCEPTVERSIONS` | 返回异常报告 |
| 通用 OWS | `AcceptVersions` | 返回异常报告 |
| OGC API | `/conformance` 与 OpenAPI | 能力缺失时返回 4xx |

“先读能力文档，再发业务请求”是必须执行的顺序。能力文档里能看到图层名、支持格式、坐标系和操作列表，绕过它直接猜参数，出错后很难判断是版本问题还是配置问题。

### 9.2 坐标与轴序

| 场景 | 坐标顺序 | 说明 |
|------|----------|------|
| WMS 1.1.1 `EPSG:4326` | 经度、纬度 | BBOX 顺序同 |
| WMS 1.3.0 `EPSG:4326` | 纬度、经度 | BBOX 顺序随 CRS |
| WMS 1.3.0 `CRS:84` | 经度、纬度 | 想保持经度在前时用它 |
| WFS 2.0 | 按 CRS 定义 | `EPSG:4326` 为纬度、经度 |
| GeoJSON / OGC API 默认 | 经度、纬度 | 默认 CRS84 |
| OGC API Part 2 CRS URI | 按 CRS 定义 | 换用 EPSG:4326 时轴序会翻转 |
| KML | 经度、纬度、高程 | 固定顺序 |

坐标顺序错误不会报语法错，只会让结果“偏移到别处”。验收时用已知点回查，比看返回码可靠。

### 9.3 异常与错误

| 风格 | 错误格式 | 排查入口 |
|------|----------|----------|
| WMS/WFS/WCS | `ServiceExceptionReport` / `ows:ExceptionReport` | XML 中的 `ExceptionText` |
| OGC API | Problem Details（JSON） | `type`、`title`、`detail` 字段 |
| REST 边缘情况 | HTTP 4xx/5xx | 状态码 + 响应体 |
| 处理服务 | 作业状态与日志 | 作业标识查询 |

### 9.4 常见症状定位

| 症状 | 常见原因 | 排查方法 |
|------|----------|----------|
| 图片范围整体错位 | WMS 1.3 轴序、CRS 写错 | 用 `CRS:84` 重试，核对已知点 |
| 图层空白或 404 | 图层名与能力文档不符 | 读 Capabilities 的 Layer 清单 |
| WFS 返回空要素 | 命名空间前缀、`TYPENAMES` 拼错 | `DescribeFeatureType` 核对 |
| 分页重复或丢要素 | 未排序的 offset 分页 | 加稳定排序字段，固定筛选条件 |
| 时间过滤无效 | 字段名、时区或格式不一致 | 查 queryables，统一 UTC |
| 面积、长度偏大 | 在 Web 墨卡托上直接量算 | 投影到等积或本地坐标系统 |
| 坐标偏移数百米 | 基准、带号或轴序错误 | 已知点对照，检查 EPSG 与带号 |
| 中文乱码 | 编码声明缺失 | 统一 UTF-8，检查 XML 声明 |

### 9.5 对接检查清单

| 检查项 | 合格标准 |
|--------|----------|
| 标准与版本 | 明确到主次版本号与文档编号 |
| 能力文档 | Capabilities 或 OpenAPI 可完整读取 |
| 图层与命名空间 | 名称、前缀与文档一致 |
| 坐标系 | CRS 标识、轴序、单位一致 |
| 一致性类 | 所需能力在声明范围内 |
| 分页与上限 | 最大返回数、分页参数明确 |
| 事务与权限 | 写入方式、锁机制、认证角色明确 |
| 时间字段 | 名称、格式、时区统一 |
| 错误格式 | 能解析标准异常或 Problem Details |
| 合规验证 | 有测试记录或对照请求证据 |

## 10. 小结

OGC 标准可以按三层理解：抽象规范回答“空间数据是什么”，实现标准回答“接口与编码长什么样”，OGC API 回答“在 Web 上怎样用 REST 和 JSON 表达”。数据编码、服务接口、Web API 是三套工具，解决的是不同环节的问题。

工程上最有效的做法是把“支持 OGC”拆成四个具体问题：哪个标准、哪个版本、哪些一致性类、坐标与分页约定是什么。这四项确认清楚，大部分对接问题在写第一行代码之前就能排除。
