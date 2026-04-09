import '@testing-library/jest-dom';
import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import DetailView from '../DetailView';

// Mock fetchArticleText
jest.mock('../../services/articleFetcher');
import {fetchArticleText} from '../../services/articleFetcher';

// Mock LS2Request
jest.mock('@enact/webos/LS2Request');
import LS2Request from '@enact/webos/LS2Request';

// Mock AppContext
jest.mock('../../context/AppContext', () => ({
	useAppContext: jest.fn(),
}));
import {useAppContext} from '../../context/AppContext';

// Mock requestAnimationFrame
beforeAll(() => {
	jest.spyOn(global, 'requestAnimationFrame').mockImplementation(() => 1);
	jest.spyOn(global, 'cancelAnimationFrame').mockImplementation(() => {});
});

afterAll(() => {
	global.requestAnimationFrame.mockRestore();
	global.cancelAnimationFrame.mockRestore();
});

const mockArticle = {
	title: 'Test Article Title',
	description: 'Article description text.',
	pubDate: '6 abr 2026',
	imageUrl: 'https://example.com/image.jpg',
	link: 'https://example.com/article',
};

const mockSource = {id: 'bbc', label: 'BBC News'};

const mockFavs = {
	addFavorite: jest.fn(),
	removeFavorite: jest.fn(),
	isFavorite: jest.fn().mockReturnValue(false),
	saveError: null,
};

const mockContext = (overrides = {}) => ({
	selectedArticle: mockArticle,
	articleSource: mockSource,
	favs: mockFavs,
	goBack: jest.fn(),
	...overrides,
});

describe('DetailView — no article', () => {
	test('renders "No article selected." when article is null', () => {
		useAppContext.mockReturnValue(mockContext({selectedArticle: null}));
		render(<DetailView />);
		expect(screen.getByText('No article selected.')).toBeInTheDocument();
	});

	test('renders back button when article is null', () => {
		useAppContext.mockReturnValue(mockContext({selectedArticle: null}));
		render(<DetailView />);
		expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
	});

	test('calls goBack when back button clicked with no article', () => {
		const goBack = jest.fn();
		useAppContext.mockReturnValue(mockContext({selectedArticle: null, goBack}));
		render(<DetailView />);
		fireEvent.click(screen.getAllByRole('button')[0]);
		expect(goBack).toHaveBeenCalledTimes(1);
	});
});

