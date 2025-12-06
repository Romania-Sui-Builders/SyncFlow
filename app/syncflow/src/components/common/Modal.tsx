import React from "react";

export interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, title, onClose, children, footer }) => {
  return (
    <div className={`modal ${isOpen ? "active" : ""}`} onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

export interface FormProps {
  onSubmit: (e: React.FormEvent) => void;
  children: React.ReactNode;
}

export const Form: React.FC<FormProps> = ({ onSubmit, children }) => (
  <form onSubmit={onSubmit}>{children}</form>
);

export interface FormGroupProps {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}

export const FormGroup: React.FC<FormGroupProps> = ({ label, required, error, children }) => (
  <div className="form-group">
    <label className="form-label">
      {label}
      {required && <span style={{ color: "var(--danger-color)" }}> *</span>}
    </label>
    {children}
    {error && <small style={{ color: "var(--danger-color)" }}>{error}</small>}
  </div>
);

export interface FormInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  ...props
}) => (
  <FormGroup label={label} error={error} required={props.required}>
    <input className="form-input" {...props} />
  </FormGroup>
);

export interface FormTextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const FormTextArea: React.FC<FormTextAreaProps> = ({
  label,
  error,
  ...props
}) => (
  <FormGroup label={label} error={error} required={props.required}>
    <textarea className="form-textarea" {...props} />
  </FormGroup>
);

export interface FormSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Array<{ value: string; label: string }>;
  error?: string;
}

export const FormSelect: React.FC<FormSelectProps> = ({
  label,
  options,
  error,
  ...props
}) => (
  <FormGroup label={label} error={error} required={props.required}>
    <select className="form-select" {...props}>
      <option value="">Select {label.toLowerCase()}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </FormGroup>
);
