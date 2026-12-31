# HiBit · 模型内生像素渲染
**Model-Bound Pixel Rendering** · [English](#english)

本项目的核心算法源码采用 [MIT 许可证](LICENSE)。

![HiBit：原始模型到模型内生像素渲染](docs/images/cover-zh.png)

## 研究报告 · Research report

- [互动研究报告 / Interactive research report](https://ycz15262746.github.io/HiBit/research/)
- [中文全文 / Full Chinese report](docs/research/HiBit_Research_ZH.md)
- [第二期技术研究 / Technical breakdown](https://youtu.be/WQrXA4bj5iE)
- [第一期效果演示 / Rendering demonstration](https://youtu.be/6ABSeHTr534)
## 实际渲染效果

下图来自本地交互式观察台的真实渲染，并非预渲染或全屏像素滤镜。左为原始三维模型，右为 HiBit 处理效果；同一模型、姿态、视角及光照。

![同视角脸部对比](docs/images/comparison-face.png)

![同视角全身对比](docs/images/comparison-body.png)

三月七仅作为本地研究演示角色，角色及原模型相关权利归原权利人所有。图片仅用于展示渲染研究效果，角色资产不随本仓库分发；MIT 许可适用于本项目的算法源码。

HiBit 先在模型上定义“哪一块是同一个像素”和“哪一段属于同一条线”。转动视角时，遮挡、投影和可见阶梯可以变化，表面单元及逻辑笔站仍能追溯到原模型。整个流程不对成图做全屏像素化重采样。

- **像素表达单元**将原三角面按局部物理网格裁切，通过真实接触归并，保存固定 ID、重心坐标、邻接与颜色证据。
- **像素形状单元**独立承担三渲二的轮廓和沿面线。固定源边、连接与分站定义身份。D39 方笔控制可见阶梯，细分另管支撑和深度。

建议按 [制作与接口](docs/CORE.md) 接入。先准备源数据，生成表面单元，再独立绑定形状单元，交给宿主做真三维深度测试，最后处理光影。[迁移与文件清单](docs/MIGRATION.md) 标明了复用和简化的部分。

本仓库仅提供模型内生像素渲染的核心算法、技术说明与效果截图，不含演示角色的模型文件、原始或转换后模型、贴图、角色特调参数及完整运行环境。

## 现阶段的局限

- 像素单元依附于模型，但复杂遮挡、细长轮廓以及骨骼和表情形变仍需要进一步打磨；目前的演示中仍可能出现局部线条不贴合、跳边或断裂。
- 像素感不仅来自算法，也取决于原始模型的设计、UV、色域、颗粒尺度和光影。不同模型、部位和美术需求仍需要有针对性的调整，不能指望一套通用规则自动做到理想效果。
- 当前原型在浏览器中验证，尚未在 Godot、Unity、Unreal 等专业游戏引擎中完成性能与画质验证；渲染效率、缓存、动态光照和遮挡仍有优化空间。

## 作者寄语

我一直希望在保留真实三维模型、自由视角、动画和光影的同时，找到一种能够表达像素画美感的方式。对我而言，这次研究最重要的成果是将像素感的来源拆分为像素表达单元和像素形状单元，并让它们从模型本身产生。

我并不是专业的图形学开发者，美术与建模方面的能力也很有限。这次研究借助 AI 完成了许多实现和验证工作，我目前能为大家提供的，可能也就是这两个核心算法、一些思路和实践经验。它还不够完善，我也不知道这套方法在专业游戏引擎中能发挥到什么程度，但我认为它的可塑性很强。如果反过来为这套方法专门设计模型，再结合颗粒度、光照和不同的美术需求，也许能得到更好的效果。

欢迎大家在遵循 MIT 许可证的前提下自由使用、修改、拓展、移植或重新设计这套技术。无论是把它应用到自己的项目中，还是继续完善其中不足的部分，我都很期待。希望这次的研究能给像素艺术和实时渲染的创作者带来一些新的参考和启发。

此前的探索：[Surface Fleck Rendering](https://github.com/ycz15262746/Surface-Fleck-Rendering)。

## English

The core algorithm source is released under the [MIT License](LICENSE).

![HiBit: model transformation and the source of pixel aesthetics](docs/images/cover-en.png)

The comparison images above are actual renders captured from the local interactive viewer, using the same model, pose, view and lighting. The character is used only to illustrate the research; all rights to the character and original model remain with their respective owners. Character assets are not distributed, and the MIT license applies to the algorithm source.

HiBit binds surface cells and line stations to a model before rendering. The camera changes projection and visibility. Cell ownership and logical station addresses stay attached to the source. There is no full-frame resampling pass.

1. Provide a consistently wound indexed triangle mesh and a positive grain in model units.
2. `bindSurface` clips triangles in local charts. `readColors` samples the model after binding. `surfaceTriangles` reconstructs each piece from the current vertex positions.
3. `bindLines` registers authored spans and reciprocal links. `drawLines` clips their visible intervals and emits stepped square-brush rectangles in grain units. The host supplies the fixed axes, counts and eligible edges.
4. Draw the triangles and ink with real depth testing, then shade from unit or station attributes. The host owns the renderer and lighting.

See [interfaces and equations](docs/CORE.md) and [source mapping and inventory](docs/MIGRATION.md).

This is a research core. It requires mesh preparation, line selection and host integration. Facial detail, difficult deformations, thin silhouettes and performance remain open research areas. SFR was an earlier, separate approach.

Only the core algorithms, technical notes and illustrative screenshots are distributed. No original or converted character model, texture, character-specific tuning data, or complete runtime is included.

### Current limitations

- Complex occlusion, thin contours and animation or expression deformation still require refinement; local line misalignment, popping or discontinuities can occur in the current prototype.
- Artistic results depend on model design, UVs, color regions, pixel grain and lighting. Different models and regions may need specific adjustments; a universal rule does not automatically produce the desired art.
- The prototype has been tested in a browser, not yet validated for quality and performance in production game engines such as Godot, Unity or Unreal. Rendering efficiency, caching, dynamic illumination and occlusion remain areas for improvement.

### A note from the author

I have always wanted to find a way to express the beauty of pixel art while retaining real 3D models, free camera movement, animation and lighting. For me, the most important result of this research is the two sources of pixel aesthetics: pixel expression units and pixel shape units, both generated from the model itself.

I am not a professional graphics developer, and my skills in art and 3D modeling are limited. Much of the implementation and validation was made possible with AI assistance. For now, my contribution is these two core algorithms, the ideas behind them and the experience gained along the way. I do not yet know how well this technique will perform in professional game engines, but I believe it has considerable room for creative development. Models specifically designed for this approach, together with different grain sizes, lighting and art direction, may produce even better results.

Please feel free to use, modify, extend, port or redesign the technique under the MIT license. I would be delighted to see it used in other projects and improved by others. I hope this research offers a useful starting point and some inspiration to pixel artists and real-time rendering creators.

Earlier research: [Surface Fleck Rendering](https://github.com/ycz15262746/Surface-Fleck-Rendering).
