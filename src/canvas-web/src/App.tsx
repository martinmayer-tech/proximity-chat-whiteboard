import { listNotes, setNoteText } from "board-model";
import type { Note } from "board-model";
import { joinSpace, type Chat, type ChatDebug } from "proximity-client";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { apiBaseFrom } from "./agent-tokens.ts";
import { authConfig, createUserManager, displayName, useAuth, type AuthConfig } from "./auth.ts";
import { createMemberClient } from "./board-members.ts";
import { boardNameFromHash, inviteFromHash, newBoardHash } from "./board-name.ts";
import { BoardView } from "./board-view.ts";
import { BoardVoice } from "./board-voice.ts";
import { screenToWorld, type Camera } from "./camera.ts";
import { createCursorThrottle, CursorLayer, remoteCursors } from "./cursors.ts";
import { JoinBoard } from "./JoinBoard.tsx";
import { MembersPanel } from "./MembersPanel.tsx";
import { BOARD_START_FAILED, BOARD_START_LIMIT_MS, BOARD_STOPPED, connectionNotice, resetNoticeText, startWithin } from "./notices.ts";
import { keepsOff, RefusedPage } from "./RefusedPage.tsx";
import { proximityUrlFrom, syncUrlFrom } from "./settings.ts";
import { ticketSource } from "./space-ticket.ts";
import { createSync, useConnectionStatus, useRefusal } from "./sync.ts";
import type { Sync, SyncAuth } from "./sync.ts";
import { TokenPanel } from "./TokenPanel.tsx";
import { VoiceBar } from "./VoiceBar.tsx";

declare global {
  interface Window {
    /** Test hook. Reads board state without pixel checks. */
    __board?: {
      listNotes: () => Note[];
      camera: () => Camera;
      setNoteText: (id: string, text: string) => void;
      remoteCursors: () => Array<{ name: string; colour: string; x: number; y: number; voice: string }>;
    };
    /** Test hook. Reads voice without audio checks by ear. */
    __voice?: {
      status: () => string;
      muted: () => boolean;
      peerId: () => string | undefined;
      people: () => Chat["people"];
      hearing: () => Chat["hearing"];
      levels: () => ReturnType<ChatDebug["levels"]> | undefined;
      targets: () => ReturnType<ChatDebug["targets"]> | undefined;
      stats: () => ReturnType<ChatDebug["stats"]>;
    };
  }
}

function Board({ sync, voice, reset }: { sync: Sync; voice: BoardVoice; reset: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [noteCount, setNoteCount] = useState(() => listNotes(sync.doc).length);
  const status = useConnectionStatus(sync.provider);
  const refusal = useRefusal(sync.refusal);
  const notice = connectionNotice(status, refusal, location.origin);
  const reapplied = useSyncExternalStore(sync.subscribeReapplied, sync.reapplied);
  const [boardError, setBoardError] = useState<string | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const overlay = overlayRef.current;
    if (!host || !overlay) return;
    let cancelled = false;
    let view: BoardView | undefined;
    const start = BoardView.create(host, overlay, sync.doc, (notes) => setNoteCount(notes.length));
    // A start past the limit shows the message, and a late success still shows the board (ADR-0020).
    const onLate = () => {
      if (!cancelled) setBoardError(BOARD_START_FAILED);
    };
    void startWithin(start, BOARD_START_LIMIT_MS, onLate).then((created) => {
      if (cancelled) {
        created.destroy();
        return;
      }
      view = created;
      setBoardError(null);
      created.onSurfaceLost = (lost) => setBoardError(lost ? BOARD_STOPPED : null);
      const awareness = sync.provider.awareness;
      const cursors = () =>
        awareness ? remoteCursors(awareness.getStates(), awareness.clientID, created.currentCamera, (userId) => voice.voiceOf(userId)) : [];
      const drawCursors = () => layer.render(cursors());
      created.onPointerWorld = (world) => {
        throttle.push(world);
        voice.position.pointer(world);
      };
      voice.position.setViewCentre(() => screenToWorld(created.currentCamera, { x: host.clientWidth / 2, y: host.clientHeight / 2 }));
      created.onCameraChange = () => {
        drawCursors();
        voice.position.cameraMoved();
      };
      awareness?.on("change", drawCursors);
      const stopMarks = voice.subscribe(drawCursors);
      stopCursors = () => {
        awareness?.off("change", drawCursors);
        stopMarks();
        voice.position.setViewCentre(null);
      };
      // A board switch destroys the document first, so the open editor commits in the sync's flush (ADR-0055).
      stopFlush = sync.beforeDestroy(() => created.flush());
      if (import.meta.env.DEV) {
        window.__board = {
          listNotes: () => listNotes(sync.doc),
          camera: () => created.currentCamera,
          setNoteText: (id: string, text: string) => setNoteText(sync.doc, id, text),
          remoteCursors: () => cursors().map(({ name, colour, x, y, voice }) => ({ name, colour, x, y, voice })),
        };
      }
    }, (error: unknown) => {
      if (cancelled) return;
      console.error("The board could not start its drawing surface", error);
      setBoardError(BOARD_START_FAILED);
    });
    const layer = new CursorLayer(overlay);
    const throttle = createCursorThrottle((cursor) => sync.provider.awareness?.setLocalStateField("cursor", cursor));
    let stopCursors = () => {};
    let stopFlush = () => {};
    return () => {
      cancelled = true;
      throttle.cancel();
      stopCursors();
      stopFlush();
      layer.destroy();
      view?.destroy();
      if (import.meta.env.DEV) delete window.__board;
    };
  }, [sync, voice]);

  return (
    <div className="board" ref={hostRef}>
      <div className="overlay" ref={overlayRef} />
      <VoiceBar voice={voice} awareness={sync.provider.awareness} />
      {boardError && (
        <div className="board-error" data-testid="board-error" role="alert">
          {boardError}
        </div>
      )}
      {noteCount === 0 && !boardError && (
        <div className="empty-hint" data-testid="empty-hint">
          Double-click to add a note
        </div>
      )}
      {notice && (
        <div className="connection-banner" data-testid="connection-banner" data-kind={notice.kind} role="alert">
          {notice.text}
        </div>
      )}
      {reset && reapplied !== null && (
        <div className="connection-banner" data-testid="reset-banner" data-kind="reset" role="status">
          {resetNoticeText(reapplied)}
        </div>
      )}
    </div>
  );
}

