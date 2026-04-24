// app/admin/page.tsx
'use client';

import { useState } from 'react';

export default function AdminPage() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (res.ok) {
        alert('新しい知識を学習しました！');
        setText('');
      } else {
        alert('保存に失敗しました。');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">AIの知識を増やす（管理画面）</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          className="w-full p-2 border rounded text-black"
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="AIに教えたい知識を入力してください..."
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
        >
          {loading ? '保存中...' : '知識を保存する'}
        </button>
      </form>
    </div>
  );
}