// app/api/documents/route.ts
import { openai } from '@ai-sdk/openai';
import { embed } from 'ai';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const { text } = await req.json(); // 画面から送られてきたテキスト

    if (!text) {
      return new Response("テキストを入力してください", { status: 400 });
    }

    // 1. テキストをベクトル化
    const { embedding } = await embed({
      model: openai.embedding('text-embedding-3-small'),
      value: text,
    });

    // 2. Supabaseに保存
    const { error } = await supabase.from('documents').insert({
      content: text,
      embedding: embedding,
    });

    if (error) throw error;

    return new Response("保存に成功しました！", { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response("保存に失敗しました", { status: 500 });
  }
}