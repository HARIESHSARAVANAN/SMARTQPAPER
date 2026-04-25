import React, { createContext, useContext, useState, useEffect } from "react";

export interface Announcement {
  id: number;
  text: string;
  date: string;
}

interface AnnouncementContextType {
  announcements: Announcement[];
  isBannerVisible: boolean;
  addAnnouncement: (text: string) => void;
  deleteAnnouncement: (id: number) => void;
  dismissBanner: () => void;
}

const AnnouncementContext = createContext<AnnouncementContextType | undefined>(undefined);

export const AnnouncementProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isBannerVisible, setIsBannerVisible] = useState<boolean>(true);

  // Load from storage on mount
  useEffect(() => {
    const storedAnnouncements = localStorage.getItem("globalAnnouncements");
    if (storedAnnouncements) {
      try {
        setAnnouncements(JSON.parse(storedAnnouncements));
      } catch (e) {
        console.error("Failed to parse announcements", e);
      }
    } else {
      // Default initial announcement for demo purposes if empty
      const initial = [
        {
          id: 1,
          text: "Welcome to the new Admin Panel. V1 System Upgrade is live.",
          date: new Date().toLocaleDateString()
        }
      ];
      setAnnouncements(initial);
      localStorage.setItem("globalAnnouncements", JSON.stringify(initial));
    }

    const bannerDismissed = sessionStorage.getItem("bannerDismissed");
    if (bannerDismissed === "true") {
      setIsBannerVisible(false);
    }
  }, []);

  const addAnnouncement = (text: string) => {
    const newAnn: Announcement = {
      id: Date.now(),
      text,
      date: new Date().toLocaleDateString()
    };
    const updated = [newAnn, ...announcements];
    setAnnouncements(updated);
    localStorage.setItem("globalAnnouncements", JSON.stringify(updated));
    // Reset banner visibility so new announcements are seen
    setIsBannerVisible(true);
    sessionStorage.setItem("bannerDismissed", "false");
  };

  const deleteAnnouncement = (id: number) => {
    const updated = announcements.filter((a) => a.id !== id);
    setAnnouncements(updated);
    localStorage.setItem("globalAnnouncements", JSON.stringify(updated));
  };

  const dismissBanner = () => {
    setIsBannerVisible(false);
    sessionStorage.setItem("bannerDismissed", "true");
  };

  return (
    <AnnouncementContext.Provider value={{
      announcements,
      isBannerVisible,
      addAnnouncement,
      deleteAnnouncement,
      dismissBanner
    }}>
      {children}
    </AnnouncementContext.Provider>
  );
};

export const useAnnouncementContext = () => {
  const context = useContext(AnnouncementContext);
  if (!context) {
    throw new Error("useAnnouncementContext must be used within an AnnouncementProvider");
  }
  return context;
};
