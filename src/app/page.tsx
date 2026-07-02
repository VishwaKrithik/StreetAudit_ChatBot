"use client";

import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { ChatInterface } from "@/components/chat/ChatInterface";

export default function Home() {
  return (
    <ErrorBoundary>
      <ChatInterface />
    </ErrorBoundary>
  );
}
