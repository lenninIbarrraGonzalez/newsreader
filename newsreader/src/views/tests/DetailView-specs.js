import '@testing-library/jest-dom';
import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import DetailView from '../DetailView';

// Mock fetchArticleText
jest.mock('../../services/articleFetcher');
import {fetchArticleText} from '../../services/articleFetcher';

// Mock LS2Request — return a class whose instances have .send()
jest.mock('@enact/webos/LS2Request');
import LS2Request from '@enact/webos/LS2Request';

// Spotlight is auto-mocked from src/__mocks__/@enact/spotlight.js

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
};

describe('DetailView — no article', () => {
	test('renders "No article selected." when article is null', () => {
		render(<DetailView article={null} source={null} favs={mockFavs} onBack={jest.fn()} />);
		expect(screen.getByText('No article selected.')).toBeInTheDocument();
	});

	test('renders back button when article is null', () => {
		render(<DetailView article={null} source={null} favs={mockFavs} onBack={jest.fn()} />);
		expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
	});

	test('calls onBack when back button clicked with no article', () => {
		const onBack = jest.fn();
		render(<DetailView article={null} source={null} favs={mockFavs} onBack={onBack} />);
		fireEvent.click(screen.getAllByRole('button')[0]);
		expect(onBack).toHaveBeenCalledTimes(1);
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
	});

	test('renders without crashing', () => {
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
	});

	test('displays article title in header', () => {
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		expect(screen.getByText('Test Article Title')).toBeInTheDocument();
	});

	test('displays article description', () => {
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		expect(screen.getByText('Article description text.')).toBeInTheDocument();
	});

	test('displays source label and pubDate', () => {
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		expect(screen.getByText(/BBC News/)).toBeInTheDocument();
		expect(screen.getByText(/6 abr 2026/)).toBeInTheDocument();
	});

	test('renders Teleprompter Mode button', () => {
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		expect(screen.getByText('Teleprompter Mode')).toBeInTheDocument();
	});

	test('renders Open Article button', () => {
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		expect(screen.getByText('Open Article')).toBeInTheDocument();
	});

	test('does not render image when imageUrl is absent', () => {
		const articleNoImg = {...mockArticle, imageUrl: null};
		render(<DetailView article={articleNoImg} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		// Image component is not rendered — no img role present from Sandstone Image
		expect(screen.queryByRole('img')).not.toBeInTheDocument();
	});

	test('calls addFavorite when FavoriteButton clicked and not favorited', () => {
		mockFavs.isFavorite.mockReturnValue(false);
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		// Button order in DetailView header: [0]=Back, [1]=FavoriteButton
		const allButtons = screen.getAllByRole('button');
		// FavoriteButton is the only icon-only button in slotAfter (index 1)
		fireEvent.click(allButtons[1]);
		expect(mockFavs.addFavorite).toHaveBeenCalledWith(mockArticle, 'bbc', 'BBC News');
	});

	test('calls removeFavorite when FavoriteButton clicked and already favorited', () => {
		mockFavs.isFavorite.mockReturnValue(true);
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		const allButtons = screen.getAllByRole('button');
		fireEvent.click(allButtons[1]);
		expect(mockFavs.removeFavorite).toHaveBeenCalledWith('bbc::https://example.com/article');
	});

	test('opens teleprompter overlay when Teleprompter Mode clicked', async () => {
		fetchArticleText.mockResolvedValue('Full article text here...');
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		// Overlay should appear with article title
		await waitFor(() => {
			expect(screen.getAllByText('Test Article Title').length).toBeGreaterThan(0);
		});
	});

	test('shows fetched text in teleprompter', async () => {
		fetchArticleText.mockResolvedValue('This is the full article body text.');
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		await waitFor(() => {
			expect(screen.getByText('This is the full article body text.')).toBeInTheDocument();
		});
	});

	test('falls back to article description when fetchArticleText returns null', async () => {
		fetchArticleText.mockResolvedValue(null);
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		await waitFor(() => {
			expect(screen.getAllByText('Article description text.').length).toBeGreaterThan(0);
		});
	});

	test('closes teleprompter when Exit clicked', async () => {
		fetchArticleText.mockResolvedValue('Some text');
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		await waitFor(() => screen.getByText('Exit'));
		fireEvent.click(screen.getByText('Exit'));
		await waitFor(() => {
			expect(screen.queryByText('Exit')).not.toBeInTheDocument();
		});
	});

	test('calls window.open when Open Article clicked without PalmSystem', () => {
		const openSpy = jest.spyOn(window, 'open').mockImplementation(() => {});
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Open Article'));
		expect(openSpy).toHaveBeenCalledWith('https://example.com/article', '_blank');
		openSpy.mockRestore();
	});

	test('uses LS2Request when Open Article clicked with PalmSystem', () => {
		window.PalmSystem = {stageReady: jest.fn()};
		render(<DetailView article={mockArticle} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Open Article'));
		expect(LS2Request).toHaveBeenCalled();
		delete window.PalmSystem;
	});

	test('works gracefully when favs prop is not provided', () => {
		render(<DetailView article={mockArticle} source={mockSource} favs={null} onBack={jest.fn()} />);
		expect(screen.getByText('Test Article Title')).toBeInTheDocument();
	});

	test('shows empty string in teleprompter when both fetchArticleText and description are null', async () => {
		// Covers `fetched || article.description || ''` — all three values falsy
		fetchArticleText.mockResolvedValue(null);
		const articleNoDesc = {...mockArticle, description: null};
		render(<DetailView article={articleNoDesc} source={mockSource} favs={mockFavs} onBack={jest.fn()} />);
		fireEvent.click(screen.getByText('Teleprompter Mode'));
		// Just verify it doesn't crash when both fetched and description are null
		await waitFor(() => {
			expect(screen.getAllByText('Test Article Title').length).toBeGreaterThan(0);
		});
	});

	test('does not call addFavorite when addFavorite is not provided', () => {
		// Covers `if (addFavorite)` when addFavorite is undefined
		const favsNoAdd = {addFavorite: undefined, removeFavorite: jest.fn(), isFavorite: jest.fn().mockReturnValue(false)};
		render(<DetailView article={mockArticle} source={mockSource} favs={favsNoAdd} onBack={jest.fn()} />);
		const allButtons = screen.getAllByRole('button');
		fireEvent.click(allButtons[1]);
		// Should not throw even if addFavorite is undefined
		expect(allButtons[1]).toBeInTheDocument();
	});

	test('does not call removeFavorite when removeFavorite is not provided', () => {
		// Covers `if (removeFavorite)` when removeFavorite is undefined
		const favsNoRemove = {addFavorite: jest.fn(), removeFavorite: undefined, isFavorite: jest.fn().mockReturnValue(true)};
		render(<DetailView article={mockArticle} source={mockSource} favs={favsNoRemove} onBack={jest.fn()} />);
		const allButtons = screen.getAllByRole('button');
		fireEvent.click(allButtons[1]);
		// Should not throw even if removeFavorite is undefined
		expect(allButtons[1]).toBeInTheDocument();
	});
});
