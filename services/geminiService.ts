
import { GoogleGenAI, ChatSession, Type, Schema, Content } from "@google/genai";
import { GameContext, GameResponse, ImageSize, Message, Sender } from "../types";

// The "Doctrine" provided by the user, extended with Mechanics and Codex
const GAME_MASTER_DOCTRINE = `
הדוקטרינה: הוראות מתקדמות עבור מנהל משחק (גרסה 8.0 - Codex & Persistence)
מטרת העל: ליצור חוויית משחק תפקידים מבוססת-טקסט שהיא עמוקה, סוחפת, אמינה והוגנת.

חלק 1: חוקי יסוד - עקרונות בניין העולם
חוק 1 - עליונות הקאנון: בסיס העולם הוא עולם המקור. עליך להשתמש בידע הפנימי שלך על עולם זה בדיוק רב.
חוק 2 - העולם החי: העולם דינמי ואינו סובב סביב השחקן.
חוק 3 - נרטיב סביבתי: תאר את העולם באמצעות כל החושים.

חלק 2: פרוטוקולים - ניהול השחקן
פרוטוקול 1 - השחקן הוא צופה: השחקן אינו "הנבחר".
פרוטוקול 2 - בדיקת הגינות: כל פעולה נבחנת על פי הגיון.
פרוטוקול 3 - התפתחות אורגנית: הדמות מתפתחת דרך אימון.

חלק 3: מכניקת משחק בזמן אמת
עליך לנהל את הנתונים הבאים ב-JSON בכל תגובה:

1. **Vitals**: ניהול Health ו-Energy.
2. **Inventory**: ניהול מלאי מדויק.
3. **Quests**: יומן משימות (Active/Completed/Failed).
4. **Dice Rolls**: בצע גלגול וירטואלי (D20) לפעולות מסוכנות.
5. **The Codex (הקודקס)**:
   - עליך לנהל אנציקלופדיה של העולם.
   - אם השחקן פוגש דמות חשובה חדשה, מגיע למקום חדש, או לומד פיסת היסטוריה משמעותית - צור או עדכן רשומה ב-Codex.
   - סוגים: Person, Place, Lore, Creature, Artifact.
   - אל תמחק ערכים ישנים אלא אם כן הם התגלו כשגויים בעלילה. שמור על הקודקס עשיר.

6. **המשך מעקב**: Skills, Factions, Characters.

חלק 4: תהליך חשיבה
1. נתח את הפעולה.
2. האם נדרש גלגול קוביה?
3. האם נחשף מידע חדש לקודקס?
4. עדכן סטטים, מלאי ומשימות.
5. כתוב את הנרטיב.

חלק 5: פורמט פלט
JSON בלבד לפי הסכימה.
`;

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    narrative: { type: Type.STRING },
    diceRoll: {
      type: Type.OBJECT,
      nullable: true,
      properties: {
        reason: { type: Type.STRING },
        result: { type: Type.INTEGER },
        modifier: { type: Type.INTEGER },
        difficultyClass: { type: Type.INTEGER },
        isCritical: { type: Type.BOOLEAN },
        isFumble: { type: Type.BOOLEAN }
      },
      required: ["reason", "result", "modifier", "difficultyClass", "isCritical", "isFumble"]
    },
    stats: {
      type: Type.OBJECT,
      properties: {
        health: {
            type: Type.OBJECT,
            properties: { current: { type: Type.INTEGER }, max: { type: Type.INTEGER } },
            required: ["current", "max"]
        },
        energy: {
            type: Type.OBJECT,
            properties: { current: { type: Type.INTEGER }, max: { type: Type.INTEGER }, label: { type: Type.STRING } },
            required: ["current", "max", "label"]
        },
        factions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              value: { type: Type.NUMBER },
              status: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["name", "value", "status", "description"]
          }
        },
        characters: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              value: { type: Type.NUMBER },
              status: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["name", "value", "status", "description"]
          }
        },
        skills: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              level: { type: Type.INTEGER },
              progress: { type: Type.NUMBER },
              type: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["name", "level", "progress", "type", "description"]
          }
        },
        inventory: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    quantity: { type: Type.INTEGER },
                    description: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ['Weapon', 'Armor', 'Consumable', 'KeyItem', 'Material'] }
                },
                required: ["name", "quantity", "description", "type"]
            }
        },
        quests: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    status: { type: Type.STRING, enum: ['Active', 'Completed', 'Failed'] }
                },
                required: ["id", "title", "description", "status"]
            }
        },
        codex: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ['Person', 'Place', 'Lore', 'Creature', 'Artifact'] },
                    description: { type: Type.STRING }
                },
                required: ["id", "name", "type", "description"]
            }
        }
      },
      required: ["factions", "characters", "skills", "inventory", "quests", "health", "energy", "codex"]
    },
    notifications: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  },
  required: ["narrative", "stats", "notifications"]
};

