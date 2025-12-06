import React from "react";
import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit";

export interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onNotificationClick: () => void;
  onChatClick: () => void;
  notificationCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onNotificationClick,
  onChatClick,
  notificationCount = 0,
}) => {
  const currentAccount = useCurrentAccount();

  const tabs = [
    { id: "dashboard", label: "Project Dashboard" },
    { id: "workdesk", label: "Project Work-desk" },
    { id: "chatroom", label: "Project Chat-room" },
  ];

  const accountName = currentAccount?.address?.slice(0, 6) || "User";
  const accountInitial = accountName.charAt(0).toUpperCase();

  return (
    <>
      <div className="header">
        <div className="header-left">
          <div className="toggle-icon">
            <i className="fas fa-bars"></i>
          </div>
          <div className="logo">
            <span>Sync</span>Flow
          </div>
        </div>
        <div className="header-center">
          {/* Tabs will be handled below */}
        </div>
        <div className="header-right">
          <div
            className={`header-icon notification-icon ${notificationCount > 0 ? "active" : ""}`}
            onClick={onNotificationClick}
            title="Notifications"
            role="button"
            tabIndex={0}
          >
            <i className="fas fa-bell"></i>
            {notificationCount > 0 && (
              <span className="notification-badge">{notificationCount}</span>
            )}
          </div>
          <div
            className="header-icon chatroom-icon"
            onClick={onChatClick}
            title="Chat"
            role="button"
            tabIndex={0}
          >
            <i className="fas fa-comments"></i>
          </div>
          <div className="account-section" title="Wallet">
            <div className="account-name">{accountName}</div>
            <div className="account-icon">{accountInitial}</div>
          </div>
          <div className="wallet-connect">
            <ConnectButton />
          </div>
        </div>
      </div>

      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </>
  );
};
