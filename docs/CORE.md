# 从原面到方笔 · Core guide

## 1　准备源数据

把绑定姿态下的三角网格整理成扁平数组。`P` 每三个数是一个 XYZ 位置，`F` 每三个数是一张原面的顶点索引，`M` 每面一个材质标识。原面、顶点、源线都从 0 编号，表面单元 ID 从 1 开始。固定顶点顺序和绕向。不要因空间重合就焊接接缝或薄层。

用同一把模型空间的尺子 `g > 0` 表示一粒的长度。例如想让一条长边容纳约 20 粒，可先试边长除以 20。先看静止状态下的轮廓和小面，再慢转检查。改变 `g` 需重建绑定，改变输出分辨率无需重建。

## 2　像素表达单元

`bindSurface(mesh, g)` 只读绑定姿态。按几何共边和材质分组，以面积加权协方差估计局部主方向。细长组的长轴对基准方向作有限修正。选取与面法线绝对点积最大的坐标轴作为法向标签，其余两轴作为裁切方向。正负朝向分开编号。

设组中心为 C，局部裁切轴为 A、B，源三角形顶点为 P₀、P₁、P₂。裁片顶点用二元重心坐标保存。

```text
P(u,v) = (1-u-v)P₀ + uP₁ + vP₂
x = dot(P-C, A) / g       y = dot(P-C, B) / g
i ≤ x ≤ i+1               j ≤ y ≤ j+1
```

从重心三角形 (0,0)、(1,0)、(0,1) 开始，对两轴依次按网格平面裁切。过平面时，带符号距离 d₀、d₁ 给出交点比例 d₀/(d₀−d₁)。重心多边形的鞋带和乘原面面积即为实际支撑面积，因为完整重心三角形的鞋带和等于 1。

**归并与邻接**分两步。面内以共段匹配。原边按实际顶点索引建键，将两侧裁片换算到同一条边的参数区间。方向相反且重叠长度超过容差，才算跨面接触。接触且同材质、同图表、同格时用并查集归并，其余接触记录双向邻接。单点相遇不算共边。分组时的几何位置近似不会单独产生跨缝归并。

- `plan.members` 保存 `{id,f,poly,ij,area}` 等。每片仅属于一张源面 f。`poly` 中每点为 [u,v]。
- `plan.units[id-1]` 保存总面积、邻居、中心、几何特征和最大裁片的面积重心 `anchor`。`kind` 是表面分类提示，不会自动画线。`identity` 是复查摘要，运行时使用绑定内的 `id`。重排输入或重新绑定可能改变编号。
- `plan.coverage` 是各有效原面的最大相对面积误差。单次切片跨越超过 400 格会报错。坐标尺度极端、退化面或不一致绕向都应在导入时检查。
- `plan.lookup(f,[u,v])` 查询该原面内的格子。格线上优先正向格，缺失时检查紧邻负向格。无有效归属返回 `null`。
- `readColors(plan,sample,normals?)` 修改颜色字段。回调 `sample(f,[1-u-v,u,v],material)` 每次返回独立的 RGBA 数组，建议统一色彩空间、范围 0 到 1。可插值顶点色或调用自己的材质采样器。对每个扇形三角形取三点，按面积加权求 `mean`，再从真实样点选 RGB 距均值最近的 `representative`。可选法线数组与 P 同布局，缺省使用面法线。
- `surfaceTriangles(plan,positions)` 逐项产出 `{id,f,vertices}`。每个顶点含 `point` 和 `bary`。形变只更新同拓扑的 XYZ，用原重心坐标还原位置。未提供蒙皮或形变求解器。

## 3　独立三渲二与像素形状单元

`bindLines(mesh,lines,g)` 接收固定的逻辑线段列表。每段由调用方在绑定时给定，下列对象字段足以接入。

| 字段 | 约定 |
| --- | --- |
| `a,b` | 源顶点索引。沿面路径可把三角形结点追加到 P，并由宿主逐帧更新。 |
| `axis,N` | 固定站轴 0 或 1 和正整数分站数。可按绑定姿态的主方向与弧长先定好，禁止按每帧屏幕长度重算。 |
| `links` | 允许相接的线段索引。必须互指且共享同一源顶点。一个端口最多有一个配对。 |
| `faces` | 宿主原面列表，求遮挡时跳过。只列真实支撑面。 |
| `mode` | `fixed` 为指定线，`silhouette` 为开边或相邻两面投影绕向相反的轮廓，`paint` 为沿面结点段。 |
| `rgb` | 透传给宿主的线色，可省略。 |

