import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';
import SourcesView from '../SourcesView';
import {SOURCES} from '../../data/sources';

jest.mock('../../context/AppContext', () => ({
	useAppContext: jest.fn(),
}));

import {useAppContext} from '../../context/AppContext';

const mockContext = (overrides = {}) => ({
	selectSource: jest.fn(),
	openFavorites: jest.fn(),
	...overrides,
});

describe('SourcesView', () => {
	beforeEach(() => {
		useAppContext.mockReturnValue(mockContext());
	});

	test('renders without crashing', () => {
		render(<SourcesView />);
	});

	test('renders all news sources', () => {
		render(<SourcesView />);
		SOURCES.forEach((source) => {
			expect(screen.getByText(source.label)).toBeInTheDocument();
		});
	});

	test('renders the Favorites button', () => {
		render(<SourcesView />);
		expect(screen.getByText('Favorites')).toBeInTheDocument();
	});

	test('calls openFavorites when Favorites button is clicked', () => {
		const openFavorites = jest.fn();
		useAppContext.mockReturnValue(mockContext({openFavorites}));
		render(<SourcesView />);
		fireEvent.click(screen.getByText('Favorites'));
		expect(openFavorites).toHaveBeenCalledTimes(1);
	});

	test('calls selectSource with the correct source when a source is clicked', () => {
		const selectSource = jest.fn();
		useAppContext.mockReturnValue(mockContext({selectSource}));
		render(<SourcesView />);
		fireEvent.click(screen.getByText(SOURCES[0].label));
		expect(selectSource).toHaveBeenCalledWith(SOURCES[0]);
	});

	test('renders the app title', () => {
		render(<SourcesView />);
		expect(screen.getByText('TV News Reader')).toBeInTheDocument();
	});

	test('renders the storage note', () => {
		render(<SourcesView />);
		expect(screen.getByText(/Favorites are stored locally/i)).toBeInTheDocument();
	});
});
