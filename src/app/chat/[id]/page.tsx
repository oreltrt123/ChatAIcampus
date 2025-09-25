'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import ChatInput from '@/components/ChatInput';
import Header from '@/components/Header';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { generateChatTitle, generateResponse } from '@/lib/gemini';

const ReactMarkdown = dynamic(() => import('react-markdown'));

const queryClient = new QueryClient();

function ChatPageContent() {
  const { id } = useParams<{ id: string }>(); // Properly typed
  const [user, setUser] = useState<any>(null);
  const [isLong, setIsLong] = useState(true);
  const [error, setError] = useState('');
  const [latestMedia, setLatestMedia] = useState<{ type: string; url: string; title?: string }[]>([]);
  const [splitterPosition, setSplitterPosition] = useState(512); // Initial width for left column

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) console.error('Session fetch error:', error);
      setUser(session?.user || null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const { data: messages, refetch } = useQuery({
    queryKey: ['messages', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', id)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: true });
      if (error) throw new Error(error.message);
      return data || [];
    },
    enabled: !!user && !!id,
  });

  const { data: chat } = useQuery({
    queryKey: ['chat', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('chats').select('title').eq('id', id).eq('user_id', user?.id).single();
      if (error) throw new Error(error.message);
      return data;
    },
    enabled: !!user && !!id,
  });

  useEffect(() => {
    if (messages?.length === 2 && !chat?.title) {
      const firstMsgs = messages.map(m => m.content).slice(0, 2);
      generateChatTitle(firstMsgs).then(title => {
        supabase.from('chats').update({ title }).eq('id', id).eq('user_id', user?.id).then(() => refetch());
      });
    }
  }, [messages, chat, id, user]);

  useEffect(() => {
    if (messages && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'assistant') {
        const regex = /\[([^\]:]+):\s*([^\]]+)\]/g;
        const matches: { type: string; url: string; title?: string }[] = [];
        let match;
        while ((match = regex.exec(lastMsg.content)) !== null) {
          const type = match[1].trim();
          const content = match[2].trim();
          if (type === 'קישור' && content.includes('|')) {
            const parts = content.split('|');
            matches.push({ type, url: parts[1].trim(), title: parts[0].trim() });
          } else {
            matches.push({ type, url: content });
          }
        }
        setLatestMedia(matches);
      } else {
        setLatestMedia([]);
      }
    }
  }, [messages]);

  const handleSubmit = async (message: string, long: boolean) => {
    if (!user) return;
    setError('');
    try {
      const { error: insertErr } = await supabase.from('messages').insert({
        chat_id: id,
        role: 'user',
        content: message,
        user_id: user.id,
      });
      if (insertErr) throw new Error(insertErr.message);

      const history = messages?.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] })) || [];
      const { text } = await generateResponse(message, long, history);
      await supabase.from('messages').insert({
        chat_id: id,
        role: 'assistant',
        content: text,
        user_id: user.id,
      });
      refetch();
    } catch (err) {
      console.error('Message submit error:', err);
      setError('שגיאה בשליחת הודעה. אנא נסה שוב.');
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const startX = e.pageX;
    const startWidth = splitterPosition;

    const onMouseMove = (e: MouseEvent) => {
      const newWidth = startWidth + (e.pageX - startX);
      const maxWidth = window.innerWidth - 200; // Minimum width for Privilog
      setSplitterPosition(Math.min(Math.max(newWidth, 300), maxWidth));
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  if (!user) {
    return <div className="p-4">Please log in.</div>;
  }

  return (
    <div className="max-w-full mx-auto h-screen flex bg-white">
      {/* Left column: Messages + Input */}
      <div className="flex flex-col" style={{ width: `${splitterPosition}px` }}>
        <Header currentChatId={id} className="w-full" />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <h2 className="text-xl font-bold">{chat?.title || 'New Chat'}</h2>
          {error && <p className="text-sm text-red-500">{error}</p>}
          {messages?.map(msg => (
            <div
              key={msg.id}
              className={`p-3 rounded-md prose max-w-none ${msg.role === 'user' ? 'bg-blue-100 ml-auto' : 'bg-gray-100'}`}
            >
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          ))}
        </div>
        <div className="p-4">
          <ChatInput
            onSubmit={handleSubmit}
            isLoggedIn={!!user}
            isLong={isLong}
            onToggleLong={() => setIsLong(!isLong)}
            showPoliticalButtons={false}
          />
        </div>
      </div>

      {/* Splitter */}
      <div
        className="w-1 bg-gray-300 cursor-col-resize hover:bg-gray-400 hover:w-2 transition-all duration-200"
        onMouseDown={handleMouseDown}
        style={{ height: '100%' }}
      />

      {/* Right column: Privilog sidebar */}
      <div className="flex-1 flex flex-col">
        <div className="flex w-full justify-between items-center p-[10px] border-b bg-white dark:bg-gray-900 relative">פריבילוג</div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {latestMedia.length === 0 ? (
            <p className="text-sm text-gray-500">אין תוכן נוסף כרגע.</p>
          ) : (
            latestMedia.map((item, idx) => (
              <div key={idx} className="space-y-2">
                {item.type === 'תמונה' && (
                  <img src={item.url} alt="Illustration" className="w-full h-48 object-cover rounded" />
                )}
                {item.type === 'וידאו' && (
                  <>
                    {item.url.includes('youtube.com') ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${item.url.split('/').pop()?.split('?')[0] || ''}`}
                        className="w-full h-48 rounded"
                        allowFullScreen
                      />
                    ) : item.url.includes('tiktok.com') ? (
                      <blockquote className="tiktok-embed" cite={item.url}>
                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                          TikTok Video
                        </a>
                      </blockquote>
                    ) : (
                      <video src={item.url} controls className="w-full h-48 rounded">
                        Your browser does not support the video tag.
                      </video>
                    )}
                  </>
                )}
                {item.type === 'קישור' && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-2 bg-white rounded border text-blue-600 hover:bg-gray-100"
                  >
                    {item.title || item.url}
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <ChatPageContent />
    </QueryClientProvider>
  );
}