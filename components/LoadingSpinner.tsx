
import React from 'react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="w-16 h-16 border-4 border-t-indigo-500 border-r-indigo-500 border-b-slate-700 border-l-slate-700 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-medium">Analyzing the latest news...</p>
    </div>
  );
};
