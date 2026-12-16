
import React, { createContext, useContext, useState, useCallback } from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaExclamationTriangle, FaTimes } from "react-icons/fa";

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts ] = useState([]);

    const showToast = useCallback( (type = "info", message = "", duration = 4000) => {
        const id = Date.now() + Math.random().toString(36).substring(2, 9);
        const newToast = { id, type, message };

        setToasts((prev) => [...prev, newToast]);

        if(duration > 0 ) {
            setTimeout(() => {
               removeToast(id); 
            }, duration);
        }
      },[]);

      const removeToast = useCallback((id) => {
          setToasts((prev) => prev.filter((t) => t.id !==id));
        }, []);

        return (
        <ToastContext.Provider value={{ showToast, removeToast }}>
            {children}
            <div className="toast-container-fixed">
                {toasts.map((toast) => (
                    <div key={toast.id} className={`custom-toast toast-${toast.type}`}>
                        <div className="toast-icon">
                            {toast.type === "success" && <FaCheckCircle />}
                            {toast.type === "error" && <FaExclamationCircle />}
                            {toast.type === "warning" && <FaExclamationTriangle />}
                            {toast.type === "info" && <FaInfoCircle />}
                        </div>
                        <div className="toast-message">{toast.message}</div>
                        <button
                            type="button"
                            className="toast-close-btn"
                            onClick={() => removeToast(toast.id)}
                            aria-label="Close notification"
                        >
                            <FaTimes />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
      
    
}

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
};

export default ToastProvider;