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
          background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
          color: "#f5f5f5",
          fontFamily: "'Montserrat', sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Animated background elements */}
        <div
          style={{
            position: "absolute",
            width: "300px",
            height: "300px",
            background: "radial-gradient(circle, rgba(255, 140, 0, 0.1) 0%, transparent 70%)",
            borderRadius: "50%",
            top: "10%",
            left: "15%",
            animation: "float 6s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: "200px",
            height: "200px",
            background: "radial-gradient(circle, rgba(255, 140, 0, 0.08) 0%, transparent 70%)",
            borderRadius: "50%",
            bottom: "20%",
            right: "10%",
            animation: "float 8s ease-in-out infinite reverse",
          }}
        />

        <div
          style={{
            textAlign: "center",
            zIndex: 1,
            maxWidth: "600px",
            padding: "40px",
            background: "rgba(30, 30, 46, 0.6)",
            backdropFilter: "blur(10px)",
            borderRadius: "20px",
            border: "1px solid rgba(255, 140, 0, 0.2)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
          }}
        >
          <div style={{ marginBottom: "32px" }}>
            <h1
              style={{
                fontSize: "3.5rem",
                marginBottom: "16px",
                background: "linear-gradient(135deg, #FF8C00 0%, #FFB366 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: "700",
              }}
            >
              Sync<span style={{ color: "#FF8C00" }}>Flow</span>
            </h1>
            <p
              style={{
                fontSize: "1.3rem",
                color: "#b0b0b0",
                marginBottom: "12px",
                fontWeight: "500",
              }}
            >
              Decentralized Project Management on Sui
            </p>
            <p style={{ fontSize: "1rem", color: "#888888", lineHeight: "1.6" }}>
              Connect your wallet to start collaborating on blockchain-powered projects
            </p>
          </div>

          <div style={{ marginBottom: "32px" }}>
            <ConnectButton />
          </div>

          <div
            style={{
              paddingTop: "24px",
              borderTop: "1px solid rgba(255, 140, 0, 0.15)",
            }}
          >
            <p style={{ fontSize: "0.9rem", color: "#999", marginBottom: "16px" }}>
              Don't have a Sui wallet yet?
            </p>
            <a
              href="https://slush.app/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 24px",
                background: "rgba(255, 140, 0, 0.1)",
                border: "1px solid #FF8C00",
                borderRadius: "8px",
                color: "#FF8C00",
                textDecoration: "none",
                fontSize: "1rem",
                fontWeight: "600",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255, 140, 0, 0.2)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255, 140, 0, 0.1)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <i className="fas fa-wallet"></i>
              Get Slush Wallet
            </a>
          </div>
        </div>

        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0) translateX(0); }
            50% { transform: translateY(-20px) translateX(10px); }
          }
        `}</style>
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
