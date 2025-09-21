import React, { useState, useCallback, useEffect } from 'react';
import { BriefingItem } from './types';
import { generateBriefingForInterest } from './services/geminiService';
import { InterestInput } from './components/InterestInput';
import { InterestTag } from './components/InterestTag';
import { BriefingReport } from './components/BriefingReport';
import { LoadingSpinner } from './components/LoadingSpinner';

type SummaryLength = "Short" | "Medium" | "Detailed";
const SUMMARY_LENGTHS: SummaryLength[] = ["Short", "Medium", "Detailed"];
const PREFS_KEY = 'dailyBriefingPrefs';

const App: React.FC = () => {
  const [interests, setInterests] = useState<string[]>([]);
  const [summaryLength, setSummaryLength] = useState<SummaryLength>('Medium');
  const [briefing, setBriefing] = useState<BriefingItem[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedPrefs = localStorage.getItem(PREFS_KEY);
      if (savedPrefs) {
        const { interests: savedInterests, summaryLength: savedLength } = JSON.parse(savedPrefs);
        if (Array.isArray(savedInterests) && savedInterests.length > 0 && savedInterests.every(i => typeof i === 'string')) {
          setInterests(savedInterests);
        } else {
           setInterests(['AI advancements', 'Formula 1', 'Quantum Computing']);
        }
        if (SUMMARY_LENGTHS.includes(savedLength)) {
          setSummaryLength(savedLength);
        }
      } else {
        setInterests(['AI advancements', 'Formula 1', 'Quantum Computing']);
      }
    } catch (e) {
      console.error("Failed to parse preferences from localStorage", e);
      setInterests(['AI advancements', 'Formula 1', 'Quantum Computing']);
    }
  }, []);

  useEffect(() => {
    try {
      const prefs = { interests, summaryLength };
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (e) {
      console.error("Failed to save preferences to localStorage", e);
    }
  }, [interests, summaryLength]);

  const handleAddInterest = (interest: string) => {
    if (interest && !interests.includes(interest)) {
      setInterests([...interests, interest]);
    }
  };

  const handleRemoveInterest = (interestToRemove: string) => {
    setInterests(interests.filter(interest => interest !== interestToRemove));
  };

  const handleGenerateBriefing = useCallback(async () => {
    if (interests.length === 0) {
      setError("Please add at least one interest.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setBriefing(null);

    try {
      const briefingPromises = interests.map(interest => 
        generateBriefingForInterest(interest, summaryLength)
      );
      const results = await Promise.all(briefingPromises);
      setBriefing(results);
    } catch (err) {
      console.error(err);
      setError("An error occurred while generating the briefing. Please check your API key and try again.");
    } finally {
      setIsLoading(false);
    }
  }, [interests, summaryLength]);
  
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <div className="inline-block bg-indigo-500/10 p-3 rounded-2xl mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"></path><path d="M13 7h-2v5.414l3.293 3.293 1.414-1.414L13 11.586z"></path>
            </svg>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-50">Daily Briefing AI</h1>
          <p className="mt-4 text-lg text-slate-400">Your personalized news summary, powered by Gemini.</p>
        </header>

        <main>
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 shadow-2xl shadow-slate-950/50">
            <h2 className="text-xl font-semibold mb-4 text-indigo-300">1. Configure Your Briefing</h2>
            
            <h3 className="font-medium text-slate-300 mb-2">Interests</h3>
            <InterestInput onAddInterest={handleAddInterest} />
            <div className="flex flex-wrap gap-2 mt-4">
              {interests.map(interest => (
                <InterestTag key={interest} interest={interest} onRemove={handleRemoveInterest} />
              ))}
            </div>

            <h3 className="font-medium text-slate-300 mt-6 mb-3">Summary Length</h3>
            <div className="flex flex-wrap gap-2">
                {SUMMARY_LENGTHS.map((len) => (
                    <button
                        key={len}
                        onClick={() => setSummaryLength(len)}
                        className={`font-semibold py-2 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                            summaryLength === len 
                            ? 'bg-indigo-600 text-white' 
                            : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                        }`}
                    >
                        {len}
                    </button>
                ))}
            </div>
          </div>

          <div className="text-center my-8">
             <button
              onClick={handleGenerateBriefing}
              disabled={isLoading || interests.length === 0}
              className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-full hover:bg-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/50 transition-all duration-300 ease-in-out disabled:bg-slate-600 disabled:cursor-not-allowed transform hover:scale-105 disabled:scale-100"
            >
              {isLoading ? 'Generating...' : 'Generate Daily Briefing'}
            </button>
          </div>

          <div className="mt-8 min-h-[200px]">
            {isLoading && <LoadingSpinner />}
            {error && <div className="text-center text-red-400 bg-red-900/50 p-4 rounded-lg">{error}</div>}
            {briefing && <BriefingReport briefingItems={briefing} />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;