# 源码迁移与候选清单 · Source map and inventory

以下按研究模块名追踪来源。候选只依赖本目录。源码采用可读的 JavaScript 模块，未打包研究运行时、模型数据、预计算结果或外部库。

## 表面

| 研究模块 | 候选中的处理 |
| --- | --- |
| R2 `HBPrism.js`、`geometry.js` | 提取面积协方差、特征分解、`materialKey`、重心插值、面积和半平面裁切。 |
| `whole-birth.js` | 保留 `hwParts`、`hwFrame`、`hwSlices`、`hwDigest` 及生成、共边区间、并查集、面积与锚点路径。`generateWholePlan` 改为 `bindSurface`。删去身体分区、特殊材质策略和内容判别。 |
| `hwTexelReadout` | 三点求积、统计与代表样点进入 `readColors`。新增调用方采样接口和缺省几何法线。移除资源读取与特定着色分支。 |
| `generate.cjs` | 取统一两轴物理步长和逐面坐标寻址。调用方直接传有效粒度。扇形展开改用 `surfaceTriangles`，保留浮点重心坐标。逐面稀疏映射代替定宽二进制打包。 |
| `pack_fine.py` | 参考其面积、归属和共边验证目标。一次处理所有材质，直接在裁片上计算跨材质接触。未移植分批导出、压缩和空槽最近邻填补。编号不兼容旧包。 |

## 形状

| 研究模块 | 候选中的处理 |
| --- | --- |
| `contour-paths.jsfrag` | 提取互指端口、`tracePaths23`、固定方向和站序、投影正反面判定。适配器接收已选线段和连接。略去自动候选筛选、区域分支、动态扇区配对和调色。 |
| W15 物理分站、`source-stations.jsfrag`、`ordered-stations.jsfrag` | 固定轴、N、区间交集、前驱和端口登记。宿主传当前视图位置，替代内部相机与数据装载。 |
| `pen.js` | 提取端口表示与统一尺寸入口，改成一个显式直径。未附角色笔重表。可见笔形走 D39 路径，旧版站身拼接器不进入输出。 |
| `visible-intervals.jsfrag` | 保留投影重心半空间与线面深度区间相减。线性遍历替代空间树。跳过传入的宿主面，取消材料例外。 |
| D39 `build.py`、`body.c`、`sweep.c`、D36 `sweep.js` | 按实际构建关系抽取脚本分支的端盖、阶梯、矩形细分和深度插值。主线使用细片中点选站。省去原生并行执行、预计算表和绘制缓冲区。 |
| D39 `route.js`、`carrier.js` | 沿面结点段共用方笔。保留站界拆分与一跳支撑验算。简化为每段本地等参数站和显式宿主面，不恢复原跨结点站表。 |

## 核验范围

隔离阶段使用程序构造的几何进行独立验证，8 项检查通过，仅用于本地核验，不随发布包分发。

隔离时另用相同合成输入与研究源码在内存中对照。统一步长的 15 组曲面共 1,028 个单元，裁片、摘要、锚点、邻接、常量材质均色和法线一致。128 个独立可见区间共 2,574 个细片，与 D39 脚本分支的矩形边界、轴向、参数和深度一致。此对照需要研究源码，未作为独立测试分发。它不覆盖自动选线、复杂连接、完整着色和原生后端。

仍需验证面部细节、快速形变、薄层与极细轮廓的时序稳定性。线段对面遍历的代价随两者数量的乘积增长。大模型内存、实际帧率与引擎逐片元深度未测。SFR 属于更早的独立研究方案。公开源码采用 MIT 许可证。

## 全部文件 · Complete inventory

| 文件 | 内容 |
| --- | --- |
| `README.md` | 中英文技术概览 / Overview |
| `docs/CORE.md` | 算式、接入与美术流程 / Equations and integration |
| `docs/MIGRATION.md` | 迁移边界与本清单 / Provenance and limitations |
| `src/surface.mjs` | 表面生成、查询、颜色和形变 / Surface binding and readout |
| `src/shape.mjs` | 逻辑路径、物理站和提交 / Tracks and stations |
| `src/pen.mjs` | D39 方笔 / Square brush |
| `src/visibility.mjs` | 深度区间和支撑 / Visibility and carriers |

The surface port retains R2 clipping and contact tests with a uniform physical step. It uses one pass across materials and a sparse face lookup. The line port combines fixed source paths and stations with the D39 JavaScript brush. It replaces asset loading, regional decisions, precomputed tables and accelerated traversal with explicit inputs and a linear triangle scan. The host supplies source selection, knot positions, depth rendering and lighting. The local verification covers geometry only; test assets are not included. No full renderer, native execution path or performance benchmark is included.
