'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { User, MessageSquare, ChevronDown } from 'lucide-react';
import Link from 'next/link';

export default function Header({ currentChatId }: { currentChatId?: string }) {
  const [showChats, setShowChats] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [chats, setChats] = useState<Array<{ id: string; title: string }>>([]);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !showChats) return;
    const fetchChats = async () => {
      const { data, error } = await supabase
        .from('chats')
        .select('id, title')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) console.error('Fetch chats error:', error);
      setChats(data || []);
    };
    fetchChats();
  }, [user, showChats]);

  const handleSelectChat = (chatId: string) => {
    setShowChats(false);
    router.push(`/chat/${chatId}`);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push('/');
  };

  const toggleChats = () => {
    setShowChats(!showChats);
    if (!showChats) setShowProfile(false); // close profile if opening chats
  };

  const toggleProfile = () => {
    setShowProfile(!showProfile);
    if (!showProfile) setShowChats(false); // close chats if opening profile
  };

  return (
    <header className="flex w-full justify-between items-center p-1 border-b bg-white dark:bg-gray-900 relative">
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-bold ml-3">
          <Link href={"/"}>CampusAI</Link>
        </h1>
        <button
          onClick={toggleChats}
          className="mr-2 px-2 py-1 text-xs border border-[#88888800] h-7 flex items-center gap-2 rounded-md bg-gray-100 dark:bg-gray-800 hover:bg-gray-200"
        >
          <MessageSquare size={20} />
          Select Chat
          <ChevronDown size={16} />
        </button>
        {showChats && (
          <div className="absolute top-7 left-20 bg-white dark:bg-gray-900 border rounded-md z-10 w-64">
            <div className="p-0">
              {user ? (
                chats.length ? (
                  <ul>
                    {chats.map((chat, index) => {
                      const isFirst = index === 0;
                      const isLast = index === chats.length - 1;
                      const buttonClasses = [
                        'w-full text-left p-2 hover:bg-gray-100 dark:hover:bg-gray-700',
                        chat.id === currentChatId ? 'bg-gray-200' : '',
                        isFirst ? 'rounded-t-md' : '',
                        isLast ? 'rounded-b-md' : '',
                        !isFirst && !isLast ? 'rounded-none' : ''
                      ].join(' ');
                      return (
                        <li key={chat.id}>
                          <button
                            onClick={() => handleSelectChat(chat.id)}
                            className={buttonClasses}
                          >
                            {chat.title || 'Untitled'}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="p-2 text-sm text-gray-500">No chats yet. Start one!</p>
                )
              ) : (
                <p className="p-2 text-sm text-red-500">Log in to see chats</p>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            onClick={toggleProfile}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200"
          >
            <User size={20} />
          </button>
          {showProfile && (
            <div className="absolute top-7 right-0 bg-white dark:bg-gray-900 border rounded-md z-10 w-48">
              <div className="p-0">
                {user ? (
                  <>
                    <p className="p-2 text-sm text-gray-700 dark:text-gray-300">{user.email}</p>
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left p-2 text-sm text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => router.push('/auth/signin')}
                      className="w-full text-left p-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Log In
                    </button>
                    <button
                      onClick={() => router.push('/auth/signup')}
                      className="w-full text-left p-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Sign Up
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
