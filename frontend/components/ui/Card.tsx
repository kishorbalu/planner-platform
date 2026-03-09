import { HTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export default function Card({ children, className, ...props }: Props) {
  return (
    <div
      className={clsx("bg-white rounded-xl border border-gray-200 p-6 shadow-sm", className)}
      {...props}
    >
      {children}
    </div>
  );
}
