import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';
import FeedView from '../FeedView';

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

// Mock useFeed hook
jest.mock('../../hooks/useFeed');
import {useAppContext} from '../../context/AppContext';
import {useFeed} from '../../hooks/useFeed';

const mockSource = {id: 'bbc', label: 'BBC News', rawUrl: 'https://feeds.bbci.co.uk/rss.xml'};

const mockArticles = [
	{id: '1', title: 'Article One', description: 'Desc 1', pubDate: '6 abr 2026', imageUrl: null, link: 'https://bbc.com/1'},
	{id: '2', title: 'Article Two', description: 'Desc 2', pubDate: '5 abr 2026', imageUrl: null, link: 'https://bbc.com/2'},
];

const mockContext = (overrides = {}) => ({
	selectedSource: mockSource,
	selectArticle: jest.fn(),
	goBack: jest.fn(),
	...overrides,
});

describe('FeedView', () => {
	beforeEach(() => {
		useAppContext.mockReturnValue(mockContext());
		useFeed.mockReset();
	});

	test('renders without crashing with empty feed', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload: jest.fn()});
		render(<FeedView />);
	});

	test('renders Spinner while loading', () => {
		useFeed.mockReturnValue({items: [], loading: true, error: null, reload: jest.fn()});
		render(<FeedView />);
		expect(screen.queryByText('No articles found.')).not.toBeInTheDocument();
	});

	test('shows error message when error is set', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: 'Network failed', reload: jest.fn()});
		render(<FeedView />);
		expect(screen.getByText(/Network failed/i)).toBeInTheDocument();
	});

	test('shows Try Again button when error is set', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: 'Error', reload: jest.fn()});
		render(<FeedView />);
		expect(screen.getByText('Try Again')).toBeInTheDocument();
	});

	test('calls reload when Try Again is clicked', () => {
		const reload = jest.fn();
		useFeed.mockReturnValue({items: [], loading: false, error: 'Error', reload});
		render(<FeedView />);
		fireEvent.click(screen.getByText('Try Again'));
		expect(reload).toHaveBeenCalledTimes(1);
	});

	test('renders article list when items are loaded', () => {
		useFeed.mockReturnValue({items: mockArticles, loading: false, error: null, reload: jest.fn()});
		render(<FeedView />);
		expect(screen.getByText('Article One')).toBeInTheDocument();
		expect(screen.getByText('Article Two')).toBeInTheDocument();
	});

	test('shows empty state when items array is empty', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload: jest.fn()});
		render(<FeedView />);
		expect(screen.getByText('No articles found.')).toBeInTheDocument();
	});

	test('calls selectArticle with article and source when item clicked', () => {
		const selectArticle = jest.fn();
		useAppContext.mockReturnValue(mockContext({selectArticle}));
		useFeed.mockReturnValue({items: mockArticles, loading: false, error: null, reload: jest.fn()});
		render(<FeedView />);
		fireEvent.click(screen.getByText('Article One'));
		expect(selectArticle).toHaveBeenCalledWith(mockArticles[0], mockSource);
	});

	test('shows article count in subtitle when items loaded', () => {
		useFeed.mockReturnValue({items: mockArticles, loading: false, error: null, reload: jest.fn()});
		render(<FeedView />);
		expect(screen.getByText('2 articles')).toBeInTheDocument();
	});

	test('renders source label as header title', () => {
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload: jest.fn()});
		render(<FeedView />);
		expect(screen.getByText('BBC News')).toBeInTheDocument();
	});

	test('calls goBack when back button is clicked', () => {
		const goBack = jest.fn();
		useAppContext.mockReturnValue(mockContext({goBack}));
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload: jest.fn()});
		render(<FeedView />);
		const backBtn = screen.getAllByRole('button').find(
			(btn) => btn.getAttribute('aria-label') === 'Back' || btn.closest('[aria-label="Back"]')
		) || screen.getAllByRole('button')[0];
		fireEvent.click(backBtn);
		expect(goBack).toHaveBeenCalledTimes(1);
	});

	test('calls reload when reload button is clicked', () => {
		const reload = jest.fn();
		useFeed.mockReturnValue({items: [], loading: false, error: null, reload});
		render(<FeedView />);
		const buttons = screen.getAllByRole('button');
		fireEvent.click(buttons[buttons.length - 1]);
		expect(reload).toHaveBeenCalled();
	});
});
