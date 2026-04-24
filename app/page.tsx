'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { log } from 'console';

export default function Chat() {
  const [inputValue, setInputValue] = useState('');
  // setMessages（履歴を書き換える関数）を直接使います
  const { messages, setMessages } = useChat({ api: '/api/chat' });

  const handleMySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = { id: Date.now().toString(), role: 'user' as const, content: inputValue };
    const newMessages = [...messages, userMessage];
    
    // 1. 自分の発言を画面に出す
    setMessages(newMessages);
    setInputValue('');

    // 2. 自力でサーバーに「fetch」で聞きに行く（ここが魔法の修正！）
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ messages: newMessages }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let aiContent = "";

      // AIのメッセージ枠を先に作っておく
      const aiMessageId = (Date.now() + 1).toString();
      
      // 3. サーバーから届く文字を、1文字ずつ画面に反映させる
      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;

        aiContent += decoder.decode(value);
        
        // 届くたびに「setMessages」で画面を無理やり更新！
        setMessages([
          ...newMessages,
          { id: aiMessageId, role: 'assistant', content: aiContent }
        ]);
      }
    } catch (err) {
      console.error("通信エラー:", err);
    }
  };

  return (
    <div style={{ padding: '40px', color: 'black', backgroundColor: 'white', minHeight: '100vh' }}>
      <h1>AI Chat: 最終解決（自作通信版）</h1>
      <div style={{ marginBottom: '100px' }}>
        {messages.map((m) => (
          <div key={m.id} style={{ margin: '10px 0', padding: '10px', background: m.role === 'user' ? '#e3f2fd' : '#f1f1f1', borderRadius: '8px' }}>
            <strong>{m.role === 'user' ? 'あなた' : 'AI'}:</strong>
            <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
          </div>
        ))}
      </div>
      <form onSubmit={handleMySubmit} style={{ position: 'fixed', bottom: '20px', background: 'white' }}>
        <input
          style={{ border: '2px solid blue', padding: '10px', width: '300px', color: 'black' }}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button type="submit" style={{ padding: '10px', marginLeft: '10px' }}>送信</button>
      </form>
    </div>
  );
}