describe('DetailView — with article', () => {
	beforeEach(() => {
		fetchArticleText.mockReset();
		LS2Request.mockClear();
		mockFavs.addFavorite.mockClear();
		mockFavs.removeFavorite.mockClear();
		mockFavs.isFavorite.mockReturnValue(false);
		delete window.PalmSystem;
		useAppContext.mockReturnValue(mockContext());
	});

	test('renders without crashing', () => {
		render(<DetailView />);
	});

	test('displays article title in header', () => {
		render(<DetailView />);
		expect(screen.getByText('Test Article Title')).toBeInTheDocument();
	});

	test('displays article description', () => {
		render(<DetailView />);
		expect(screen.getByText('Article description text.')).toBeInTheDocument();
	});

	test('displays source label and pubDate', () => {
		render(<DetailView />);
		expect(screen.getByText(/BBC News/)).toBeInTheDocument();
		expect(screen.getByText(/6 abr 2026/)).toBeInTheDocument();
	});

	test('renders Teleprompter Mode button', () => {
		render(<DetailView />);
		expect(screen.getByText('Teleprompter Mode')).toBeInTheDocument();
	});

	test('renders Open Article button', () => {
		render(<DetailView />);
		expect(screen.getByText('Open Article')).toBeInTheDocument();
	});

	test('does not render image when imageUrl is absent', () => {
		useAppContext.mockReturnValue(mockContext({selectedArticle: {...mockArticle, imageUrl: null}}));
		render(<DetailView />);
		expect(screen.queryByRole('img')).not.toBeInTheDocument();
	});

	test('calls addFavorite when FavoriteButton clicked and not favorited', () => {
		mockFavs.isFavorite.mockReturnValue(false);
		render(<DetailView />);
		const allButtons = screen.getAllByRole('button');
		fireEvent.click(allButtons[1]);
		expect(mockFavs.addFavorite).toHaveBeenCalledWith(mockArticle, 'bbc', 'BBC News');
	});

	test('calls removeFavorite when FavoriteButton clicked and already favorited', () => {
		mockFavs.isFavorite.mockReturnValue(true);
		useAppContext.mockReturnValue(mockContext({favs: {...mockFavs, isFavorite: jest.fn().mockReturnValue(true)}}));
		render(<DetailView />);
		const allButtons = screen.getAllByRole('button');
		fireEvent.click(allButtons[1]);
		expect(mockFavs.removeFavorite).toHaveBeenCalledWith('bbc::https://example.com/article');
	});

	test('opens teleprompter overlay when Teleprompter Mode clicked', async () => {
		fetchArticleText.mockResolvedValue('Full article text here...');
		render(<DetailView />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		await waitFor(() => {
			expect(screen.getAllByText('Test Article Title').length).toBeGreaterThan(0);
		});
	});

	test('shows fetched text in teleprompter', async () => {
		fetchArticleText.mockResolvedValue('This is the full article body text.');
		render(<DetailView />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		await waitFor(() => {
			expect(screen.getByText('This is the full article body text.')).toBeInTheDocument();
		});
	});

	test('falls back to article description when fetchArticleText returns null', async () => {
		fetchArticleText.mockResolvedValue(null);
		render(<DetailView />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		await waitFor(() => {
			expect(screen.getAllByText('Article description text.').length).toBeGreaterThan(0);
		});
	});

	test('closes teleprompter when Exit clicked', async () => {
		fetchArticleText.mockResolvedValue('Some text');
		render(<DetailView />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		await waitFor(() => screen.getByText('Exit'));
		fireEvent.click(screen.getByText('Exit'));
		await waitFor(() => {
			expect(screen.queryByText('Exit')).not.toBeInTheDocument();
		});
	});

	test('calls window.open when Open Article clicked without PalmSystem', () => {
		const openSpy = jest.spyOn(window, 'open').mockImplementation(() => {});
		render(<DetailView />);
		fireEvent.click(screen.getByText('Open Article'));
		expect(openSpy).toHaveBeenCalledWith('https://example.com/article', '_blank');
		openSpy.mockRestore();
	});

	test('uses LS2Request when Open Article clicked with PalmSystem', () => {
		window.PalmSystem = {stageReady: jest.fn()};
		render(<DetailView />);
		fireEvent.click(screen.getByText('Open Article'));
		expect(LS2Request).toHaveBeenCalled();
		delete window.PalmSystem;
	});

	test('works gracefully when favs is null', () => {
		useAppContext.mockReturnValue(mockContext({favs: null}));
		render(<DetailView />);
		expect(screen.getByText('Test Article Title')).toBeInTheDocument();
	});

	test('shows empty string in teleprompter when both fetchArticleText and description are null', async () => {
		fetchArticleText.mockResolvedValue(null);
		useAppContext.mockReturnValue(mockContext({selectedArticle: {...mockArticle, description: null}}));
		render(<DetailView />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		await waitFor(() => {
			expect(screen.getAllByText('Test Article Title').length).toBeGreaterThan(0);
		});
	});

	test('does not call addFavorite when addFavorite is not provided', () => {
		const favsNoAdd = {addFavorite: undefined, removeFavorite: jest.fn(), isFavorite: jest.fn().mockReturnValue(false), saveError: null};
		useAppContext.mockReturnValue(mockContext({favs: favsNoAdd}));
		render(<DetailView />);
		const allButtons = screen.getAllByRole('button');
		fireEvent.click(allButtons[1]);
		expect(allButtons[1]).toBeInTheDocument();
	});

	test('does not call removeFavorite when removeFavorite is not provided', () => {
		const favsNoRemove = {addFavorite: jest.fn(), removeFavorite: undefined, isFavorite: jest.fn().mockReturnValue(true), saveError: null};
		useAppContext.mockReturnValue(mockContext({favs: favsNoRemove}));
		render(<DetailView />);
		const allButtons = screen.getAllByRole('button');
		fireEvent.click(allButtons[1]);
		expect(allButtons[1]).toBeInTheDocument();
	});

	test('shows saveError message when favs.saveError is set', () => {
		const favsWithError = {...mockFavs, saveError: 'Could not save to storage. Storage may be full.'};
		useAppContext.mockReturnValue(mockContext({favs: favsWithError}));
		render(<DetailView />);
		expect(screen.getByText(/could not save to storage/i)).toBeInTheDocument();
	});
});

describe('DetailView — URL validation in openUrl', () => {
	beforeEach(() => {
		fetchArticleText.mockReset();
		LS2Request.mockClear();
		delete window.PalmSystem;
	});

	test('does not call window.open for a javascript: URL', () => {
		const openSpy = jest.spyOn(window, 'open').mockImplementation(() => {});
		useAppContext.mockReturnValue(
			mockContext({selectedArticle: {...mockArticle, link: 'javascript:alert(1)'}})
		);
		render(<DetailView />);
		fireEvent.click(screen.getByText('Open Article'));
		expect(openSpy).not.toHaveBeenCalled();
		openSpy.mockRestore();
	});

	test('does not call window.open for a data: URL', () => {
		const openSpy = jest.spyOn(window, 'open').mockImplementation(() => {});
		useAppContext.mockReturnValue(
			mockContext({selectedArticle: {...mockArticle, link: 'data:text/html,<h1>bad</h1>'}})
		);
		render(<DetailView />);
		fireEvent.click(screen.getByText('Open Article'));
		expect(openSpy).not.toHaveBeenCalled();
		openSpy.mockRestore();
	});

	test('still calls window.open for a valid https: URL (regression)', () => {
		const openSpy = jest.spyOn(window, 'open').mockImplementation(() => {});
		useAppContext.mockReturnValue(mockContext());
		render(<DetailView />);
		fireEvent.click(screen.getByText('Open Article'));
		expect(openSpy).toHaveBeenCalledWith('https://example.com/article', '_blank');
		openSpy.mockRestore();
	});
});