interface BoardPageProps {
  boardName: string;
  auth?: SyncAuth;
  /** Runs with the board name each time the server lets the person in. */
  onOpened?: (boardName: string) => void;
}

/** The voice of one board. The page joins its space once sync-server lets the person in (ADR-0103). */
function createVoice(boardName: string, auth: SyncAuth | undefined): BoardVoice {
  const base = apiBaseFrom(syncUrlFrom(import.meta.env.VITE_SYNC_URL, location.hostname));
  return new BoardVoice(
    {
      url: proximityUrlFrom(import.meta.env.VITE_PROXIMITY_URL),
      space: boardName,
      auth: auth && { accessToken: auth.token, ticket: ticketSource(base, boardName, auth.token), userId: auth.subject },
      debug: import.meta.env.DEV,
    },
    { joinSpace, random: Math.random },
  );
}

/** Test hooks exist in dev builds only, so the bundler drops them from production (ADR-0018). */
function useVoiceHook(voice: BoardVoice): void {
  useEffect(() => {
    // A page that offers no voice has nothing to read.
    if (!import.meta.env.DEV || !voice.view.offered) return;
    window.__voice = {
      status: () => voice.view.status,
      muted: () => voice.view.muted,
      peerId: () => voice.chat?.me.peerId,
      people: () => voice.chat?.people ?? [],
      hearing: () => voice.chat?.hearing ?? [],
      levels: () => voice.chat?.debug?.levels(),
      targets: () => voice.chat?.debug?.targets(),
      stats: () => voice.chat?.debug?.stats() ?? Promise.resolve([]),
    };
    return () => {
      delete window.__voice;
    };
  }, [voice]);
}

function BoardPage({ boardName, auth, onOpened }: BoardPageProps) {
  const [sync, setSync] = useState<Sync | null>(null);
  const [reset, setReset] = useState<{ generation: number; pending: Note[]; renewed: boolean } | null>(null);
  // Voice belongs to the page, not to the sync, so a history reset keeps the call (ADR-0103).
  const voice = useMemo(() => createVoice(boardName, auth), [boardName, auth]);
  useEffect(() => () => voice.close(), [voice]);
  useVoiceHook(voice);
  useEffect(() => {
    const created = createSync(boardName, auth, {
      pending: reset?.pending,
      onReset: (pending) => setReset((r) => ({ generation: (r?.generation ?? 0) + 1, pending, renewed: false })),
      // An expired token rebuilds the provider with no banner (ADR-0083).
      onRenew: (pending) => setReset((r) => ({ generation: (r?.generation ?? 0) + 1, pending, renewed: true })),
    });
    // The first opening of a board claims it, so a ticket before that would find no member.
    created.provider.on("authenticated", () => {
      voice.connect();
      onOpened?.(boardName);
    });
    const stopRefusal = created.refusal.subscribe(() => {
      if (keepsOff(created.refusal.reason())) voice.close();
    });
    // The effect owns the socket's lifetime, so it hands the new sync to render.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one update per board, auth or reset change
    setSync(created);
    return () => {
      stopRefusal();
      created.destroy();
    };
  }, [boardName, auth, onOpened, voice, reset?.generation, reset?.pending]);
  return sync ? <OpenBoard sync={sync} voice={voice} reset={reset !== null && !reset.renewed} /> : null;
}

