import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { generateResponse } from '@/lib/gemini';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  try {
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    console.log('Environment variables:', {
      supabaseUrl: !!supabaseUrl,
      serviceKey: !!serviceKey ? 'Set' : 'Missing',
    });

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Server configuration error: Missing Supabase URL or service key. Check .env.local.' }, { status: 500 });
    }

    const supabaseService = createClient(supabaseUrl, serviceKey);

    const { message, isLong, userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized: No user ID provided' }, { status: 401 });
    }

    const chatId = uuidv4();
    const { error: chatError } = await supabaseService.from('chats').insert({
      id: chatId,
      user_id: userId,
      title: 'שיחה חדשה',
    });
    if (chatError) {
      console.error('Chat insert error:', chatError);
      return NextResponse.json({ error: `Chat insert failed: ${chatError.message}` }, { status: 500 });
    }

    const { error: userMsgError } = await supabaseService.from('messages').insert({
      chat_id: chatId,
      role: 'user',
      content: message,
      user_id: userId,
    });
    if (userMsgError) {
      console.error('User message insert error:', userMsgError);
      return NextResponse.json({ error: `User message insert failed: ${userMsgError.message}` }, { status: 500 });
    }

    const { text } = await generateResponse(message, isLong);
    const { error: aiMsgError } = await supabaseService.from('messages').insert({
      chat_id: chatId,
      role: 'assistant',
      content: text,
      user_id: userId,
    });
    if (aiMsgError) {
      console.error('AI message insert error:', aiMsgError);
      return NextResponse.json({ error: `AI message insert failed: ${aiMsgError.message}` }, { status: 500 });
    }

    return NextResponse.json({ chatId });
  } catch (error) {
    console.error('API /chat error:', error);
    return NextResponse.json(
      { error: `Failed to create chat: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
}