import React, { useState } from "react";
import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit";
import { useBoards } from "./hooks/useBoard";
import { Header } from "./components/layout/Header";
import { Dashboard } from "./components/pages/Dashboard";
import { Workdesk } from "./components/pages/Workdesk";
import { Chatroom } from "./components/pages/Chatroom";
import "./styles/index.css";

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [notificationCount] = useState(3);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const currentAccount = useCurrentAccount();
  const { data: boards = [], isLoading, error } = useBoards();

  const handleThemeToggle = () => {
    setIsDarkMode(!isDarkMode);
    if (isDarkMode) {
      document.body.classList.remove("dark-mode");
      document.body.classList.add("light-mode");
    } else {
      document.body.classList.remove("light-mode");
      document.body.classList.add("dark-mode");
    }
  };

  const handleSelectBoard = (boardId: string) => {
    setSelectedBoardId(boardId);
    setActiveTab("workdesk");
  };

  const handleBackToDashboard = () => {
    setSelectedBoardId(null);
    setActiveTab("dashboard");
  };

  React.useEffect(() => {
    document.body.classList.add("dark-mode");
  }, []);

  if (!currentAccount) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          backgroundColor: "var(--dark-bg)",
          color: "var(--dark-text)",
          fontFamily: "'Montserrat', sans-serif",
        }}
      >
        <div style={{ marginBottom: "24px" }}>
          <h1 style={{ fontSize: "2.5rem", marginBottom: "8px", color: "var(--primary-color)" }}>
            SyncFlow
          </h1>
          <p style={{ fontSize: "1.2rem", color: "var(--dark-text-secondary)" }}>
            Decentralized Project Management
          </p>
        </div>
        <ConnectButton />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", backgroundColor: "var(--bg-color)" }}>
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNotificationClick={() => setShowNotifications(!showNotifications)}
        onChatClick={() => setActiveTab("chatroom")}
        notificationCount={notificationCount}
      />

      <div style={{ flex: 1, overflowY: "auto", backgroundColor: "var(--bg-color)" }}>
        <div className="container">
          <div className={`tab-content ${activeTab === "dashboard" ? "active" : ""}`}>
            <Dashboard
              boards={boards}
              isLoading={isLoading}
              error={error}
              onSelectBoard={handleSelectBoard}
            />
          </div>

          <div className={`tab-content ${activeTab === "workdesk" ? "active" : ""}`}>
            <Workdesk
              selectedBoardId={selectedBoardId}
              onBackToDashboard={handleBackToDashboard}
            />
          </div>

          <div className={`tab-content ${activeTab === "chatroom" ? "active" : ""}`}>
            <Chatroom
              selectedBoardId={selectedBoardId}
              currentUserAddress={currentAccount?.address}
            />
          </div>
        </div>
      </div>

      {/* Theme Toggle Button */}
      <button className="theme-toggle" onClick={handleThemeToggle} title="Toggle Theme">
        <i className={`fas ${isDarkMode ? "fa-sun" : "fa-moon"}`}></i>
      </button>
    </div>
  );
}

export default App;