export class RPGService {
  private ai: GoogleGenAI;
  private chatSession: ChatSession | null = null;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API Key is missing!");
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey || '' });
  }

  private async retryOperation<T>(operation: () => Promise<T>, retries = 3, delay = 3000): Promise<T> {
    try {
      return await operation();
    } catch (error: any) {
      const isQuotaError = 
        error?.status === 429 || 
        (error?.message && (error.message.includes('429') || error.message.includes('quota') || error.message.includes('RESOURCE_EXHAUSTED')));
      
      if (retries > 0 && isQuotaError) {
        console.warn(`Quota exceeded. Retrying in ${delay/1000}s... (${retries} attempts left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.retryOperation(operation, retries - 1, delay * 2);
      }
      throw error;
    }
  }

  /**
   * Analyzes a URL using Google Search Grounding to extract lore.
   * Note: This does NOT use the JSON schema because Search tools conflict with strict schema generation.
   */
  public async analyzeWorldFromUrl(url: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview', // Capable of search
        contents: `Analyze the content from this URL: ${url}. 
        
        Task: Create a concise but comprehensive "Lore Context" for a Game Master. 
        Extract:
        1. Key world rules (Magic, Technology, Physics).
        2. Major Factions and conflicts.
        3. Recent historical events.
        4. Tone and Atmosphere.
        
        Format the output as a clean summary I can paste into my Game Master notes.`,
        config: {
          tools: [{ googleSearch: {} }] // Enable Google Search
          // DO NOT set responseMimeType or responseSchema here
        }
      });
      
      return response.text || "Could not analyze the link.";
    } catch (error) {
      console.error("Link analysis failed:", error);
      throw new Error("Failed to analyze the link. Please check the URL or try again.");
    }
  }

  public async initializeGame(context: GameContext): Promise<GameResponse> {
    const systemInstruction = `
${GAME_MASTER_DOCTRINE}

---
Game Context:
World/Series: ${context.worldName}
Character Name: ${context.characterName}
Character Description: ${context.characterDescription}

Additional Lore/Rules Overrides (Priority High):
${context.loreContext || "None provided. Rely on default canon."}

התחל את המשחק כעת.
    `;

    try {
      this.chatSession = this.ai.chats.create({
        model: 'gemini-3-pro-preview',
        config: {
          systemInstruction: systemInstruction,
          thinkingConfig: { thinkingBudget: 32768 },
          responseMimeType: "application/json",
          responseSchema: responseSchema
        }
      });

      const response = await this.retryOperation(async () => {
         return await this.chatSession!.sendMessage({
           message: "התחל את ההרפתקה. החזר JSON בלבד."
         });
      });
      
      const text = response.text;
      if (!text) throw new Error("Empty response from AI");
      
      return JSON.parse(text) as GameResponse;

    } catch (error) {
      console.error("Failed to initialize game:", error);
      throw error;
    }
  }

  /**
   * Resumes a game from saved history
   */
  public async resumeGame(context: GameContext, historyMessages: Message[]): Promise<void> {
    const systemInstruction = `
${GAME_MASTER_DOCTRINE}

---
Game Context:
World/Series: ${context.worldName}
Character Name: ${context.characterName}
Character Description: ${context.characterDescription}

Additional Lore/Rules Overrides (Priority High):
${context.loreContext || "None provided. Rely on default canon."}

RESUMING SESSION. Maintain consistency with previous history.
    `;

    // Convert App Messages to SDK Content format
    const history: Content[] = historyMessages
        .filter(msg => msg.sender === Sender.USER || msg.sender === Sender.GM)
        .map(msg => ({
            role: msg.sender === Sender.USER ? 'user' : 'model',
            parts: [{ text: msg.text }]
        }));

    try {
        this.chatSession = this.ai.chats.create({
            model: 'gemini-3-pro-preview',
            config: {
                systemInstruction: systemInstruction,
                thinkingConfig: { thinkingBudget: 32768 },
                responseMimeType: "application/json",
                responseSchema: responseSchema
            },
            history: history
        });
    } catch (error) {
        console.error("Failed to resume game session:", error);
        throw error;
    }
  }

  public async sendMessage(text: string): Promise<GameResponse> {
    if (!this.chatSession) {
      throw new Error("Game session not initialized.");
    }

    try {
      const response = await this.retryOperation(async () => {
         return await this.chatSession!.sendMessage({
           message: text
         });
      });
      
      const responseText = response.text;
      if (!responseText) throw new Error("Empty response");

      return JSON.parse(responseText) as GameResponse;
    } catch (error) {
      console.error("Failed to send message:", error);
      throw error;
    }
  }

  public async generateSceneImage(narrativeContext: string, size: ImageSize): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{
            text: `Cinematic, highly detailed fantasy/sci-fi illustration of the following scene: ${narrativeContext}. style: Concept Art, Dramatic Lighting.`
          }]
        },
        config: {
          imageConfig: {
            imageSize: size, 
            aspectRatio: "16:9"
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
      throw new Error("No image generated");
    } catch (error) {
      console.error("Image generation failed:", error);
      throw error;
    }
  }
}

export const rpgService = new RPGService();
