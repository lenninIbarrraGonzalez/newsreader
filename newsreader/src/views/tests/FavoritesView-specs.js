import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';
import FavoritesView from '../FavoritesView';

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

const mockFavs = (overrides = {}) => ({
	favorites: mockFavorites,
	clearAll: jest.fn(),
	...overrides,
});

describe('FavoritesView', () => {
	test('renders without crashing', () => {
		render(<FavoritesView favs={mockFavs()} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
	});

	test('shows empty state when no favorites', () => {
		render(
			<FavoritesView
				favs={mockFavs({favorites: []})}
				onSelectArticle={jest.fn()}
				onBack={jest.fn()}
			/>
		);
		expect(screen.getByText(/No favorites saved yet/i)).toBeInTheDocument();
	});

	test('renders list of favorite articles', () => {
		render(<FavoritesView favs={mockFavs()} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText('Saved Article One')).toBeInTheDocument();
		expect(screen.getByText('Saved Article Two')).toBeInTheDocument();
	});

	test('shows singular "article" in subtitle for 1 favorite', () => {
		render(
			<FavoritesView
				favs={mockFavs({favorites: [mockFavorites[0]]})}
				onSelectArticle={jest.fn()}
				onBack={jest.fn()}
			/>
		);
		expect(screen.getByText('1 saved article')).toBeInTheDocument();
	});

	test('shows plural "articles" in subtitle for multiple favorites', () => {
		render(<FavoritesView favs={mockFavs()} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText('2 saved articles')).toBeInTheDocument();
	});

	test('shows 0 saved articles in subtitle when empty', () => {
		render(
			<FavoritesView
				favs={mockFavs({favorites: []})}
				onSelectArticle={jest.fn()}
				onBack={jest.fn()}
			/>
		);
		expect(screen.getByText('0 saved articles')).toBeInTheDocument();
	});

	test('shows Clear All button when favorites exist', () => {
		render(<FavoritesView favs={mockFavs()} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText('Clear All')).toBeInTheDocument();
	});

	test('does not show Clear All button when empty', () => {
		render(
			<FavoritesView
				favs={mockFavs({favorites: []})}
				onSelectArticle={jest.fn()}
				onBack={jest.fn()}
			/>
		);
		expect(screen.queryByText('Clear All')).not.toBeInTheDocument();
	});

	test('calls clearAll when Clear All is clicked', () => {
		const clearAll = jest.fn();
		render(
			<FavoritesView favs={mockFavs({clearAll})} onSelectArticle={jest.fn()} onBack={jest.fn()} />
		);
		fireEvent.click(screen.getByText('Clear All'));
		expect(clearAll).toHaveBeenCalledTimes(1);
	});

	test('calls onSelectArticle with article and source when item clicked', () => {
		const onSelectArticle = jest.fn();
		render(<FavoritesView favs={mockFavs()} onSelectArticle={onSelectArticle} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Saved Article One'));
		expect(onSelectArticle).toHaveBeenCalledWith(
			mockFavorites[0],
			{id: 'src', label: 'Test Source'}
		);
	});

	test('calls onBack when back button clicked', () => {
		const onBack = jest.fn();
		render(<FavoritesView favs={mockFavs()} onSelectArticle={jest.fn()} onBack={onBack} />);
		const backBtn = screen.getAllByRole('button')[0];
		fireEvent.click(backBtn);
		expect(onBack).toHaveBeenCalledTimes(1);
	});

	test('works when favs prop is null', () => {
		render(<FavoritesView favs={null} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText(/No favorites saved yet/i)).toBeInTheDocument();
	});
});
