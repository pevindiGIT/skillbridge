import { useEffect, useState } from "react";

/** The message clears itself; calling notify again restarts the timer. */
export function useToast() {
  const [note, setNote] = useState({ text: "" });

  useEffect(() => {
    if (!note.text) return;
    const timer = setTimeout(() => setNote({ text: "" }), 2300);
    return () => clearTimeout(timer);
  }, [note]);

  return [note.text, (text: string) => setNote({ text })] as const;
}
