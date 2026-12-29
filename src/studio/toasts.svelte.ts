// Reactive toast & Cmd+Z undo state for Studio workspaces (replaces browser window.confirm).

export type ToastTone = 'neutral' | 'positive' | 'caution' | 'danger';

export interface ToastItem {
	id: string;
	message: string;
	detail?: string;
	tone: ToastTone;
	undoLabel?: string;
	onUndo?: () => void | Promise<void>;
	durationMs: number;
}

export interface PushToastOptions {
	message: string;
	detail?: string;
	tone?: ToastTone;
	undoLabel?: string;
	onUndo?: () => void | Promise<void>;
	durationMs?: number;
}

let items = $state<ToastItem[]>([]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function getToasts(): ToastItem[] {
	return items;
}

export function dismissToast(id: string): void {
	const t = timers.get(id);
	if (t) {
		clearTimeout(t);
		timers.delete(id);
	}
	items = items.filter((item) => item.id !== id);
}

export function pushToast(opts: PushToastOptions): string {
	const id = `toast-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
	const durationMs = opts.durationMs ?? (opts.onUndo ? 6000 : 4000);
	const item: ToastItem = {
		id,
		message: opts.message,
		detail: opts.detail,
		tone: opts.tone ?? 'neutral',
		undoLabel: opts.undoLabel ?? (opts.onUndo ? 'Undo' : undefined),
		onUndo: opts.onUndo,
		durationMs
	};
	items = [...items.slice(-4), item];
	if (durationMs > 0 && typeof setTimeout !== 'undefined') {
		timers.set(
			id,
			setTimeout(() => dismissToast(id), durationMs)
		);
	}
	return id;
}

export async function triggerToastUndo(id?: string): Promise<boolean> {
	const target = id
		? items.find((i) => i.id === id && i.onUndo)
		: [...items].reverse().find((i) => i.onUndo);
	if (!target || !target.onUndo) return false;
	const fn = target.onUndo;
	dismissToast(target.id);
	await fn();
	return true;
}
