# 竹森達也 / Tatsuya Takemori — 設計と制作の進め方

更新：2027年1月1日

## 試作の経験を次の仕事に生かす

竹森達也は学生時代、舞台用ロボット[Mimebot](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-129)の大型化を目指し、直径1mの球体ディスプレイの試作に取り組んだ。そこで球面のつくり方を工夫した経験が、数年後、直径75mmの小さな灯体の設計に生きた。

竹森が立案した球状照明[PixOrb](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-64)では、80面体で球面を近似し、シェードを通して光の模様がどう見えるかを試した。組み立て用の治具と手順を整え、製造会社とともに量産した。この照明はSHIBUYA SKYの常設設備「NEBULA」に採用された。

ロボットの研究をしていた頃から、竹森は新しい道具や手法に出会うと、自分の制作で試してきた。いまは調査やプログラムの作成をAIと進め、以前なら手間がかかって試しづらかった案も、企画の早い段階で比べられる。自分の手で試せることが増え、構想から試作まで引き受けられる仕事の幅も広がっている。

たとえば、装置の動きをもっと滑らかにしたいとき、部品をつくり直す前に、いくつかの制御方法を実機で比べてみる。制御の工夫でどこまで変わるか、機構のどこに手を入れると効果があるか。そうした判断に、機構・回路・ソフトウェアを自分で設計してきた経験が生きる。[設計の考え方](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-13)

### 灯具「glyphline192」の制作

岸裕真との共作《Botanical Intelligence: Moon Edition》では、岸が開発した「植物知性（BI）」が生成する言葉を、月に向かって昇る光の文字で表した。[作品解説とクレジット（Abstract Engine）](https://abstractengine.com/work/botanical-intelligence-moon-edition/)

竹森はアルファベットを線の組み合わせで表す14セグメントLEDを選び、縦に192桁並べた。約2mの灯具「glyphline192」の回路と支持構造を設計し、文字の明るさを一桁ずつ変えられるようにした。回路設計にはKiCad、機構設計にはAutodesk Inventor、表示を制御するファームウェアの制作にはCodexを使った。

試作機を立ててみると、上下で固定したアクリルパイプがしなって揺れた。そこで、中央にも外側から支えを加えた。

[灯具の設計と試作の記録](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-27) ・ [竹森達也の制作メモ](https://x.com/rbbtake/status/2110627836365271482)

### 調査からチームでの判断まで

調査した事例は出典と一緒に残し、打ち合わせで決まったことと、次に試して決めることを分けてチームで共有する。調査やプロジェクト管理の手順も、制作に集中できるように工夫している。

照明ならシェードの一部だけをつくって光の広がりを見る。動く装置なら必要な力や速度を測る。企画者や作家と一緒に、次の判断に必要なところから試す。[企画の段階で試すこと](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-12) ・ [共同制作での関わり方](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-20) ・ [相談できること](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-23)

## 手段を先に決めず、問題を分けて考える

回路をつくる、機構を足す、ソフトウェアを書くといった手段を、最初から固定しないことを大事にしている。問題を要素に分け、条件や構成を変えることで簡単にできないかを考える。機構の工夫、回路、既製品の利用、ソフトウェアだけで完結する方法を並べ、実現したいことに合う方法を探す。

たとえば、装置の動きが遅いとき、モーターの性能だけが変更点とは限らない。動かすデータの形や順序、作業の分け方によって、装置に要求する動きそのものを変えられる場合がある。描画・加工装置の開発では、機械側の調整に加え、データの処理や手順を扱う仕事にも関わってきた。

2023年の切断試験では、カッター内部のばねを外し、必要な押力を減らす調整を行っている。大きな出力の機構へ変更する以外にも、道具側の条件を変える方法がある。

本人の言葉でいう、問題をなるべく簡単にしてから、その簡単な問題を解くという考え方は、こうした選択に関係する。そこで得られた余裕を、仕上がりや遊びのために使いたいとしている。[試作の経験を次の仕事に生かす](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-21)

## 共同制作での関わり方

自身の企画として制作するLaser Ropes、共同作家として参加するChoreographed ParallaxやBotanical Intelligence: Moon Edition、テクニカルディレクションやハードウェアエンジニアリングを担う平行森林など、作品への関わり方は異なる。[Laser Ropes](https://macc.bunka.go.jp/4018/)、[Choreographed Parallax](https://abstractengine.com/work/shadwup-choreographed-parallax/)、[Moon Edition](https://abstractengine.com/work/botanical-intelligence-moon-edition/)、[平行森林](https://abstractengine.com/work/parallel-forests/)

共同制作では、素材や加工、映像、演出などの専門家と、動かせない条件、試作で決める部分、判断する時期を共有する。試作から分かったことを企画側へ戻し、表現や仕様を一緒に調整する。

## 相談できること

竹森達也は、ここに掲載した作品とは異なる分野の仕事も歓迎している。舞台で見せたい一瞬や、実験で確かめたい動き、試してみたい技術があれば、そこから一緒に実現方法を探る。

- **実現方法がまだ決まっていない企画。** つくりたい体験やテーマを起点に、事例の調査、方法の比較、試作を行う。最初から機構や回路の仕様が完成している必要はない。
- **新しい動きや見え方を探る演出。** たとえば、物がひとりでに動くように見せたいとき、物自体を動かす方法と、表面の光や影を動かす方法を比べる。[動きと見え方の制作例](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-15)
- **アーティストや演出家との共同制作。** 表現の意図を聞き、実際の仕組みを提案・実装する。共同作家としての参加か、技術開発としての参加かは案件によって異なる。
- **研究手法や試作品を、実際に使う装置へ移す開発。** シミュレーション、実機、搭載計算機、会場条件の違いを整理し、必要な検証を行う。
- **機構・回路・ソフトウェアにまたがる装置。** どこを変えると全体が成立するかを検討し、必要に応じて専門家や製造会社と協働する。[ロボットの試作から照明の開発へ](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-21)
- **量産や常設展示に向けた設計。** 一台の試作から、複数台の製作や設置、運用、保守、担当者への引き継ぎまでを考える。[製造・設置・保守の例](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-18)
- **制作に集中するための環境づくり。** 調査やタスク管理、情報共有の方法を、制作チームの仕事の進め方に合わせて組み立てる。

企画段階の技術相談だけでも受け付けている。設計・製作から会場での設置や運用まで、継続して関わることもできる。[仕事の相談・連絡先](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-25)

[詳細プロフィールと制作記録](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/)
