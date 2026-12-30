# HiBit · 模型内生像素渲染
**Model-Bound Pixel Rendering** · [English](#english)

本项目的核心算法源码采用 [MIT 许可证](LICENSE)。

HiBit 先在模型上定义“哪一块是同一个像素”和“哪一段属于同一条线”。转动视角时，遮挡、投影和可见阶梯可以变化，表面单元及逻辑笔站仍能追溯到原模型。整个流程不对成图做全屏像素化重采样。

- **像素表达单元**将原三角面按局部物理网格裁切，通过真实接触归并，保存固定 ID、重心坐标、邻接与颜色证据。
- **像素形状单元**独立承担三渲二的轮廓和沿面线。固定源边、连接与分站定义身份。D39 方笔控制可见阶梯，细分另管支撑和深度。

建议按 [制作与接口](docs/CORE.md) 接入。先准备源数据，生成表面单元，再独立绑定形状单元，交给宿主做真三维深度测试，最后处理光影。[迁移与文件清单](docs/MIGRATION.md) 标明了复用和简化的部分。

本仓库仅包含模型内生像素渲染的核心算法与技术说明，不含演示角色、原始或转换后模型、贴图、角色特调参数及完整运行环境。

## English

The core algorithm source is released under the [MIT License](LICENSE).

HiBit binds surface cells and line stations to a model before rendering. The camera changes projection and visibility. Cell ownership and logical station addresses stay attached to the source. There is no full-frame resampling pass.

1. Provide a consistently wound indexed triangle mesh and a positive grain in model units.
2. `bindSurface` clips triangles in local charts. `readColors` samples the model after binding. `surfaceTriangles` reconstructs each piece from the current vertex positions.
3. `bindLines` registers authored spans and reciprocal links. `drawLines` clips their visible intervals and emits stepped square-brush rectangles in grain units. The host supplies the fixed axes, counts and eligible edges.
4. Draw the triangles and ink with real depth testing, then shade from unit or station attributes. The host owns the renderer and lighting.

See [interfaces and equations](docs/CORE.md) and [source mapping and inventory](docs/MIGRATION.md).

This is a research core. It requires mesh preparation, line selection and host integration. Facial detail, difficult deformations, thin silhouettes and performance remain open research areas. SFR was an earlier, separate approach.

Only the core algorithms and technical notes are distributed. No demonstration character, original or converted model, texture, character-specific tuning data, or complete runtime is included.
