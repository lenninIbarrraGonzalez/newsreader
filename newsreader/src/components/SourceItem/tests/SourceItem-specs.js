import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';
import SourceItem from '../SourceItem';

const makeSource = (overrides = {}) => ({
	id: 'test-id',
	label: 'Test Source',
	category: 'World',
	rawUrl: 'https://example.com/rss',
	...overrides,
});

describe('SourceItem', () => {
	test('renders without crashing', () => {
		render(<SourceItem source={makeSource()} onSelect={jest.fn()} />);
	});

	test('displays the source label', () => {
		render(<SourceItem source={makeSource({label: 'BBC World News'})} onSelect={jest.fn()} />);
		expect(screen.getByText('BBC World News')).toBeInTheDocument();
	});

	test('displays the category badge', () => {
		render(<SourceItem source={makeSource({category: 'Tech'})} onSelect={jest.fn()} />);
		expect(screen.getByText('Tech')).toBeInTheDocument();
	});

	test('calls onSelect with the source object when clicked', () => {
		const onSelect = jest.fn();
		const source = makeSource();
		render(<SourceItem source={source} onSelect={onSelect} />);
		fireEvent.click(screen.getByText('Test Source'));
		expect(onSelect).toHaveBeenCalledTimes(1);
		expect(onSelect).toHaveBeenCalledWith(source);
	});

	test('applies World category color #2196f3', () => {
		render(<SourceItem source={makeSource({category: 'World'})} onSelect={jest.fn()} />);
		const badge = screen.getByText('World');
		// jsdom normalizes hex colors to rgb
		expect(badge.style.backgroundColor).toBe('rgb(33, 150, 243)');
	});

	test('applies Tech category color #9c27b0', () => {
		render(<SourceItem source={makeSource({category: 'Tech'})} onSelect={jest.fn()} />);
		const badge = screen.getByText('Tech');
		expect(badge.style.backgroundColor).toBe('rgb(156, 39, 176)');
	});

	test('applies Reddit category color #ff5722', () => {
		render(<SourceItem source={makeSource({category: 'Reddit'})} onSelect={jest.fn()} />);
		const badge = screen.getByText('Reddit');
		expect(badge.style.backgroundColor).toBe('rgb(255, 87, 34)');
	});

	test('applies Science category color #4caf50', () => {
		render(<SourceItem source={makeSource({category: 'Science'})} onSelect={jest.fn()} />);
		const badge = screen.getByText('Science');
		expect(badge.style.backgroundColor).toBe('rgb(76, 175, 80)');
	});

	test('applies fallback color #555 for unknown category', () => {
		render(<SourceItem source={makeSource({category: 'Unknown'})} onSelect={jest.fn()} />);
		const badge = screen.getByText('Unknown');
		expect(badge.style.backgroundColor).toBe('rgb(85, 85, 85)');
	});
});
