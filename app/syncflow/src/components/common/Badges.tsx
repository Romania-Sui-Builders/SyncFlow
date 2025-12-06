import React from "react";

export interface TaskStatusBadgeProps {
  status: number;
  className?: string;
}

const statusMap: Record<number, { label: string; className: string }> = {
  0: { label: "To Do", className: "status-new" },
  1: { label: "In Progress", className: "status-in-progress" },
  2: { label: "In Review", className: "status-review" },
  3: { label: "Done", className: "status-complete" },
};

export const TaskStatusBadge: React.FC<TaskStatusBadgeProps> = ({ status, className = "" }) => {
  const { label, className: statusClass } = statusMap[status] || statusMap[0];
  return (
    <span className={`task-status ${statusClass} ${className}`}>{label}</span>
  );
};

export const LoadingSpinner: React.FC = () => (
  <div className="loading">
    <i className="fas fa-spinner fa-spin"></i> Loading...
  </div>
);

export const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
  <div className="error">
    <i className="fas fa-exclamation-circle"></i> {message}
  </div>
);

export const SuccessMessage: React.FC<{ message: string }> = ({ message }) => (
  <div className="success">
    <i className="fas fa-check-circle"></i> {message}
  </div>
);

export const EmptyState: React.FC<{ icon?: string; message: string }> = ({
  icon = "fas fa-inbox",
  message,
}) => (
  <div className="empty-state">
    <i className={icon}></i>
    <p>{message}</p>
  </div>
);

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "danger" | "outline";
  }
> = ({ variant = "primary", className = "", ...props }) => (
  <button className={`btn btn-${variant} ${className}`} {...props} />
);
