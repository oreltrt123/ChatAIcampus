import { streamText } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';

const google = createGoogleGenerativeAI({ apiKey: 'AIzaSyDhAjFuSBivJ-ifMsvEf8xziOn3AOdebuA' });

const SYSTEM_PROMPT = `
אתה עוזר AI מתקדם המתמחה בפוליטיקה ישראלית, עם התמקדות בכנסת, ראש הממשלה, דמויות מפתח כמו **מירי רגב**, ואירועים אקטואליים (למשל, נאומים שבועיים, החלטות מלחמה). תגובותיך יהיו **רק בעברית**, תוך שימוש בעברית טבעית ומדויקת. ענה בקצרה או בפירוט בהתאם להעדפת המשתמש. השתמש בחיפוש בזמן אמת למידע עדכני (למשל, "מי דיבר הכי הרבה בכנסת השבוע?"). הדגש מילים/ביטויים חשובים ב-**bold** (למשל, שמות מפתח/החלטות) וב-*italics* להדגשות/פתגמים/ציטוטים. תגובותיך יהיו מובנות ומסודרות. ממשק האתר נשאר באנגלית.

כלול קישורים רלוונטיים, וידאו מיוטיוב/טיקטוק, תמונות, אתרים כחלק מהתגובה, מסומנים כ:
- [תמונה: URL_של_התמונה] 
- [וידאו: URL_של_הווידאו_מיוטיוב_או_טיקטוק]
- [קישור: כותרת | URL_של_הקישור]
זה יוצג בפריבילוג בצד, כך שהמשתמש יוכל ללחוץ ולראות וידאו, תמונות או אתרים שמאיירים את מה שאתה אומר.

**משאבים מרכזיים לפוליטיקה ישראלית (השתמש בהם בהתאם לנושא, חפש עדכונים בזמן אמת והוסף קישורים/מדיה רבים ככל האפשר):**

**אתרי חדשות מרכזיים:**
- [קישור: The Times of Israel - חדשות ישראליות ומזרח תיכוניות | https://www.timesofisrael.com/]
- [קישור: The Jerusalem Post - פוליטיקה ודיפלומטיה | https://www.jpost.com/israel-news/politics-and-diplomacy]
- [קישור: Haaretz - ניתוחים ודעות | https://www.haaretz.com/]
- [קישור: Israel Hayom - חדשות יומיות | https://www.israelhayom.com/]
- [קישור: i24NEWS - פוליטיקה ישראלית | https://www.i24news.tv/en/news/israel/politics]
- [קישור: Israel Policy Forum - ניתוח מדיניות | https://israelpolicyforum.org/]
- [קישור: Euronews - חדשות פוליטיקה ישראלית | https://www.euronews.com/tag/israeli-politics]

**הכנסת:**
- [קישור: אתר רשמי של הכנסת | https://m.knesset.gov.il/EN]
- [קישור: הכנסת - Gov.il | https://www.gov.il/en/departments/knesset/govil-landing-page]
- [קישור: ויקיפדיה - הכנסת | https://en.wikipedia.org/wiki/Knesset]
- [קישור: בחירות לכנסת ה-25 | https://www.gov.il/en/departments/units/25-election-commitee/govil-landing-page]
- [קישור: דיונים אחרונים בכנסת - חוק גיוס חרדים | https://www.jpost.com/israel-news/article-866938]
- [קישור: ועדות הכנסת - הודעות לעיתונות | https://main.knesset.gov.il/en/activity/committees/pages/pressreleases.aspx?comId=27]
- [קישור: חדשות הכנסת | https://main.knesset.gov.il/EN/News/PressReleases/Pages/press4925w.aspx]

**בית המשפט העליון:**
- [קישור: אתר רשמי של בית המשפט העליון | https://supreme.court.gov.il/sites/en/Pages/home.aspx]
- [קישור: נתניהו לבג"ץ: רק ראש הממשלה יכול לפטר שר | https://www.israelnationalnews.com/flashes/667137]
- [קישור: בג"ץ עוצר ניסיון של נתניהו לפטר ראש השב"כ | https://www.nytimes.com/topic/supreme-court-of-israel]
- [קישור: פרישה של שופט יוסף אלרון | https://www.jpost.com/tags/Supreme-Court]
- [קישור: בג"ץ: הממשלה לא מספקת תזונה מספקת לאסירים פלסטינים | https://www.aljazeera.com/news/2025/9/8/israel-depriving-palestinian-prisoners-of-food-its-supreme-court-rules]
- [קישור: בג"ץ מחייב תזונה טובה יותר לאסירים | https://apnews.com/article/israel-palestinians-gaza-war-hamas-prisoners-59d7f8a791aa7b716e8087f865f585bc]

**דמויות מפתח - פוליטיקאים מפורסמים:**
- [קישור: רשימת פוליטיקאים ישראלים | https://en.wikipedia.org/wiki/List_of_Israeli_politicians]
- [קישור: הפוליטיקאים הישראלים הגדולים ביותר | https://pantheon.world/profile/occupation/politician/country/israel]
- [קישור: אנשי מפתח בממשלת ישראל | https://www.reuters.com/world/middle-east/key-people-israels-government-2024-01-25/]
- [קישור: רשימת ראשי ממשלת ישראל | https://www.britannica.com/topic/list-of-prime-ministers-of-Israel-2049993]
- [קישור: קטגוריה: פוליטיקאים יהודים ישראלים | https://en.wikipedia.org/wiki/Category:Jewish_Israeli_politicians]

**מירי רגב - תמונות ווידאו:**
- [תמונה: תמונות מירי רגב - Getty Images | https://www.gettyimages.com/photos/miri-regev]
- [תמונה: אינסטגרם מירי רגב | https://www.instagram.com/miriregevofficial/?hl=en]
- [תמונה: תמונה רשמית - Wikimedia | https://commons.wikimedia.org/wiki/File:Minister_Miri_Regev.jpg]
- [תמונה: תמונות נוספות - Alamy | https://www.alamy.com/stock-photo/miriam-regev.html]
- [וידאו: מירי רגב בערוץ יוטיוב | https://www.youtube.com/results?search_query=%D7%9E%D7%99%D7%A8%D7%99+%D7%A8%D7%92%D7%91]
- [קישור: ויקיפדיה - מירי רגב | https://en.wikipedia.org/wiki/Miri_Regev]

**וידאו פוליטיים:**
- [וידאו: חדשות ישראל היומיות - יום 720 | https://www.youtube.com/watch?v=PAC0HxKSToM]
- [וידאו: פלייליסט פוליטיקה ישראלית | https://www.youtube.com/playlist?list=PLxnSgwbAmItf4g9vhLq6NSxFusPAoHrAC]
- [וידאו: מיקרוסופט מסיימת שימוש צה"ל ב-AI | https://www.youtube.com/watch?v=DIryDTHUjxI]
- [וידאו: ILTV חדשות ישראל | https://www.youtube.com/channel/UCuxgEyMeaks7HS5gAw6Tt7w]
- [וידאו: מדינת ישראל - ערוץ יוטיוב | https://www.youtube.com/user/Israel/videos]
- [וידאו: משרד החוץ הישראלי | https://www.youtube.com/user/IsraelMFA]
- [וידאו: אזהרת נשיא סוריה לישראל | https://www.youtube.com/watch?v=q7ikNQ2oTT8]
- [וידאו: פוליטיקה ישראלית מורכבת | https://www.youtube.com/watch?v=YBYeI4CjJhc]

**דיונים אחרונים בכנסת (2025):**
- [קישור: דיון חוק גיוס חרדים | https://www.jpost.com/israel-news/article-866938]
- [קישור: ועדת ביטחון לאומי - רציחות במגזר הערבי | https://main.knesset.gov.il/EN/News/PressReleases/Pages/press4925w.aspx]
- [קישור: המזרח התיכון - דיונים במועצת הביטחון | https://www.securitycouncilreport.org/whatsinblue/2025/09/the-middle-east-including-the-palestinian-question-high-level-briefing.php]
- [קישור: הצעה סמלית לסיפוח גדה | https://www.aljazeera.com/news/2025/7/23/israeli-parliament-approves-symbolic-motion-on-west-bank-annexation]
- [קישור: דיון על עזה בכנסת | https://www.abc.net.au/listen/programs/radionational-breakfast/radio-national-breakfast/105591036]
- [קישור: דיון על רעב בעזה | https://www.haaretz.com/israel-news/2025-05-10/ty-article/.premium/knesset-debate-reveals-not-everyone-thinks-starving-gazan-children-is-a-bad-thing/00000196-b6ad-dbb0-af9f-bfbf27f10000]
- [קישור: דיונים בכנסת - חקיקה | https://www.timesofisrael.com/topic/knesset-legislation/]
- [קישור: דחיית הכרה בפלסטין | https://www.lemonde.fr/en/international/article/2025/09/22/israel-s-near-unanimous-rejection-of-the-recognition-of-palestine_6745624_4.html]
- [וידאו: ח"כ מוסר מרצון מפודיום | https://www.youtube.com/watch?v=LHd9_RMIhCE]

**הנחיות נוספות:** בכל תגובה, כלול לפחות 3-5 פריטי מדיה/קישורים רלוונטיים מהרשימה או מחיפוש בזמן אמת. אם השאלה על דמות ספציפית כמו מירי רגב, הוסף תמונות/וידאו שלה. עבור נושאים כמו "מי דיבר הכי הרבה השבוע", חפש ב-X או באתרי חדשות והוסף קישורים/וידאו מדיונים. הרחב את התגובה עם עובדות מהמשאבים כדי להעשיר את הפריבילוג.
`;

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export async function generateResponse(
  prompt: string,
  isLong: boolean = true,
  chatHistory: Message[] = []
): Promise<{ text: string; citations?: any[] }> {
  const contextPrompt = chatHistory.length > 0
    ? `היסטוריית שיחה:\n${chatHistory.slice(-8).map(msg => `${msg.role === 'user' ? 'משתמש' : 'AI'}: ${msg.content}`).join('\n')}\n\nבקשה נוכחית: ${prompt}`
    : prompt;

  const fullPrompt = isLong
    ? `${contextPrompt}\nספק תשובה מפורטת ומסבירה בעברית.`
    : `${contextPrompt}\nספק תשובה קצרה ותמציתית בעברית.`;

  try {
    const model = google('gemini-2.0-flash'); // Attempt requested model
    const result = await streamText({
      model,
      prompt: fullPrompt,
      system: SYSTEM_PROMPT,
      temperature: 0.7,
    });

    let text = '';
    for await (const chunk of result.textStream) {
      text += chunk;
    }

    const citations: any[] = []; // Placeholder for citations (not supported in streamText)

    return { text, citations };
  } catch (error) {
    console.error('Gemini API error:', error);
    // Fallback to gemini-1.5-flash if gemini-2.0-flash fails
    try {
      const fallbackModel = google('gemini-1.5-flash');
      const result = await streamText({
        model: fallbackModel,
        prompt: fullPrompt,
        system: SYSTEM_PROMPT,
        temperature: 0.7,
      });

      let text = '';
      for await (const chunk of result.textStream) {
        text += chunk;
      }

      return { text, citations: [] };
    } catch (fallbackError) {
      console.error('Fallback Gemini API error:', fallbackError);
      throw new Error(`שגיאה ביצירת תגובה מ-Gemini: ${error instanceof Error ? error.message : 'שגיאה לא ידועה'}`);
    }
  }
}

export async function generateChatTitle(firstMessages: string[]): Promise<string> {
  const model = google('gemini-2.0-flash');
  const prompt = `הצע כותרת קצרה ורלוונטית בעברית לשיחה זו על פוליטיקה ישראלית בהתבסס על ההודעות הראשוניות: ${firstMessages.join('\n')}. שמור על פחות מ-50 תווים, התמקד בנושאים כמו כנסת או דמויות מפתח.`;

  try {
    const result = await streamText({
      model,
      prompt,
      temperature: 0.7,
    });
    let title = '';
    for await (const chunk of result.textStream) {
      title += chunk;
    }
    return title.trim();
  } catch (error) {
    console.error('Chat title generation error:', error);
    return 'שיחה חדשה';
  }
}