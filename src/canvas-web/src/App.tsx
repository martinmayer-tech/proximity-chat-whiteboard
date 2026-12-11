import { WebSocketStatus } from "@hocuspocus/provider";
import { listNotes, setNoteText } from "board-model";
import type { Note } from "board-model";
import { useEffect, useRef, useState } from "react";
import { boardNameFromHash } from "./board-name.ts";
import { BoardView } from "./board-view.ts";
import type { Camera } from "./camera.ts";
import { createSync, useConnectionStatus } from "./sync.ts";
import type { Sync } from "./sync.ts";

declare global {
  interface Window {
    /** Test hook. Reads board state without pixel checks. */
    __board?: { listNotes: () => Note[]; camera: () => Camera; setNoteText: (id: string, text: string) => void };
  }
}

function Board({ sync }: { sync: Sync }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [noteCount, setNoteCount] = useState(() => listNotes(sync.doc).length);
  const status = useConnectionStatus(sync.provider);

  useEffect(() => {
    const host = hostRef.current;
    const overlay = overlayRef.current;
    if (!host || !overlay) return;
    let cancelled = false;
    let view: BoardView | undefined;
    void BoardView.create(host, overlay, sync.doc, (notes) => setNoteCount(notes.length)).then((created) => {
      if (cancelled) {
        created.destroy();
        return;
      }
      view = created;
      window.__board = {
        listNotes: () => listNotes(sync.doc),
        camera: () => created.currentCamera,
        setNoteText: (id: string, text: string) => setNoteText(sync.doc, id, text),
      };
    });
    return () => {
      cancelled = true;
      view?.destroy();
      delete window.__board;
    };
  }, [sync]);

  return (
    <div className="board" ref={hostRef}>
      <div className="overlay" ref={overlayRef} />
      {noteCount === 0 && (
        <div className="empty-hint" data-testid="empty-hint">
          Double-click to add a note
        </div>
      )}
      {status !== WebSocketStatus.Connected && (
        <div className="connection-banner" data-testid="connection-banner">
          Disconnected, retrying
        </div>
      )}
    </div>
  );
}

function BoardPage({ boardName }: { boardName: string }) {
  const [sync, setSync] = useState<Sync | null>(null);
  useEffect(() => {
    const created = createSync(boardName);
    setSync(created);
    return () => created.destroy();
  }, [boardName]);
  return sync ? <Board sync={sync} /> : null;
}

export function App() {
  const [boardName, setBoardName] = useState(() => boardNameFromHash(location.hash));
  useEffect(() => {
    const onHashChange = () => setBoardName(boardNameFromHash(location.hash));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  return <BoardPage key={boardName} boardName={boardName} />;
}
