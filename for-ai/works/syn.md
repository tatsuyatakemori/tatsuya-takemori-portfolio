# Syn : 身体感覚の新たな地平 by Rhizomatiks × ELEVENPLAY

竹森達也 / Tatsuya Takemori — 制作記録

時期：2023.10
担当：Rhizomatiks × ELEVENPLAY / ハードウェア・装置開発

RhizomatiksとELEVENPLAYによる、身体と機械が協奏する没入型パフォーマンス。竹森は立体的な影を生み出すステレオライトと波紋制御システムの開発を担当した。

## 技術・実装

ステレオライトでは、3Dメガネのシャッター信号とLEDの点灯を同期させ、左右の目に異なる影を提示する。

波紋装置は、水槽の裏に機構を設置できない条件から、表側で設置を完結させる構成とした。4本のワイヤーの張力と長さで水中の移動体の位置・変形を制御し、鉛直・水平両方向の動きから波を生む。

AR用データを解析し、波を起こす軌道と変形パターンを生成するアルゴリズムを開発した。着水位置を扱い、次の着水箇所へ波を起こしにくい形状で先回りする。映像と物理装置を同期させ、振付に合わない部分は調整した。

試作装置を振付に合わせて動かした動画を共有し、ボリュメトリック撮影時の演出検討につないだ。大学時代のワイヤ駆動マニピュレーター研究の経験を使い、会場への設置と38日間の継続稼働に対応した。

## 公開資料

- [作品紹介（Rhizomatiks）](https://rhizomatiks.com/work/syn-by-rhizomatiks-elevenplay/)
- [制作の舞台裏（Rhizomatiks）](https://rhizomatiks.com/work/behind-the-scene-syn/)

[詳細プロフィールの該当箇所](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-100) ・ [作品索引](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/llms.txt)
