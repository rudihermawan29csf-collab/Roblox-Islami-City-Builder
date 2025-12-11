import React from 'react';

interface RobloxButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  fullWidth?: boolean;
}

export const RobloxButton: React.FC<RobloxButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const baseStyles = "relative font-bold py-3 px-6 rounded-lg border-b-4 transition-all active:border-b-0 active:translate-y-1 focus:outline-none focus:ring-4 focus:ring-offset-2";
  
  const variants = {
    primary: "bg-blue-500 hover:bg-blue-400 border-blue-700 text-white focus:ring-blue-500",
    secondary: "bg-slate-200 hover:bg-slate-100 border-slate-400 text-slate-800 focus:ring-slate-400",
    danger: "bg-red-500 hover:bg-red-400 border-red-700 text-white focus:ring-red-500",
    success: "bg-green-500 hover:bg-green-400 border-green-700 text-white focus:ring-green-500",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
