# Movie AI Concierge (RAG Implementation)

TMDB（The Movie Database）の膨大な映画データと、OpenAIの埋め込み（Embedding）モデルを組み合わせた、**自分専用の映画コンシェルジュAI**です。

単なるチャットAIではなく、実際の映画データベースから「あらすじ」や「評価」を検索して回答を生成する**RAG（Retrieval-Augmented Generation）**を実装しています。

## 🚀 主な機能

- **TMDB API 連携**: 世界最大級の映画データベースから最新・名作の映画情報を一括取得。
- **ベクトル検索 (RAG)**: OpenAI `text-embedding-3-small` を使用し、映画のあらすじをベクトル化。
- **高精度な回答**: Supabase Vector を利用し、ユーザーの好みに近い映画をセマンティック検索して提案。
- **データ・パイプライン**: 大量データをバッチ処理でSupabaseへ自動登録するAPIルートを構築。

## 🛠 使用技術

- **Frontend/Backend**: [Next.js](https://nextjs.org/) (App Router)
- **AI SDK**: [Vercel AI SDK](https://sdk.vercel.ai/docs), [OpenAI](https://openai.com/)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL / Vector Store)
- **External API**: [TMDB API](https://developer.themoviedb.org/)
- **Language**: TypeScript

## 📂 データベース構成 (Supabase)

`documents` テーブルに以下の情報を格納しています：
- `content`: 映画のタイトル・公開日・あらすじを結合したテキスト
- `embedding`: 1536次元のベクトルデータ
- `metadata`: TMDB ID、ユーザー評価（vote_average）などのメタ情報

## 🛠 セットアップ

1. リポジトリをクローンします。
2. `.env.example` を参考に `.env.local` を作成し、各種APIキーを設定します。
3. 依存関係をインストールします：
   ```bash
   npm install