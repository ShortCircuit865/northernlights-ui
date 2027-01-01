/** @vitest-environment jsdom */
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Button } from './button/Button.tsx';
import { Icon } from './icon/Icon.tsx';
import { registerIcons } from './icon/registry.ts';
import { Loader } from './loader/Loader.tsx';

registerIcons({ add: '<svg width="48" height="48" viewBox="0 0 48 48"></svg>' });
afterEach(cleanup);

describe('the one spelling of size', () => {
	it('is s or m on Button, Icon and Loader', () => {
		const { container } = render(<><Button size="s">Small</Button><Icon name="add" size="s" /><Loader size="s" /></>);
		expect([...container.children].map((e) => e.className.trim())).toEqual(['btn btn-sm', 'icon icon-sm', 'loader loader-sm']);
	});
});
