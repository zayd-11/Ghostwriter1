import React, { useState, useRef } from 'react';
import { Upload, BookOpen, Volume2, StopCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { generateStoryFromImage, generateSpeechData } from '../services/geminiService';
import { decode, decodeAudioData } from '../services/audioUtils';
import { Button } from './Button';
import { AppState } from '../types';

export const StoryGenerator: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [story, setStory] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("File size too large. Please upload an image under 5MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setAppState(AppState.IDLE);
        setStory('');
        setError(null);
        stopAudio();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateStory = async () => {
    if (!imagePreview) return;

    setAppState(AppState.ANALYZING);
    setError(null);
    setStory('');
    stopAudio();

    try {
      const base64Data = imagePreview.split(',')[1];
      const mimeType = imagePreview.split(',')[0].split(':')[1].split(';')[0];

      const generatedStory = await generateStoryFromImage(base64Data, mimeType);
      setStory(generatedStory);
      setAppState(AppState.GENERATED);
    } catch (err) {
      setError("Failed to generate story. Please try again.");
      setAppState(AppState.ERROR);
    }
  };

  const stopAudio = () => {
    if (audioSource) {
      try {
        audioSource.stop();
      } catch (e) {
        // Source might already be stopped
      }
      setAudioSource(null);
    }
    setIsPlaying(false);
  };

  const handleReadAloud = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    if (!story) return;

    setIsGeneratingAudio(true);
    setError(null);

    try {
      // 1. Initialize or resume AudioContext (must be inside user gesture)
      let ctx = audioContext;
      if (!ctx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        ctx = new AudioCtx({ sampleRate: 24000 });
        setAudioContext(ctx);
      }

      // Explicitly resume if suspended (common browser security measure)
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      // 2. Fetch PCM audio data (base64) from Gemini
      const base64Audio = await generateSpeechData(story);

      // 3. Decode PCM data to AudioBuffer
      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        ctx,
        24000,
        1
      );

      // 4. Play the buffer
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      
      source.onended = () => {
        setIsPlaying(false);
        setAudioSource(null);
      };
      
      source.start(0);
      setAudioSource(source);
      setIsPlaying(true);
    } catch (err) {
      console.error("Read Aloud Error:", err);
      setError("Failed to generate or play speech.");
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
      <div className="flex flex-col space-y-6">
        <div 
          className={`relative w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
            imagePreview ? 'border-zinc-700 bg-black' : 'border-dashed border-zinc-700 bg-zinc-900/50 hover:bg-zinc-900'
          }`}
        >
          {imagePreview ? (
            <img 
              src={imagePreview} 
              alt="Uploaded Scene" 
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500 pointer-events-none">
              <Upload className="w-12 h-12 mb-4 opacity-50" />
              <p className="font-medium">Upload a scene to inspire a story</p>
              <p className="text-sm mt-2 opacity-70">JPG, PNG up to 5MB</p>
            </div>
          )}
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            aria-label="Upload Image"
          />

          {imagePreview && (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex justify-center">
          <Button 
            onClick={handleGenerateStory} 
            disabled={!imagePreview || appState === AppState.ANALYZING}
            className="w-full sm:w-auto min-w-[200px]"
            isLoading={appState === AppState.ANALYZING}
          >
             <BookOpen className="w-5 h-5 mr-2" />
             {appState === AppState.ANALYZING ? "Ghostwriting..." : "Write Story"}
          </Button>
        </div>

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
            <p className="text-red-200 text-sm">{error}</p>
          </div>
        )}
      </div>

      <div className="flex flex-col space-y-6 min-h-[400px]">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-serif text-zinc-100 tracking-wide">The Story</h2>
          {story && (
            <Button 
              variant="secondary" 
              onClick={handleReadAloud}
              disabled={isGeneratingAudio}
              className="flex items-center space-x-2 text-sm"
            >
              {isGeneratingAudio ? (
                <span className="flex items-center">
                  <span className="animate-pulse mr-2 text-indigo-400">●</span> 
                  <span>Consulting the Muse...</span>
                </span>
              ) : isPlaying ? (
                <>
                  <StopCircle className="w-4 h-4 text-red-400 mr-2" />
                  <span>Stop Reading</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-indigo-400 mr-2" />
                  <span>Read Aloud</span>
                </>
              )}
            </Button>
          )}
        </div>

        <div className="flex-1 relative bg-zinc-900/30 rounded-2xl p-8 border border-zinc-800/50 shadow-inner min-h-[400px]">
          {story ? (
            <div className="prose prose-invert prose-lg max-w-none">
              <p className="font-serif leading-loose text-zinc-200 text-lg sm:text-xl animate-fade-in whitespace-pre-line">
                {story}
              </p>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-600">
              <div className="w-16 h-1 rounded-full bg-zinc-800 mb-4"></div>
              <p className="font-serif italic text-center px-4">The page is blank. Waiting for inspiration...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};