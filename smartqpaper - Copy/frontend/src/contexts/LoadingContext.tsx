import React, { createContext, useContext, useState } from "react";

interface LoadingContextType {
  showLoader: (text?: string) => void;
  hideLoader: () => void;
  isLoading: boolean;
  loadingText: string | undefined;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export const LoadingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState<string | undefined>();

  const showLoader = (text?: string) => {
    setLoadingText(text);
    setIsLoading(true);
  };

  const hideLoader = () => {
    setIsLoading(false);
    setLoadingText(undefined);
  };

  return (
    <LoadingContext.Provider value={{
      isLoading,
      loadingText,
      showLoader,
      hideLoader
    }}>
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoadingContext = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoadingContext must be used within a LoadingProvider");
  }
  return context;
};
