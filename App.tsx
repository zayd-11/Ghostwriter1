import React from 'react';
import { StoryGenerator } from './components/StoryGenerator';
import { ChatInterface } from './components/ChatInterface';
import { PenTool } from 'lucide-react';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-indigo-500/30">
      {/* Navbar / Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-600/20">
              <PenTool className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white font-serif">
              Ghostwriter AI
            </h1>
          </div>
          <div className="text-sm text-zinc-400 hidden sm:block">
            Powered by Gemini 3 Pro & 2.5 Flash
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto pb-24">
        {/* Hero Section */}
        <section className="text-center py-16 px-4">
          <h2 className="text-4xl sm:text-5xl font-serif font-medium text-white mb-6">
            Turn your visuals into <span className="text-indigo-400">narratives</span>.
          </h2>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Upload an image and let our advanced AI analyze the atmosphere to ghostwrite 
            a compelling opening for your next story.
          </p>
        </section>

        {/* Application Core */}
        <StoryGenerator />
      </main>

      {/* Chat Bot Overlay */}
      <ChatInterface />

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-8 mt-12 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 text-center text-zinc-600 text-sm">
          <p>&copy; {new Date().getFullYear()} Ghostwriter AI. Built with Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
