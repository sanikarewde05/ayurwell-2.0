import React from 'react';

interface AboutUsPageProps {
  setActiveTab?: (tab: string) => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = () => {
  return (
    <div className="min-h-[60vh] p-4 sm:p-6 animate-fade-in">
      {/* Content removed per user request */}
    </div>
  );
};
