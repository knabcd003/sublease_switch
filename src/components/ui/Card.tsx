import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export default function Card({ children, className, onClick, hover }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white rounded-2xl border border-gray-200 shadow-sm",
        hover && "hover:shadow-md hover:border-gray-300 transition-all duration-150 cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
}
