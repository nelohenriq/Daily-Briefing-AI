import React, { useState } from 'react';
import { BriefingItem } from '../types';

interface AccordionItemProps {
  item: BriefingItem;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({ item }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [copiedTweet, setCopiedTweet] = useState<string | null>(null);

  const handleCopy = (tweet: string) => {
    navigator.clipboard.writeText(tweet).then(() => {
        setCopiedTweet(tweet);
        setTimeout(() => setCopiedTweet(null), 2000);
    });
  };

  const handleShare = (tweet: string) => {
    const tweetText = encodeURIComponent(tweet);
    const url = `https://x.com/intent/tweet?text=${tweetText}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDownload = () => {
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

  return (
    <div className="bg-slate-800/70 border border-slate-700 rounded-xl overflow-hidden shadow-lg">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-5 text-left font-semibold text-lg hover:bg-slate-700/50 focus:outline-none focus:bg-slate-700"
      >
        <span className="text-indigo-300">{item.interest}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-6 w-6 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div
        className={`transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[1500px] opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="p-5 pt-0">
          <p className="text-slate-300 leading-relaxed mb-4 whitespace-pre-wrap">{item.summary}</p>
          
          {item.sources.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-slate-400 text-sm mb-2">Sources:</h4>
              <ul className="space-y-1">
                {item.sources.map((source, index) => (
                  <li key={index}>
                    <a
                      href={source.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 hover:underline transition-colors"
                    >
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                      </svg>
                      <span className="truncate">{source.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.tweets && item.tweets.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-700">
                <h4 className="font-semibold text-slate-400 text-sm mb-3 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    Suggested Tweets
                </h4>
                <ul className="space-y-3">
                    {item.tweets.map((tweet, index) => (
                        <li key={index} className="bg-slate-900/50 p-3 rounded-lg flex justify-between items-center gap-3">
                            <p className="text-slate-300 text-sm leading-relaxed flex-grow">{tweet}</p>
                            <div className="flex-shrink-0 flex items-center">
                              <button
                                  className="p-1 rounded-md hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
                                  onClick={() => handleCopy(tweet)}
                                  aria-label="Copy tweet"
                              >
                                  {copiedTweet === tweet ? (
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                      </svg>
                                  ) : (
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                      </svg>
                                  )}
                              </button>
                              <button
                                  className="p-1 rounded-md hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
                                  onClick={() => handleShare(tweet)}
                                  aria-label="Share on X"
                              >
                                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                     <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.368a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                                   </svg>
                              </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
                onClick={handleDownload}
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold py-2 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors text-sm"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Markdown
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};