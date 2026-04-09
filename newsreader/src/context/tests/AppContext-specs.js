import '@testing-library/jest-dom';
import {render, screen, fireEvent, act} from '@testing-library/react';
import {AppProvider, useAppContext} from '../AppContext';
import {PANELS} from '../../constants';

// Mock useFavorites — not under test here
jest.mock('../../hooks/useFavorites', () => ({
	useFavorites: () => ({
		favorites: [],
		addFavorite: jest.fn(),
		removeFavorite: jest.fn(),
		isFavorite: jest.fn(),
		clearAll: jest.fn(),
		saveError: null,
	}),
}));

// Helper: renders a component that reads from context and provides buttons
// to dispatch the actions we want to test.
const ContextConsumer = () => {
	const ctx = useAppContext();
	return (
		<div>
			<span data-testid="panelIndex">{ctx.panelIndex}</span>
			<span data-testid="selectedSource">{ctx.selectedSource?.id || 'none'}</span>
			<span data-testid="selectedArticle">{ctx.selectedArticle?.title || 'none'}</span>
			<span data-testid="articleSource">{ctx.articleSource?.id || 'none'}</span>
			<button onClick={() => ctx.selectSource({id: 'bbc', label: 'BBC'})}>selectSource</button>
			<button onClick={() => ctx.selectArticle({title: 'Art', link: 'https://x.com'}, {id: 'bbc', label: 'BBC'})}>selectArticle</button>
			<button onClick={ctx.openFavorites}>openFavorites</button>
			<button onClick={ctx.goBack}>goBack</button>
		</div>
	);
};

const renderWithProvider = () =>
	render(
		<AppProvider>
			<ContextConsumer />
		</AppProvider>
	);

describe('AppContext — initial state', () => {
	test('panelIndex starts at PANELS.SOURCES (0)', () => {
		renderWithProvider();
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.SOURCES));
	});

	test('selectedSource starts as null', () => {
		renderWithProvider();
		expect(screen.getByTestId('selectedSource').textContent).toBe('none');
	});

	test('selectedArticle starts as null', () => {
		renderWithProvider();
		expect(screen.getByTestId('selectedArticle').textContent).toBe('none');
	});

	test('articleSource starts as null', () => {
		renderWithProvider();
		expect(screen.getByTestId('articleSource').textContent).toBe('none');
	});
});

describe('AppContext — SELECT_SOURCE action', () => {
	test('sets selectedSource and moves to PANELS.FEED', () => {
		renderWithProvider();
		fireEvent.click(screen.getByText('selectSource'));
		expect(screen.getByTestId('selectedSource').textContent).toBe('bbc');
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.FEED));
	});
});

describe('AppContext — SELECT_ARTICLE action', () => {
	test('sets selectedArticle, articleSource and moves to PANELS.DETAIL', () => {
		renderWithProvider();
		fireEvent.click(screen.getByText('selectArticle'));
		expect(screen.getByTestId('selectedArticle').textContent).toBe('Art');
		expect(screen.getByTestId('articleSource').textContent).toBe('bbc');
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.DETAIL));
	});
});

describe('AppContext — OPEN_FAVORITES action', () => {
	test('moves to PANELS.FAVORITES', () => {
		renderWithProvider();
		fireEvent.click(screen.getByText('openFavorites'));
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.FAVORITES));
	});
});

describe('AppContext — GO_BACK action', () => {
	test('decrements panelIndex', () => {
		renderWithProvider();
		fireEvent.click(screen.getByText('selectSource')); // → FEED (1)
		fireEvent.click(screen.getByText('goBack'));       // → SOURCES (0)
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.SOURCES));
	});

	test('does not go below PANELS.SOURCES (0)', () => {
		renderWithProvider();
		fireEvent.click(screen.getByText('goBack')); // already at 0
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.SOURCES));
	});

	test('goes from DETAIL back to FEED', () => {
		renderWithProvider();
		fireEvent.click(screen.getByText('selectSource'));  // → FEED (1)
		fireEvent.click(screen.getByText('selectArticle')); // → DETAIL (2)
		fireEvent.click(screen.getByText('goBack'));         // → FEED (1)
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.FEED));
	});
});

describe('AppContext — useAppContext outside Provider', () => {
	let consoleError;
	beforeAll(() => {
		consoleError = console.error;
		console.error = jest.fn();
	});
	afterAll(() => {
		console.error = consoleError;
	});

	test('throws when used outside AppProvider', () => {
		const ThrowingConsumer = () => {
			useAppContext();
			return null;
		};
		expect(() => render(<ThrowingConsumer />)).toThrow(
			'useAppContext must be used within AppProvider'
		);
	});
});

describe('AppContext — GO_BACK with navigation history stack', () => {
	test('returns to SOURCES from FAVORITES when opened directly from SOURCES', () => {
		renderWithProvider();
		fireEvent.click(screen.getByText('openFavorites'));
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.FAVORITES));
		fireEvent.click(screen.getByText('goBack'));
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.SOURCES));
	});

	test('restores full SOURCES→FEED→DETAIL navigation on double back', () => {
		renderWithProvider();
		fireEvent.click(screen.getByText('selectSource'));   // → FEED (1)
		fireEvent.click(screen.getByText('selectArticle')); // → DETAIL (2)
		fireEvent.click(screen.getByText('goBack'));          // → FEED (1)
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.FEED));
		fireEvent.click(screen.getByText('goBack'));          // → SOURCES (0)
		expect(screen.getByTestId('panelIndex').textContent).toBe(String(PANELS.SOURCES));
	});
});

describe('AppContext — favs are provided', () => {
	test('favs object is exposed through context', () => {
		const FavsConsumer = () => {
			const {favs} = useAppContext();
			return <span data-testid="hasFavs">{favs ? 'yes' : 'no'}</span>;
		};
		render(
			<AppProvider>
				<FavsConsumer />
			</AppProvider>
		);
		expect(screen.getByTestId('hasFavs').textContent).toBe('yes');
	});
});
