import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';
import FeedView from '../FeedView';

// Mock useFeed hook
jest.mock('../../hooks/useFeed');
import {useFeed} from '../../hooks/useFeed';

const mockSource = {id: 'bbc', label: 'BBC News', rawUrl: 'https://feeds.bbci.co.uk/rss.xml'};

const mockArticles = [
	{id: '1', title: 'Article One', description: 'Desc 1', pubDate: '6 abr 2026', imageUrl: null, link: 'https://bbc.com/1'},
	{id: '2', title: 'Article Two', description: 'Desc 2', pubDate: '5 abr 2026', imageUrl: null, link: 'https://bbc.com/2'},
];

describe('FeedView', () => {
	beforeEach(() => {
		useFeed.mockReset();
	});

	test('renders without crashing with empty feed', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
	});

	test('renders Spinner while loading', () => {
		useFeed.mockReturnValue({items: [], loading: true, error: null, reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		// Spinner from Sandstone renders — check loading state is applied
		expect(screen.queryByText('No articles found.')).not.toBeInTheDocument();
	});

	test('shows error message when error is set', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: 'Network failed', reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText(/Could not load feed/i)).toBeInTheDocument();
		expect(screen.getByText(/Network failed/i)).toBeInTheDocument();
	});

	test('shows Try Again button when error is set', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: 'Error', reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText('Try Again')).toBeInTheDocument();
	});

	test('calls reload when Try Again is clicked', () => {
		const reload = jest.fn();
		useFeed.mockReturnValue({items: [], loading: false, error: 'Error', reload});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Try Again'));
		expect(reload).toHaveBeenCalledTimes(1);
	});

	test('renders article list when items are loaded', () => {
		useFeed.mockReturnValue({items: mockArticles, loading: false, error: null, reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText('Article One')).toBeInTheDocument();
		expect(screen.getByText('Article Two')).toBeInTheDocument();
	});

	test('shows empty state when items array is empty', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText('No articles found.')).toBeInTheDocument();
	});

	test('calls onSelectArticle with article and source when item clicked', () => {
		const onSelectArticle = jest.fn();
		useFeed.mockReturnValue({items: mockArticles, loading: false, error: null, reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={onSelectArticle} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Article One'));
		expect(onSelectArticle).toHaveBeenCalledWith(mockArticles[0], mockSource);
	});

	test('shows article count in subtitle when items loaded', () => {
		useFeed.mockReturnValue({items: mockArticles, loading: false, error: null, reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText('2 articles')).toBeInTheDocument();
	});

	test('renders source label as header title', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		expect(screen.getByText('BBC News')).toBeInTheDocument();
	});

	test('calls onBack when back button is clicked', () => {
		const onBack = jest.fn();
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload: jest.fn()});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={onBack} />);
		// Back button is iconOnly — find by tooltipText attribute or first button
		const backBtn = screen.getAllByRole('button').find(
			(btn) => btn.getAttribute('aria-label') === 'Back' || btn.closest('[aria-label="Back"]')
		) || screen.getAllByRole('button')[0];
		fireEvent.click(backBtn);
		expect(onBack).toHaveBeenCalledTimes(1);
	});

	test('calls reload when reload button is clicked', () => {
		const reload = jest.fn();
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload});
		render(<FeedView source={mockSource} onSelectArticle={jest.fn()} onBack={jest.fn()} />);
		const buttons = screen.getAllByRole('button');
		// Reload button is the last icon button in header
		const reloadBtn = buttons.find((btn, i) => i === buttons.length - 1 || btn.getAttribute('data-testid') === 'reload');
		fireEvent.click(reloadBtn || buttons[buttons.length - 1]);
		expect(reload).toHaveBeenCalled();
	});
});
