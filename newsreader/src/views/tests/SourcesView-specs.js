import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';
import SourcesView from '../SourcesView';
import {SOURCES} from '../../data/sources';

describe('SourcesView', () => {
	test('renders without crashing', () => {
		render(<SourcesView onSelectSource={jest.fn()} onOpenFavorites={jest.fn()} />);
	});

	test('renders all news sources', () => {
		render(<SourcesView onSelectSource={jest.fn()} onOpenFavorites={jest.fn()} />);
		SOURCES.forEach((source) => {
			expect(screen.getByText(source.label)).toBeInTheDocument();
		});
	});

	test('renders the Favorites button', () => {
		render(<SourcesView onSelectSource={jest.fn()} onOpenFavorites={jest.fn()} />);
		expect(screen.getByText('Favorites')).toBeInTheDocument();
	});

	test('calls onOpenFavorites when Favorites button is clicked', () => {
		const onOpenFavorites = jest.fn();
		render(<SourcesView onSelectSource={jest.fn()} onOpenFavorites={onOpenFavorites} />);
		fireEvent.click(screen.getByText('Favorites'));
		expect(onOpenFavorites).toHaveBeenCalledTimes(1);
	});

	test('calls onSelectSource with the correct source when a source is clicked', () => {
		const onSelectSource = jest.fn();
		render(<SourcesView onSelectSource={onSelectSource} onOpenFavorites={jest.fn()} />);
		fireEvent.click(screen.getByText(SOURCES[0].label));
		expect(onSelectSource).toHaveBeenCalledWith(SOURCES[0]);
	});

	test('renders the app title', () => {
		render(<SourcesView onSelectSource={jest.fn()} onOpenFavorites={jest.fn()} />);
		expect(screen.getByText('TV News Reader')).toBeInTheDocument();
	});

	test('renders the storage note', () => {
		render(<SourcesView onSelectSource={jest.fn()} onOpenFavorites={jest.fn()} />);
		expect(screen.getByText(/Favorites are stored locally/i)).toBeInTheDocument();
	});
});
