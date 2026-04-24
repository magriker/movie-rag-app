import { createClient } from '@supabase/supabase-js';
import { openai } from '@ai-sdk/openai';
import { embed } from 'ai';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  const tmdbToken = process.env.TMDB_TOKEN;
  const maxPages = 5; // 5ページ分（計100本）を取得
  let totalRegistered = 0;

  try {
    // 外側のループ：ページを回す
    for (let page = 1; page <= maxPages; page++) {
      const url = `https://api.themoviedb.org/3/movie/top_rated?language=ja-JP&page=${page}`;
      
      const response = await fetch(url, {
        headers: { accept: 'application/json', Authorization: `Bearer ${tmdbToken}` }
      });
      const data = await response.json();
      const movies = data.results;

      // 内側のループ：1ページ内の20件を回す
      for (const movie of movies) {
        // 重複登録を避けるため、既存の映画かチェック（エンジニアの工夫！）
        const { data: existing } = await supabase
          .from('documents')
          .select('id')
          .eq('metadata->>tmdb_id', movie.id.toString())
          .single();

        if (existing) {
          console.log(`スキップ: ${movie.title} は既に登録済みです`);
          continue;
        }

        const content = `タイトル: ${movie.title}\n公開日: ${movie.release_date}\nあらすじ: ${movie.overview}`;

        const { embedding } = await embed({
          model: openai.embedding('text-embedding-3-small'),
          value: content,
        });

        const { error } = await supabase.from('documents').insert({
          content: content,
          embedding: embedding,
          metadata: { 
            tmdb_id: movie.id, 
            vote_average: movie.vote_average,
            title: movie.title 
          }
        });

        if (!error) {
          totalRegistered++;
          console.log(`登録完了 (${totalRegistered}/100): ${movie.title}`);
        }
      }
    }

    return new Response(`合計 ${totalRegistered} 件の新着映画を学習しました！`);
  } catch (error) {
    console.error(error);
    return new Response("エラーが発生しました", { status: 500 });
  }
}