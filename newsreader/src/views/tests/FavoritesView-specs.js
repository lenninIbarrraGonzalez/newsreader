import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';
import FavoritesView from '../FavoritesView';

// VirtualList requires a layout engine not available in jsdom.
// Render all items directly so article content is queryable in tests.
jest.mock('@enact/sandstone/VirtualList', () => ({
	__esModule: true,
	// eslint-disable-next-line no-unused-vars
	default: ({dataSize, renderItem, itemSize, spacing, ...rest}) => (
		<div {...rest}>
			{Array.from({length: dataSize}, (_, i) => renderItem({index: i, key: i}))}
		</div>
	),
}));

jest.mock('../../context/AppContext', () => ({
	useAppContext: jest.fn(),
}));

import {useAppContext} from '../../context/AppContext';

const mockFavorites = [
	{
		id: 'src::https://example.com/1',
		title: 'Saved Article One',
		link: 'https://example.com/1',
		description: 'Description one.',
		pubDate: '6 abr 2026',
		imageUrl: null,
		sourceId: 'src',
		sourceLabel: 'Test Source',
	},
	{
		id: 'src::https://example.com/2',
		title: 'Saved Article Two',
		link: 'https://example.com/2',
		description: 'Description two.',
		pubDate: '5 abr 2026',
		imageUrl: null,
		sourceId: 'src',
		sourceLabel: 'Test Source',
	},
];

const mockContext = (overrides = {}) => ({
	favs: {
		favorites: mockFavorites,
		clearAll: jest.fn(),
	},
	selectArticle: jest.fn(),
	goBack: jest.fn(),
	...overrides,
});

describe('FavoritesView', () => {
	beforeEach(() => {
		useAppContext.mockReturnValue(mockContext());
	});

	test('renders without crashing', () => {
		render(<FavoritesView />);
	});

	test('shows empty state when no favorites', () => {
		useAppContext.mockReturnValue(mockContext({favs: {favorites: [], clearAll: jest.fn()}}));
		render(<FavoritesView />);
		expect(screen.getByText(/No favorites saved yet/i)).toBeInTheDocument();
	});

	test('renders list of favorite articles', () => {
		render(<FavoritesView />);
		expect(screen.getByText('Saved Article One')).toBeInTheDocument();
		expect(screen.getByText('Saved Article Two')).toBeInTheDocument();
	});

	test('shows singular "article" in subtitle for 1 favorite', () => {
		useAppContext.mockReturnValue(mockContext({favs: {favorites: [mockFavorites[0]], clearAll: jest.fn()}}));
		render(<FavoritesView />);
		expect(screen.getByText('1 saved article')).toBeInTheDocument();
	});

	test('shows plural "articles" in subtitle for multiple favorites', () => {
		render(<FavoritesView />);
		expect(screen.getByText('2 saved articles')).toBeInTheDocument();
	});

	test('shows 0 saved articles in subtitle when empty', () => {
		useAppContext.mockReturnValue(mockContext({favs: {favorites: [], clearAll: jest.fn()}}));
		render(<FavoritesView />);
		expect(screen.getByText('0 saved articles')).toBeInTheDocument();
	});

	test('shows Clear All button when favorites exist', () => {
		render(<FavoritesView />);
		expect(screen.getByText('Clear All')).toBeInTheDocument();
	});

	test('does not show Clear All button when empty', () => {
		useAppContext.mockReturnValue(mockContext({favs: {favorites: [], clearAll: jest.fn()}}));
		render(<FavoritesView />);
		expect(screen.queryByText('Clear All')).not.toBeInTheDocument();
	});

	test('calls clearAll when Clear All is clicked', () => {
		const clearAll = jest.fn();
		useAppContext.mockReturnValue(mockContext({favs: {favorites: mockFavorites, clearAll}}));
		render(<FavoritesView />);
		fireEvent.click(screen.getByText('Clear All'));
		expect(clearAll).toHaveBeenCalledTimes(1);
	});

	test('calls selectArticle with article and source when item clicked', () => {
		const selectArticle = jest.fn();
		useAppContext.mockReturnValue(mockContext({selectArticle}));
		render(<FavoritesView />);
		fireEvent.click(screen.getByText('Saved Article One'));
		expect(selectArticle).toHaveBeenCalledWith(
			mockFavorites[0],
			{id: 'src', label: 'Test Source'}
		);
	});

	test('calls goBack when back button clicked', () => {
		const goBack = jest.fn();
		useAppContext.mockReturnValue(mockContext({goBack}));
		render(<FavoritesView />);
		const backBtn = screen.getAllByRole('button')[0];
		fireEvent.click(backBtn);
		expect(goBack).toHaveBeenCalledTimes(1);
	});

	test('works when favs is null', () => {
		useAppContext.mockReturnValue(mockContext({favs: null}));
		render(<FavoritesView />);
		expect(screen.getByText(/No favorites saved yet/i)).toBeInTheDocument();
	});
});