function startNewBoard(): void {
  location.hash = newBoardHash();
}

/** The board, or the page for a person whom the server keeps off it (ADR-0093). */
function OpenBoard({ sync, voice, reset }: { sync: Sync; voice: BoardVoice; reset: boolean }) {
  const refusal = useRefusal(sync.refusal);
  if (keepsOff(refusal)) return <RefusedPage reason={refusal} onNewBoard={startNewBoard} />;
  return <Board sync={sync} voice={voice} reset={reset} />;
}

function useHash(): [string, () => void] {
  const [hash, setHash] = useState(() => location.hash);
  const read = useCallback(() => setHash(location.hash), []);
  useEffect(() => {
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [read]);
  return [hash, read];
}

/** The board behind sign-in. Shows a Sign in button until the person has a session. */
function SignedInApp({ config }: { config: AuthConfig }) {
  const manager = useMemo(() => createUserManager(config), [config]);
  const auth = useAuth(manager);
  const [hash, readHash] = useHash();
  const boardName = boardNameFromHash(hash);
  const invite = inviteFromHash(hash);
  const signedIn = auth.status === "signed-in" ? auth : null;
  const [panel, setPanel] = useState<"members" | "tokens" | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const syncAuth = useMemo<SyncAuth | undefined>(
    () =>
      signedIn
        ? { token: signedIn.accessToken, onRefused: signedIn.expire, onRenewed: signedIn.onRenewed, subject: signedIn.user.profile.sub }
        : undefined,
    // A new user object after silent renewal keeps the same socket, which sends the new token (ADR-0092).
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the user id on purpose
    [signedIn?.user.profile.sub],
  );

  const memberClient = useMemo(
    () => (syncAuth ? createMemberClient(apiBaseFrom(syncUrlFrom(import.meta.env.VITE_SYNC_URL, location.hostname)), boardName, syncAuth.token) : null),
    [syncAuth, boardName],
  );

  if (auth.status === "loading") return null;
  if (auth.status === "signed-out") {
    return (
      <div className="signed-out">
        <h1>Proximity Chat Whiteboard</h1>
        {auth.startedElsewhere && (
          <p data-testid="started-elsewhere" role="status">
            You started to sign in from another tab. Go back to that tab to open your board, or sign in here.
          </p>
        )}
        <button type="button" data-testid="sign-in" onClick={auth.signIn}>
          Sign in
        </button>
      </div>
    );
  }
  const toggle = (name: "members" | "tokens") => setPanel(panel === name ? null : name);
  return (
    <>
      {invite !== null && memberClient ? (
        <JoinBoard key={hash} client={memberClient} invite={invite} onJoined={readHash} onNewBoard={startNewBoard} />
      ) : (
        <BoardPage key={boardName} boardName={boardName} auth={syncAuth} onOpened={setOpened} />
      )}
      <div className="account-bar" data-testid="account-bar">
        <span data-testid="user-name">{displayName(auth.user)}</span>
        <button type="button" data-testid="members-toggle" aria-expanded={panel === "members"} onClick={() => toggle("members")}>
          Members
        </button>
        <button type="button" data-testid="token-toggle" aria-expanded={panel === "tokens"} onClick={() => toggle("tokens")}>
          Agent tokens
        </button>
        <button type="button" data-testid="sign-out" onClick={auth.signOut}>
          Sign out
        </button>
      </div>
      {panel === "members" && memberClient && (
        // A list from before the person claimed or joined the board is a refusal, so an opened board loads it again.
        <MembersPanel key={`members:${boardName}:${opened === boardName}`} client={memberClient} boardName={boardName} />
      )}
      {panel === "tokens" && <TokenPanel accessToken={auth.accessToken} boardName={boardName} />}
    </>
  );
}

const config = authConfig();

/** The board with sign-in off, for local use. */
function OpenApp() {
  const [hash] = useHash();
  const boardName = boardNameFromHash(hash);
  return <BoardPage key={boardName} boardName={boardName} />;
}

export function App() {
  return config ? <SignedInApp config={config} /> : <OpenApp />;
}
