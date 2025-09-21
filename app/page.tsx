
"use client";

import React, { useState, useTransition, useCallback, useRef, useEffect } from 'react';
import { BriefingItem } from '../types';
import { generateBriefing } from './actions';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { X, Newspaper, Link as LinkIcon, Loader2, Copy, Check, MessageSquareQuote, Share2, Download } from 'lucide-react';

type SummaryLength = "Short" | "Medium" | "Detailed";
const SUMMARY_LENGTHS: SummaryLength[] = ["Short", "Medium", "Detailed"];
const PREFS_KEY = 'dailyBriefingPrefs';

export default function HomePage() {
  const [interests, setInterests] = useState<string[]>([]);
  const [summaryLength, setSummaryLength] = useState<SummaryLength>('Medium');
  const [briefing, setBriefing] = useState<BriefingItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const [copiedTweet, setCopiedTweet] = useState<string>('');

  useEffect(() => {
    try {
      const savedPrefs = localStorage.getItem(PREFS_KEY);
      if (savedPrefs) {
        const { interests: savedInterests, summaryLength: savedLength } = JSON.parse(savedPrefs);
        if (Array.isArray(savedInterests) && savedInterests.length > 0) {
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
      console.error("Failed to load preferences from localStorage", e);
      setInterests(['AI advancements', 'Formula 1', 'Quantum Computing']);
    }
  }, []);

  useEffect(() => {
    if (interests.length > 0) {
      try {
        const prefs = { interests, summaryLength };
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      } catch (e) {
        console.error("Failed to save preferences to localStorage", e);
      }
    }
  }, [interests, summaryLength]);

  const handleAddInterest = (interest: string) => {
    if (interest && !interests.includes(interest)) {
      setInterests([...interests, interest]);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputRef.current?.value) {
      handleAddInterest(inputRef.current.value.trim());
      inputRef.current.value = '';
    }
  };

  const handleRemoveInterest = (interestToRemove: string) => {
    setInterests(interests.filter(interest => interest !== interestToRemove));
  };
  
  const handleCopy = (tweet: string) => {
    navigator.clipboard.writeText(tweet).then(() => {
        setCopiedTweet(tweet);
        setTimeout(() => setCopiedTweet(''), 2000);
    });
  };

  const handleShare = (tweet: string) => {
    const tweetText = encodeURIComponent(tweet);
    const url = `https://x.com/intent/tweet?text=${tweetText}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadMarkdown = (item: BriefingItem) => {
    const { interest, summary, sources, tweets } = item;

    let markdownContent = `# Briefing for: ${interest}\n\n`;
    markdownContent += `## Summary\n\n${summary}\n\n`;

    if (sources && sources.length > 0) {
        markdownContent += `## Sources\n\n`;
        sources.forEach(source => {
            markdownContent += `- [${source.title}](${source.uri})\n`;
        });
        markdownContent += `\n`;
    }

    if (tweets && tweets.length > 0) {
        markdownContent += `## Suggested Tweets\n\n`;
        tweets.forEach(tweet => {
            markdownContent += `> ${tweet}\n\n`;
        });
    }

    const sanitizedInterest = interest.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const date = new Date().toISOString().split('T')[0];
    const filename = `briefing_${sanitizedInterest}_${date}.md`;

    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleGenerateBriefing = useCallback(async () => {
    if (interests.length === 0) {
      setError("Please add at least one interest.");
      return;
    }

    setError(null);
    setBriefing(null);

    startTransition(async () => {
      const result = await generateBriefing(interests, summaryLength);
      if (result.error) {
        setError(result.error);
      } else {
        setBriefing(result.data);
      }
    });
  }, [interests, summaryLength]);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-primary/10 p-3 rounded-2xl mb-4">
            <Newspaper className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold">Daily Briefing AI</h1>
          <p className="mt-4 text-lg text-muted-foreground">Your personalized news summary, powered by Gemini.</p>
        </header>

        <main>
          <div className="bg-card rounded-2xl p-6 border shadow-lg">
            <h2 className="text-xl font-semibold mb-4 text-primary">1. Configure Your Briefing</h2>
            
            <h3 className="text-lg font-medium mb-2">Interests</h3>
            <form onSubmit={handleFormSubmit} className="flex gap-2">
              <Input
                ref={inputRef}
                type="text"
                placeholder="e.g., Sustainable Energy"
                className="flex-grow"
              />
              <Button type="submit">Add</Button>
            </form>
            <div className="flex flex-wrap gap-2 mt-4">
              {interests.map(interest => (
                <Badge key={interest} variant="secondary" className="text-base py-1 pl-3 pr-2">
                  {interest}
                  <button
                    onClick={() => handleRemoveInterest(interest)}
                    className="ml-2 rounded-full hover:bg-muted w-5 h-5 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-ring"
                    aria-label={`Remove ${interest}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>

            <h3 className="text-lg font-medium mb-3 mt-6">Summary Length</h3>
            <div className="flex flex-wrap gap-2">
                {SUMMARY_LENGTHS.map((len) => (
                    <Button
                        key={len}
                        variant={summaryLength === len ? 'default' : 'outline'}
                        onClick={() => setSummaryLength(len)}
                    >
                        {len}
                    </Button>
                ))}
            </div>

          </div>

          <div className="text-center my-8">
            <Button
              onClick={handleGenerateBriefing}
              disabled={isPending || interests.length === 0}
              size="lg"
              className="px-8 py-6 text-lg rounded-full"
            >
              {isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {isPending ? 'Generating...' : 'Generate Daily Briefing'}
            </Button>
          </div>

          <div className="mt-8 min-h-[200px]">
            {isPending && (
              <div className="flex flex-col items-center justify-center p-8 space-y-4">
                 <Loader2 className="w-16 h-16 text-primary animate-spin" />
                 <p className="text-muted-foreground font-medium">Analyzing the latest news...</p>
              </div>
            )}
            {error && <div className="text-center text-destructive bg-destructive/20 p-4 rounded-lg">{error}</div>}
            {briefing && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-center mb-6">Your Daily Briefing</h2>
                <Accordion type="multiple" defaultValue={briefing.map(item => item.interest)} className="w-full">
                  {briefing.map((item) => (
                    <AccordionItem value={item.interest} key={item.interest}>
                      <AccordionTrigger className="text-lg text-primary hover:no-underline">{item.interest}</AccordionTrigger>
                      <AccordionContent className="p-2">
                        <p className="text-muted-foreground leading-relaxed mb-4 whitespace-pre-wrap">{item.summary}</p>
                        {item.sources.length > 0 && (
                          <div className="mb-6">
                            <h4 className="font-semibold text-sm mb-2">Sources:</h4>
                            <ul className="space-y-1">
                              {item.sources.map((source, index) => (
                                <li key={index}>
                                  <a
                                    href={source.uri}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-sm text-primary/80 hover:text-primary hover:underline transition-colors"
                                  >
                                    <LinkIcon className="h-4 w-4 flex-shrink-0" />
                                    <span className="truncate">{source.title}</span>
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {item.tweets && item.tweets.length > 0 && (
                          <div className="mb-6">
                              <h4 className="font-semibold text-sm mb-3 flex items-center text-muted-foreground">
                                  <MessageSquareQuote className="h-4 w-4 mr-2" />
                                  Suggested Tweets
                              </h4>
                              <ul className="space-y-3">
                                  {item.tweets.map((tweet, index) => (
                                      <li key={index} className="bg-muted/50 p-3 rounded-lg flex justify-between items-center gap-3">
                                          <p className="text-foreground/80 text-sm leading-relaxed flex-grow">{tweet}</p>
                                          <div className="flex-shrink-0 flex items-center">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => handleCopy(tweet)}
                                                aria-label="Copy tweet"
                                            >
                                                {copiedTweet === tweet
                                                    ? <Check className="h-4 w-4 text-green-500" />
                                                    : <Copy className="h-4 w-4" />
                                                }
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => handleShare(tweet)}
                                                aria-label="Share on X"
                                            >
                                                <Share2 className="h-4 w-4" />
                                            </Button>
                                          </div>
                                      </li>
                                  ))}
                              </ul>
                          </div>
                        )}
                        <div className="mt-4 flex justify-end">
                            <Button variant="outline" size="sm" onClick={() => handleDownloadMarkdown(item)}>
                                <Download className="mr-2 h-4 w-4" />
                                Download Markdown
                            </Button>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
