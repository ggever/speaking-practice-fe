import React from 'react';

const MainContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <main className="flex-1 overflow-y-auto">
      {children}
    </main>
  );
};

export default MainContent;