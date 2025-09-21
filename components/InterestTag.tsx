
import React from 'react';

interface InterestTagProps {
  interest: string;
  onRemove: (interest: string) => void;
}

export const InterestTag: React.FC<InterestTagProps> = ({ interest, onRemove }) => {
  return (
    <div className="flex items-center bg-slate-700 text-slate-200 text-sm font-medium pl-3 pr-2 py-1 rounded-full">
      <span>{interest}</span>
      <button
        onClick={() => onRemove(interest)}
        className="ml-2 text-slate-400 hover:text-white hover:bg-slate-600 rounded-full w-5 h-5 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-label={`Remove ${interest}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
