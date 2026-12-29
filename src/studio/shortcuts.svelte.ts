// Focus-safe keyboard shortcut helpers for Studio triage, navigation, and cheat sheets.

export interface ShortcutBinding {
	/** Key string (lowercase, e.g. 'j', 'k', 'enter', '?') */
	key: string;
	/** Require Cmd (macOS) or Ctrl (Windows/Linux) */
	mod?: boolean;
	shift?: boolean;
	description: string;
	group?: string;
	handler: (event: KeyboardEvent) => void;
}

export function isTypingTarget(target: EventTarget | null): boolean {
	const el = target as HTMLElement | null;
	if (!el || typeof el.tagName !== 'string') return false;
	const tag = el.tagName.toUpperCase();
	if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
	if (el.isContentEditable) return true;
	return Boolean(el.closest?.('[contenteditable="true"]'));
}

export function attachShortcuts(bindings: () => ShortcutBinding[]): () => void {
	if (typeof window === 'undefined') return () => {};
	function onKeydown(e: KeyboardEvent) {
		const modPressed = e.metaKey || e.ctrlKey;
		const typing = isTypingTarget(e.target);
		const keyLower = e.key.toLowerCase();

		for (const b of bindings()) {
			const wantsMod = Boolean(b.mod);
			if (wantsMod !== modPressed) continue;
			if (!wantsMod && e.altKey) continue;
			if (b.shift !== undefined && b.shift !== e.shiftKey && b.key !== '?') continue;
			if (wantsMod ? keyLower !== b.key.toLowerCase() : e.key !== b.key && keyLower !== b.key.toLowerCase()) {
				continue;
			}
			// Plain single-key shortcuts never fire while typing in an input/editor.
			if (!wantsMod && typing) continue;
			e.preventDefault();
			b.handler(e);
			return;
		}
	}
	window.addEventListener('keydown', onKeydown);
	return () => window.removeEventListener('keydown', onKeydown);
}
