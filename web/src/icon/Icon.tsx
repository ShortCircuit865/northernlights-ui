// Icon: an icon from the app's own set, by its name.
import { Drawing, type DrawingProps } from './Drawing.tsx';
import type { IconName } from './index.ts';
import { drawingOf } from './registry.ts';

export function Icon({ name, ...rest }: DrawingProps & { name: IconName }) {
	return <Drawing source={drawingOf(name)} {...rest} />;
}
