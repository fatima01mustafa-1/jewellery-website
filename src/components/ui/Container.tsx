import { type ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export function Container({ children, className = "" }: ContainerProps) {
  return (
    <div className={`px-margin-desktop max-w-container-max mx-auto w-full ${className}`}>
      {children}
    </div>
  );
}
