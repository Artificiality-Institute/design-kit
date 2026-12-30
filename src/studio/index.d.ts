export {
	default as StudioShell,
	type StudioNavItem,
	type StudioNavSection
} from './StudioShell.svelte';
export {
	default as WorkspaceSwitcher,
	type StudioAppLink
} from './WorkspaceSwitcher.svelte';
export { default as SplitWorkspace } from './SplitWorkspace.svelte';
export { default as InspectorSheet } from './InspectorSheet.svelte';
export {
	default as CommandPalette,
	type CommandItem
} from './CommandPalette.svelte';
export {
	default as SegmentedControl,
	type SegmentOption
} from './SegmentedControl.svelte';
export { default as FilterBar } from './FilterBar.svelte';
export {
	default as StatusPill,
	type StatusTone
} from './StatusPill.svelte';
export { default as ToastStack } from './ToastStack.svelte';
export { default as ConfirmPopover } from './ConfirmPopover.svelte';
export { default as InlineEdit } from './InlineEdit.svelte';
export {
	default as AutoSaveIndicator,
	type SaveState
} from './AutoSaveIndicator.svelte';
export {
	default as StudioList,
	type StudioColumn
} from './StudioList.svelte';
export {
	default as ShortcutSheet,
	type ShortcutLegendItem
} from './ShortcutSheet.svelte';
export {
	default as MetricStrip,
	type MetricItem
} from './MetricStrip.svelte';
export {
	default as SuggestedEditsCard,
	type SuggestedFieldEdit
} from './SuggestedEditsCard.svelte';
export {
	default as AssociateCoEditor,
	type CoEditMessage,
	type CoEditPromptChip
} from './AssociateCoEditor.svelte';
export {
	getToasts,
	pushToast,
	dismissToast,
	triggerToastUndo,
	type ToastTone,
	type ToastItem,
	type PushToastOptions
} from './toasts.svelte.js';
export {
	isTypingTarget,
	attachShortcuts,
	type ShortcutBinding
} from './shortcuts.svelte.js';
