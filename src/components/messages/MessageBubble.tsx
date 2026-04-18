import { Message } from "@/types";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
}

export default function MessageBubble({ message, isMine }: MessageBubbleProps) {
  const time = format(parseISO(message.sentAt), "h:mm a");
  return (
    <div className={cn("flex", isMine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-xs lg:max-w-sm rounded-2xl px-4 py-2.5 text-sm",
          isMine
            ? "bg-blue-600 text-white rounded-br-md"
            : "bg-gray-100 text-gray-900 rounded-bl-md"
        )}
      >
        <p className="leading-relaxed">{message.content}</p>
        <p
          className={cn(
            "text-[10px] mt-1",
            isMine ? "text-blue-200" : "text-gray-400"
          )}
        >
          {time}
        </p>
      </div>
    </div>
  );
}
