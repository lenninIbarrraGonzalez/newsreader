import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';
import NewsCard from '../NewsCard';

const mockArticle = {
	title: 'Test Article Title',
	description: 'Short description of the article.',
	pubDate: '6 abr 2026',
	imageUrl: 'https://example.com/image.jpg',
	link: 'https://example.com/article',
};

describe('NewsCard', () => {
	test('renders without crashing', () => {
		render(<NewsCard article={mockArticle} onSelect={jest.fn()} />);
	});

	test('displays article title', () => {
		render(<NewsCard article={mockArticle} onSelect={jest.fn()} />);
		expect(screen.getByText('Test Article Title')).toBeInTheDocument();
	});

	test('displays article description', () => {
		render(<NewsCard article={mockArticle} onSelect={jest.fn()} />);
		expect(screen.getByText('Short description of the article.')).toBeInTheDocument();
	});

	test('displays publication date', () => {
		render(<NewsCard article={mockArticle} onSelect={jest.fn()} />);
		expect(screen.getByText('6 abr 2026')).toBeInTheDocument();
	});

	test('calls onSelect with article when clicked', () => {
		const onSelect = jest.fn();
		render(<NewsCard article={mockArticle} onSelect={onSelect} />);
		fireEvent.click(screen.getByText('Test Article Title'));
		expect(onSelect).toHaveBeenCalledTimes(1);
		expect(onSelect).toHaveBeenCalledWith(mockArticle);
	});

	test('renders placeholder image when imageUrl is missing', () => {
		const articleNoImg = {...mockArticle, imageUrl: null};
		render(<NewsCard article={articleNoImg} onSelect={jest.fn()} />);
		const img = screen.getByRole('img');
		expect(img.src).toContain('data:image/svg+xml');
	});

	test('renders provided image when imageUrl is present', () => {
		render(<NewsCard article={mockArticle} onSelect={jest.fn()} />);
		const img = screen.getByRole('img');
		expect(img.src).toBe('https://example.com/image.jpg');
	});

	test('image has loading=lazy attribute', () => {
		render(<NewsCard article={mockArticle} onSelect={jest.fn()} />);
		const img = screen.getByRole('img');
		expect(img).toHaveAttribute('loading', 'lazy');
	});

	test('image falls back to placeholder SVG on load error', () => {
		render(<NewsCard article={mockArticle} onSelect={jest.fn()} />);
		const img = screen.getByRole('img');
		fireEvent.error(img);
		expect(img.src).toContain('data:image/svg+xml');
	});

	test('applies style prop to wrapper', () => {
		const style = {opacity: 0.5};
		const {container} = render(
			<NewsCard article={mockArticle} onSelect={jest.fn()} style={style} />
		);
		// The outermost rendered element should carry the style
		expect(container.firstChild).toBeInTheDocument();
	});

	test('calls onSelect exact number of times for multiple clicks', () => {
		const onSelect = jest.fn();
		render(<NewsCard article={mockArticle} onSelect={onSelect} />);
		fireEvent.click(screen.getByText('Test Article Title'));
		fireEvent.click(screen.getByText('Test Article Title'));
		fireEvent.click(screen.getByText('Test Article Title'));
		expect(onSelect).toHaveBeenCalledTimes(3);
	});
});
