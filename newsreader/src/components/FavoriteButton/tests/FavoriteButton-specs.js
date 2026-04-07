import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';
import FavoriteButton from '../FavoriteButton';

describe('FavoriteButton', () => {
	test('renders without crashing', () => {
		render(<FavoriteButton isFav={false} onToggle={jest.fn()} />);
	});

	test('calls onToggle when clicked', () => {
		const onToggle = jest.fn();
		render(<FavoriteButton isFav={false} onToggle={onToggle} />);
		fireEvent.click(screen.getByRole('button'));
		expect(onToggle).toHaveBeenCalledTimes(1);
	});

	test('calls onToggle only once per click', () => {
		const onToggle = jest.fn();
		render(<FavoriteButton isFav={true} onToggle={onToggle} />);
		fireEvent.click(screen.getByRole('button'));
		fireEvent.click(screen.getByRole('button'));
		expect(onToggle).toHaveBeenCalledTimes(2);
	});

	test('renders a button element', () => {
		render(<FavoriteButton isFav={false} onToggle={jest.fn()} />);
		expect(screen.getByRole('button')).toBeInTheDocument();
	});

	test('renders when isFav is true', () => {
		render(<FavoriteButton isFav={true} onToggle={jest.fn()} />);
		expect(screen.getByRole('button')).toBeInTheDocument();
	});

	test('renders when isFav is false', () => {
		render(<FavoriteButton isFav={false} onToggle={jest.fn()} />);
		expect(screen.getByRole('button')).toBeInTheDocument();
	});
});
