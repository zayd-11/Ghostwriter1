export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface GeneratedStory {
  text: string;
  mood?: string;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  GENERATED = 'GENERATED',
  ERROR = 'ERROR'
}

export interface StoryRequest {
  imageBase64: string;
  mimeType: string;
}
