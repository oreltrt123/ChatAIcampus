'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ChatInput from '@/components/ChatInput';
import Header from '@/components/Header';
import { supabase } from '@/lib/supabase';

const queryClient = new QueryClient();

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [isLong, setIsLong] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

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

  const handleSubmit = async (msg: string, long: boolean) => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    setError('');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, isLong: long, userId: user.id }),
      });

      const contentType = response.headers.get('content-type');
      if (!response.ok || !contentType?.includes('application/json')) {
        const text = await response.text();
        console.error('API non-JSON response:', { status: response.status, text });
        throw new Error(`API error: ${response.status} - ${text.substring(0, 100)}... (Check server logs for details)`);
      }

      const { chatId } = await response.json();
      router.push(`/chat/${chatId}`);
    } catch (err) {
      console.error('Chat creation error:', err);
      setError('שגיאה ביצירת שיחה. אנא נסה שוב. (פרטים בקונסולה)');
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <main className="min-h-screen bg-white">
        <Header />
        <div className="flex flex-col items-center justify-center h-[calc(60vh-100px)] p-4">
      <h1 
      style={{fontSize: "30px"}} 
      className="text-black text-lg font-sans font-light leading-relaxed 
      max-w-3xl mx-auto text-center mb-6">What do you want to know about Israeli politics?</h1>
          {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
          <ChatInput
            onSubmit={handleSubmit}
            isLoggedIn={!!user}
            isLong={isLong}
            onToggleLong={() => setIsLong(!isLong)}
          />
        </div>
      </main>
    </QueryClientProvider>
  );
}