# 竹森達也 / Tatsuya Takemori — 設計と制作の進め方

更新：2027年1月1日

## 手段を先に決めず、問題を分けて考える

回路をつくる、機構を足す、ソフトウェアを書くといった手段を、最初から固定しないことを大事にしている。問題を要素に分け、条件や構成を変えることで簡単にできないかを考える。機構の工夫、回路、既製品の利用、ソフトウェアだけで完結する方法を並べ、実現したいことに合う方法を探す。

たとえば、装置の動きが遅いとき、モーターの性能だけが変更点とは限らない。動かすデータの形や順序、作業の分け方によって、装置に要求する動きそのものを変えられる場合がある。描画・加工装置の開発では、機械側の調整に加え、データの処理や手順を扱う仕事にも関わってきた。

2023年の切断試験では、カッター内部のばねを外し、必要な押力を減らす調整を行っている。大きな出力の機構へ変更する以外にも、道具側の条件を変える方法がある。

本人の言葉でいう、問題をなるべく簡単にしてから、その簡単な問題を解くという考え方は、こうした選択に関係する。そこで得られた余裕を、仕上がりや遊びのために使いたいとしている。[開発にAIを取り入れる理由](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-21)

## 共同制作での関わり方

自身の企画として制作するLaser Ropes、共同作家として参加するChoreographed ParallaxやBotanical Intelligence: Moon Edition、テクニカルディレクションやハードウェアエンジニアリングを担う平行森林など、作品への関わり方は異なる。[Laser Ropes](https://macc.bunka.go.jp/4018/)、[Choreographed Parallax](https://abstractengine.com/work/shadwup-choreographed-parallax/)、[Moon Edition](https://abstractengine.com/work/botanical-intelligence-moon-edition/)、[平行森林](https://abstractengine.com/work/parallel-forests/)

共同制作では、素材や加工、映像、演出などの専門家と、動かせない条件、試作で決める部分、判断する時期を共有する。試作から分かったことを企画側へ戻し、表現や仕様を一緒に調整する。

## AIの活用と、制作を続けられる環境

同じ動きをつくるにも、機構を変える方法もあれば、制御を工夫する方法もある。たとえば、プログラムを書く手間が減れば、部品をつくり直す前に、制御の案をいくつか動かして比べられる。これまで自分でやるには大変だったことも、もっと気軽に試したい。竹森達也が機構・回路・組み込み・制御の開発にAIを取り入れるのも、そうした考えからだ。[手段を先に決めず、問題を分けて考える](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-13)

### 灯具「glyphline192」の制作

岸裕真との共作《Botanical Intelligence: Moon Edition》では、岸が開発した「植物知性（BI）」が生成する言葉を、月に向かって昇る光の文字で表した。[作品解説とクレジット（Abstract Engine）](https://abstractengine.com/work/botanical-intelligence-moon-edition/)

竹森は、14セグメントLEDを縦に192桁並べた灯具「glyphline192」の回路と支持構造を設計した。表示を制御するファームウェアの制作にはCodexを使った。装置全体が意図したとおりに動くかは、各部を組み合わせて実機で確かめる。

[灯具の設計と試作の記録](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-27) ・ [竹森達也の制作メモ](https://x.com/rbbtake/status/2110627836365271482)

### 調査からチームでの判断まで

調査やプロジェクト管理にもAIを使う。参考にした事例は、あとで元の資料に戻れるように出典と一緒に残す。打ち合わせの後は、決まったことと次に確かめることを分け、チームで判断したい点を共有する。制作に集中できる環境をつくるために、情報共有の方法やチームの組み方にも関心を持っている。

たとえば、試作の前に「資料から分かること」と「実物をつくらないと分からないこと」を分けておく。照明ならシェードの一部だけをつくって光の広がりを見る。動く装置なら必要な力や速度を測る。次の判断に必要なところから試すためだ。[企画の段階で試すこと](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-12) ・ [共同制作での関わり方](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/#section-20)

[詳細プロフィールと制作記録](https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/for-ai/)
