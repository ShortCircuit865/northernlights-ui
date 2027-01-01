// Mark: an icon from the app's own set by name, or one of the parts' own drawings (own.ts), which an app can neither
// miss nor replace.
import { Drawing, type DrawingProps } from './Drawing.tsx';
import { Icon } from './Icon.tsx';
import type { IconName } from './index.ts';
import { own } from './own.ts';

/** PartIcon: an app icon by name, or one of the package's own drawings. */
export type PartIcon = IconName | { own: keyof typeof own };

export function Mark({ icon, ...rest }: DrawingProps & { icon: PartIcon }) {
	return typeof icon === 'string'
		? <Icon name={icon} {...rest} />
		: <Drawing source={own[icon.own]} {...rest} />;
}
