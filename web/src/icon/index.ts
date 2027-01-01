// northernlights-ui/icon. The interface is declared here, not re-exported: an app's augmentation only merges with a
// declaration in the module it names.
export interface AppIcons {
	/** No icon: it keeps this a type of its own, not "anything", before an app has added its names. */
	'': never;
}
export type IconName = Exclude<keyof AppIcons, ''>;
export { Icon } from './Icon.tsx';
export { Mark, type PartIcon } from './Mark.tsx';
export { registerIcons } from './registry.ts';
