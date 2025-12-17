import React, { createContext, useContext, useState } from 'react';

const SelectedStudentContext = createContext(null);

export function SelectedStudentProvider({ children }) {
  const [selectedStudent, setSelectedStudent] = useState(null);

  return (
    <SelectedStudentContext.Provider value={{ selectedStudent, setSelectedStudent }}>
      {children}
    </SelectedStudentContext.Provider>
  );
}

export function useSelectedStudent() {
  const context = useContext(SelectedStudentContext);
  if (!context) {
    throw new Error('useSelectedStudent must be used within SelectedStudentProvider');
  }
  return context;
}

