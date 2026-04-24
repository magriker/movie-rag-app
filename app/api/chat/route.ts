import { openai } from '@ai-sdk/openai';
import { streamText, embed } from 'ai'; // embedを追加
import { createClient } from '@supabase/supabase-js';

// Supabaseの準備
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1].content;

    // --- 🌟 ステップ1：ユーザーの質問をベクトル化 ---
    const { embedding } = await embed({
      model: openai.embedding('text-embedding-3-small'),
      value: lastMessage,
    });

    // --- 🌟 ステップ2：Supabaseから似た知識を検索 ---
    const { data: documents } = await supabase.rpc('match_documents', {
      query_embedding: embedding,
      match_threshold: 0.5,
      match_count: 3,
    });

    const context = documents
      ?.map((doc: any) => doc.content)
      .join('\n\n') || "関連する知識は見つかりませんでした。";

    // データの整形
    const formattedMessages = messages.map((m: any) => ({
      role: m.role,
      content: typeof m.content === 'string' ? m.content : m.parts?.[0]?.text || "",
    }));

    // --- 🌟 ステップ3：AIに知識を渡して回答生成 ---
    const result = await streamText({
      model: openai('gpt-4o-mini'),
      system: `あなたは私の専属アシスタントです。
      以下の【参考資料】に基づいて回答してください。
      
      【参考資料】
      ${context}`,
      messages: formattedMessages,
    });

    // あなたが昨日成功させた「最強に安定する返し方」を維持
    return new Response(result.textStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });

  } catch (error) {
    console.error("Server Error:", error);
    return new Response("サーバーエラーが発生しました", { status: 500 });
  }
}