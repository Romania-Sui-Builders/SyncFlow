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
          alignItems: "center",
          justifyContent: "space-between",
          height: "100vh",
          background: "#0a0a0a",
          color: "#f5f5f5",
          fontFamily: "'Montserrat', sans-serif",
          position: "relative",
          overflow: "hidden",
          padding: "0 8%",
        }}
      >
        {/* Animated falling stars background */}
        <div className="stars-container">
          {[...Array(35)].map((_, i) => (
            <div
              key={i}
              className="falling-star"
              style={{
                left: `${(i * 2.85)}%`,
                animationDelay: `${-Math.random() * 10}s`,
                animationDuration: `${6 + Math.random() * 3}s`,
              }}
            />
          ))}
        </div>

        {/* Left side - Wallet connection */}
        <div
          className="landing-left"
          style={{
            flex: 1,
            zIndex: 1,
            maxWidth: "500px",
          }}
        >
          <h1
            style={{
              fontSize: "3.5rem",
              marginBottom: "24px",
              background: "linear-gradient(135deg, #FF8C00 0%, #FFB366 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: "700",
              lineHeight: "1.2",
            }}
          >
            Welcome to<br />Sync<span style={{ color: "#FF8C00" }}>Flow</span>
          </h1>
          
          <p
            style={{
              fontSize: "1.2rem",
              color: "#b0b0b0",
              marginBottom: "40px",
              lineHeight: "1.8",
            }}
          >
            Decentralized project management powered by the Sui blockchain
          </p>

          <div style={{ marginBottom: "24px" }}>
            <ConnectButton />
          </div>

          <div
            style={{
              paddingTop: "24px",
              borderTop: "1px solid rgba(255, 140, 0, 0.2)",
              marginTop: "32px",
            }}
          >
            <p style={{ fontSize: "0.95rem", color: "#888", marginBottom: "16px" }}>
              Don't have a wallet?
            </p>
            <a
              href="https://slush.app/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                padding: "14px 28px",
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

        {/* Right side - Features */}
        <div
          className="landing-right"
          style={{
            flex: 1,
            zIndex: 1,
            maxWidth: "550px",
            padding: "40px",
            background: "rgba(15, 15, 15, 0.7)",
            backdropFilter: "blur(10px)",
            borderRadius: "24px",
            border: "1px solid rgba(255, 140, 0, 0.2)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.5)",
          }}
        >
          <h2
            style={{
              fontSize: "2rem",
              marginBottom: "32px",
              color: "#FF8C00",
              fontWeight: "700",
            }}
          >
            What We Do
          </h2>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div style={{ display: "flex", gap: "16px" }}>
              <div
                style={{
                  minWidth: "48px",
                  height: "48px",
                  background: "linear-gradient(135deg, #FF8C00 0%, #FFB366 100%)",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                }}
              >
                🔗
              </div>
              <div>
                <h3 style={{ fontSize: "1.2rem", marginBottom: "8px", color: "#fff" }}>
                  Blockchain-Powered
                </h3>
                <p style={{ color: "#b0b0b0", lineHeight: "1.6" }}>
                  Built on Sui blockchain for true ownership and transparency of your projects
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "16px" }}>
              <div
                style={{
                  minWidth: "48px",
                  height: "48px",
                  background: "linear-gradient(135deg, #FF8C00 0%, #FFB366 100%)",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                }}
              >
                👥
              </div>
              <div>
                <h3 style={{ fontSize: "1.2rem", marginBottom: "8px", color: "#fff" }}>
                  Team Collaboration
                </h3>
                <p style={{ color: "#b0b0b0", lineHeight: "1.6" }}>
                  Invite admins and contributors, manage permissions, and work together seamlessly
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "16px" }}>
              <div
                style={{
                  minWidth: "48px",
                  height: "48px",
                  background: "linear-gradient(135deg, #FF8C00 0%, #FFB366 100%)",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                }}
              >
                ✅
              </div>
              <div>
                <h3 style={{ fontSize: "1.2rem", marginBottom: "8px", color: "#fff" }}>
                  Task Management
                </h3>
                <p style={{ color: "#b0b0b0", lineHeight: "1.6" }}>
                  Create, track, and complete tasks with deadlines, statuses, and subtasks
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "16px" }}>
              <div
                style={{
                  minWidth: "48px",
                  height: "48px",
                  background: "linear-gradient(135deg, #FF8C00 0%, #FFB366 100%)",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                }}
              >
                🔒
              </div>
              <div>
                <h3 style={{ fontSize: "1.2rem", marginBottom: "8px", color: "#fff" }}>
                  Decentralized & Secure
                </h3>
                <p style={{ color: "#b0b0b0", lineHeight: "1.6" }}>
                  No central authority. Your data is on-chain, immutable, and under your control
                </p>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          .stars-container {
            position: absolute;
            width: 100%;
            height: 100%;
            top: 0;
            left: 0;
            pointer-events: none;
          }
          
          .falling-star {
            position: absolute;
            width: 1px;
            height: 80px;
            top: -100px;
            background: linear-gradient(to bottom, 
              rgba(255, 140, 0, 0) 0%, 
              rgba(255, 180, 50, 0.7) 25%, 
              #FF8C00 50%, 
              rgba(255, 140, 0, 0.6) 75%, 
              rgba(255, 140, 0, 0) 100%
            );
            box-shadow: 0 0 4px #FF8C00, 0 0 8px rgba(255, 140, 0, 0.4);
            animation: rainFall linear infinite;
          }
          
          .landing-left {
            animation: slideInLeft 1s ease-out;
          }
          
          .landing-right {
            animation: slideInRight 1s ease-out;
          }
          
          @keyframes slideInLeft {
            from {
              opacity: 0;
              transform: translateX(-100px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          
          @keyframes slideInRight {
            from {
              opacity: 0;
              transform: translateX(100px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          
          @keyframes rainFall {
            0% {
              transform: translateY(-100px);
              opacity: 0;
            }
            10% {
              opacity: 1;
            }
            90% {
              opacity: 0.8;
            }
            100% {
              transform: translateY(calc(100vh + 100px));
              opacity: 0;
            }
          }
          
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
