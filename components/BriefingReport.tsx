
import React from 'react';
import { BriefingItem } from '../types';
import { AccordionItem } from './AccordionItem';

interface BriefingReportProps {
  briefingItems: BriefingItem[];
}

export const BriefingReport: React.FC<BriefingReportProps> = ({ briefingItems }) => {
  return (
    <div className="space-y-4">
       <h2 className="text-2xl font-bold text-center mb-6 text-slate-100">Your Daily Briefing</h2>
      {briefingItems.map((item, index) => (
        <AccordionItem key={item.interest} item={item} />
      ))}
    </div>
  );
};
