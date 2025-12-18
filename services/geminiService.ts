import { GoogleGenAI, Modality } from "@google/genai";

// Initialize models
const MODEL_IMAGE_ANALYSIS = 'gemini-3-pro-preview';
const MODEL_CHAT = 'gemini-3-pro-preview';
const MODEL_TTS = 'gemini-2.5-flash-preview-tts';

/**
 * Analyzes an image and writes a creative story opening.
 */
export const generateStoryFromImage = async (base64Data: string, mimeType: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: MODEL_IMAGE_ANALYSIS,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `Act as a world-class creative writer. 
            1. Analyze the mood, lighting, and atmosphere of this image.
            2. Based on this analysis, ghostwrite a compelling, atmospheric opening paragraph (approx 100-150 words) to a story set in this world.
            3. Do not include the analysis in the final output, just the story text.
            4. Make the writing evocative and sensory.`
          },
        ],
      },
      config: {
        temperature: 0.8,
      }
    });

    return response.text || "The spirits remained silent and offered no story.";
  } catch (error) {
    console.error("Error generating story:", error);
    throw new Error("Failed to consult the muse. Please try again.");
  }
};

/**
 * Sends a chat message to the AI assistant.
 */
export const sendChatMessage = async (history: { role: string; parts: { text: string }[] }[], newMessage: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const chat = ai.chats.create({
      model: MODEL_CHAT,
      history: history,
      config: {
        systemInstruction: "You are a helpful and knowledgeable creative writing assistant. You help users develop their stories, suggest plot twists, and answer questions about the generated content.",
      }
    });

    const response = await chat.sendMessage({ message: newMessage });
    return response.text || "I'm listening, but I have no words right now.";
  } catch (error) {
    console.error("Chat error:", error);
    throw new Error("The connection to the assistant was lost.");
  }
};

/**
 * Generates speech from text using Gemini TTS.
 * Returns base64 encoded PCM audio data.
 */
export const generateSpeechData = async (text: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: MODEL_TTS,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Fenrir' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No audio data received from Gemini.");
    }

    return base64Audio;
  } catch (error) {
    console.error("TTS Error:", error);
    throw new Error("Failed to generate speech.");
  }
};
