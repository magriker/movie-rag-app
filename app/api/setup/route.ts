import { createClient } from '@supabase/supabase-js';
import { openai } from '@ai-sdk/openai';
import { embed } from 'ai';

// Supabaseとの接続
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET() {
  try {
    // 1. 保存したい知識リスト（サンプル）
    const items = [
      "Next.jsは、ReactベースのフルスタックWebフレームワークです。",
      "RAGは、検索（Retrieval）と生成（Generation）を組み合わせたAI手法です。",
      "Supabaseは、オープンソースのFirebase代替サービスで、Postgresを使用しています。",
      "TypeScriptは、JavaScriptに静的型付けを追加した言語です。"
    ];

    for (const text of items) {
      // 2. OpenAIを使って文章を「ベクトル（数字の羅列）」に変換
      const { embedding } = await embed({
        model: openai.embedding('text-embedding-3-small'),
        value: text,
      });

      // 3. Supabaseに保存！
      const { error } = await supabase.from('documents').insert({
        content: text,
        embedding: embedding,
      });

      if (error) throw error;
    }

    return new Response("データの保存が完了しました！");
  } catch (error) {
    console.error(error);
    return new Response("エラーが発生しました", { status: 500 });
  }
}