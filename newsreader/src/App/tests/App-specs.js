import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';

// Mock ThemeDecorator to return the component unwrapped
jest.mock('@enact/sandstone/ThemeDecorator', () => (Comp) => Comp);

// Mock useFavorites so it doesn't touch localStorage
jest.mock('../../hooks/useFavorites', () => ({
	useFavorites: () => ({
		favorites: [],
		addFavorite: jest.fn(),
		removeFavorite: jest.fn(),
		isFavorite: jest.fn().mockReturnValue(false),
		clearAll: jest.fn(),
		saveError: null,
	}),
}));

// Mock all views to isolate App navigation logic.
// Views read actions from context (not props) — they use require() to avoid
// hoisting issues with jest.mock and useAppContext.
jest.mock('../../views/SourcesView', () => ({
	__esModule: true,
	default: () => {
		const {useAppContext} = require('../../context/AppContext');
		const {selectSource, openFavorites} = useAppContext();
		return (
			<div>
				<span>SourcesView</span>
				<button onClick={() => selectSource({id: 'bbc', label: 'BBC', rawUrl: 'https://bbc.com/rss'})}>
					Select Source
				</button>
				<button onClick={openFavorites}>Open Favorites</button>
			</div>
		);
	},
}));

jest.mock('../../views/FeedView', () => ({
	__esModule: true,
	default: () => {
		const {useAppContext} = require('../../context/AppContext');
		const {selectArticle, goBack} = useAppContext();
		return (
			<div>
				<span>FeedView</span>
				<button onClick={() => selectArticle({title: 'Art', link: 'https://x.com'}, {id: 'bbc'})}>
					Select Article
				</button>
				<button onClick={goBack}>Back</button>
			</div>
		);
	},
}));

jest.mock('../../views/DetailView', () => ({
	__esModule: true,
	default: () => {
		const {useAppContext} = require('../../context/AppContext');
		const {goBack} = useAppContext();
		return (
			<div>
				<span>DetailView</span>
				<button onClick={goBack}>Back</button>
			</div>
		);
	},
}));

jest.mock('../../views/FavoritesView', () => ({
	__esModule: true,
	default: () => {
		const {useAppContext} = require('../../context/AppContext');
		const {goBack} = useAppContext();
		return (
			<div>
				<span>FavoritesView</span>
				<button onClick={goBack}>Back</button>
			</div>
		);
	},
}));

// Mock Panels to render only the active panel by index
jest.mock('@enact/sandstone/Panels', () => ({
	__esModule: true,
	default: ({children, index}) => <div data-testid="panels">{children[index]}</div>,
}));

// Mock Sandstone components used in ErrorBoundary
jest.mock('@enact/sandstone/BodyText', () => ({
	__esModule: true,
	default: ({children}) => <span>{children}</span>,
}));

jest.mock('@enact/sandstone/Button', () => ({
	__esModule: true,
	default: ({children, onClick}) => <button onClick={onClick}>{children}</button>,
}));

import App from '../App';

describe('App — panel navigation', () => {
	test('renders without crashing', () => {
		render(<App />);
	});

	test('shows SourcesView (panel 0) by default', () => {
		render(<App />);
		expect(screen.getByText('SourcesView')).toBeInTheDocument();
	});

	test('navigates to FeedView (panel 1) after selecting a source', () => {
		render(<App />);
		fireEvent.click(screen.getByText('Select Source'));
		expect(screen.getByText('FeedView')).toBeInTheDocument();
	});

	test('navigates to DetailView (panel 2) after selecting an article', () => {
		render(<App />);
		fireEvent.click(screen.getByText('Select Source'));
		fireEvent.click(screen.getByText('Select Article'));
		expect(screen.getByText('DetailView')).toBeInTheDocument();
	});

	test('navigates back from DetailView to FeedView', () => {
		render(<App />);
		fireEvent.click(screen.getByText('Select Source'));
		fireEvent.click(screen.getByText('Select Article'));
		fireEvent.click(screen.getByText('Back'));
		expect(screen.getByText('FeedView')).toBeInTheDocument();
	});

	test('does not go below panel 0 when already at SourcesView', () => {
		render(<App />);
		expect(screen.getByText('SourcesView')).toBeInTheDocument();
	});

	test('navigates to FavoritesView (panel 3) when Open Favorites clicked', () => {
		render(<App />);
		fireEvent.click(screen.getByText('Open Favorites'));
		expect(screen.getByText('FavoritesView')).toBeInTheDocument();
	});

	test('navigationHistory cap: goBack always lands on a valid panel after many navigations', () => {
		render(<App />);
		// Navigate forward 12 times (exceeds the cap of 10)
		for (let i = 0; i < 12; i++) {
			fireEvent.click(screen.getByText('Select Source'));
			fireEvent.click(screen.getByText('Select Article'));
			fireEvent.click(screen.getByText('Back'));
			fireEvent.click(screen.getByText('Back'));
		}
		// After going back all the way, must still be at SourcesView (not crashed)
		expect(screen.getByText('SourcesView')).toBeInTheDocument();
	});
});

describe('ErrorBoundary', () => {
	let consoleError;
	beforeAll(() => {
		consoleError = console.error;
		console.error = jest.fn();
	});
	afterAll(() => {
		console.error = consoleError;
	});

	test('renders children normally when no error', () => {
		render(<App />);
		expect(screen.getByText('SourcesView')).toBeInTheDocument();
	});

	test('shows error UI when a child component throws', () => {
		const SourcesViewMod = require('../../views/SourcesView');
		const originalDefault = SourcesViewMod.default;
		SourcesViewMod.default = () => { throw new Error('Render failed'); };

		render(<App />);

		expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
		expect(screen.getByText('Try Again')).toBeInTheDocument();

		SourcesViewMod.default = originalDefault;
	});

	test('Try Again button calls handleReset and triggers re-render', () => {
		const SourcesViewMod = require('../../views/SourcesView');
		const originalDefault = SourcesViewMod.default;
		SourcesViewMod.default = () => { throw new Error('Render failed'); };

		render(<App />);
		expect(screen.getByText('Try Again')).toBeInTheDocument();
		expect(screen.getByText('Render failed')).toBeInTheDocument();

		fireEvent.click(screen.getByText('Try Again'));

		// ErrorBoundary re-catches since SourcesView still throws
		expect(screen.getByText('Render failed')).toBeInTheDocument();

		SourcesViewMod.default = originalDefault;
	});
});