每条线有两个半边端口。先从开放端遍历，再走闭环。反向遍历只翻转路径内的站号。`tracks` 保存路径和总站数。若两段各自可见至共端且长度足够，D39 只留一份共享端盖。遮挡产生的内部断点不加端盖。

`drawLines(binding,positions,{diameter,epsilon,depthBias,refinement})` 的位置是当前正交视图中未经缩放的 XYZ，仍用模型单位，较大的 Z 更靠近观察者。函数内部除以 g。必填的统一笔径 D、遮挡容差及深度偏移均以粒为单位。默认容差为 1e-8，偏移为 0，细分倍率为 1。

**遮挡验算**将线段两端换算到每张候选三角形的投影重心坐标。三项重心权重与面线深度差在直线参数上都为一次函数。求三项非负且面在前方的公共区间，从 [0,1] 中扣掉。保留的 [lo,hi] 与固定站 [k/N,(k+1)/N] 相交。只在同一个可见区间内登记前驱。

**方笔阶梯**用完整当前源段决定相位。令 U、V 为投影增量绝对值的长、短轴，r 为半径。固定站轴与当前绘制长轴职责不同。U 为零时跳过，V 为零时直接提交直段。

```text
r = D / 2
pitch = min(1, D × (1 + 0.70 × V/U))
h₀ = 0                  hₖ = min(k × pitch, V)
mid = (hₖ₋₁ + hₖ) × U / (2V)
reach = r × (hₖ − hₖ₋₁) / pitch
```

平台保持笔径，转折在 mid 两侧各占 reach，末级按剩余高度缩短。再裁到 [lo·U,hi·U]，短轴也受可见段包络限制。按三维段长细分矩形时保持两条横向边界。提高 `refinement` 可增加深度与支撑检查密度，不改变阶梯步幅。

- `runsByEdge[i]` 是扁平可见区间序列。极短相切残段可出现在此表中，但不发笔。
- `stations` 记录可见站片的源线、路径、站号、固定轴和参数范围。一个站可被遮挡分开。
- `rectangles` 中 `l,r` 是有方向的长轴端点，`b,t` 为短轴下上界。`vert` 为真时长轴是 Y。`za,zb` 对应两端深度。坐标均以粒计，绘制到模型空间需乘 g。`i,pathId,station,anchor` 可回查源线与着色站。
- 主线以细片中点选站。沿面线按站界继续拆分。只有完整可见的沿面段允许补一跳 `support`，须同材质、反向索引共边、笔形实际跨边、无投影折回且法线足够连续。支撑面列表不授予穿透前景的权利。

## 4　宿主深度、光影与制作顺序

1. 先关光影看单元 ID 和中性色，检查跨缝误并、缺面、细小部件及色边。调整粒度后重新绑定，再决定哪些轮廓、折痕和装饰线需要独立表达。
2. 只在有源拓扑依据时连线。窄间隙先看宿主面与可见区间，再调统一笔径。小角度慢转、正反方向和遮挡前后都要看。提高深度细分无法修复选错的源线。
3. 宿主把表面三角形和方笔放进同一视图与深度约定，逐片元检验真实几何。中心线可见不能保证整块方笔都可见。透明材质与双面策略需单独处理。
4. 最后从单元代表色、当前法线和站锚点计算明暗，可先试少量明暗档位。移动光源时复查同一 ID。光影只影响表现，不能反过来生成单位。

## Integration notes

Use flat position, triangle and per-face material arrays `P,F,M` with zero-based references. Bind once in the rest pose. Unit IDs start at one. Clipped vertices store [u,v] and the colour callback receives all three barycentric weights. `plan.lookup` is local to a source face. Supply current positions in the same order when deforming the mesh.

Each line needs endpoint indices `a,b`, fixed `axis` (0 or 1) and count `N`. Give reciprocal `links` and list true owner triangles in `faces`. Select `fixed`, `silhouette` or `paint`. For paint, provide one straight source span per knot pair. Orthographic view coordinates stay in model units with +Z toward the viewer. A single `diameter` applies to all lines. Output rectangles use grain units. Multiply by g before combining with the surface. With `vert` set, `l,r` run along Y and `b,t` along X. Interpolate depth from `za` to `zb`. Test the entire footprint against scene depth in the host. Turn on lighting after checking seams, station identity and occlusion.
