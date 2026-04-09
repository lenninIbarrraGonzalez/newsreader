import '@testing-library/jest-dom';
import {render, screen, fireEvent} from '@testing-library/react';

jest.mock('@enact/sandstone/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid="spinner">Loading…</div>,
}));

jest.mock('@enact/sandstone/BodyText', () => ({
	__esModule: true,
	default: ({children}) => <p>{children}</p>,
}));

jest.mock('@enact/sandstone/Button', () => ({
	__esModule: true,
	default: ({children, onClick}) => <button onClick={onClick}>{children}</button>,
}));

import ViewState from '../ViewState';

describe('ViewState', () => {
	test('renders Spinner when loading is true', () => {
		render(<ViewState loading />);
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
	});

	test('does not render children when loading', () => {
		render(<ViewState loading><span>Content</span></ViewState>);
		expect(screen.queryByText('Content')).not.toBeInTheDocument();
	});

	test('renders error message when error is provided', () => {
		render(<ViewState error="Something went wrong" />);
		expect(screen.getByText('Something went wrong')).toBeInTheDocument();
	});

	test('renders Retry button when error and onRetry are provided', () => {
		const onRetry = jest.fn();
		render(<ViewState error="Error!" onRetry={onRetry} />);
		const btn = screen.getByRole('button', {name: /try again/i});
		fireEvent.click(btn);
		expect(onRetry).toHaveBeenCalledTimes(1);
	});

	test('does not render Retry button when onRetry is not provided', () => {
		render(<ViewState error="Error!" />);
		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});

	test('renders emptyMessage when empty is true', () => {
		render(<ViewState empty emptyMessage="Nothing here." />);
		expect(screen.getByText('Nothing here.')).toBeInTheDocument();
	});

	test('renders default empty message when emptyMessage is not provided', () => {
		render(<ViewState empty />);
		expect(screen.getByText('No items found.')).toBeInTheDocument();
	});

	test('renders children when no flags are set', () => {
		render(<ViewState><span>Actual content</span></ViewState>);
		expect(screen.getByText('Actual content')).toBeInTheDocument();
	});

	test('loading takes priority over error', () => {
		render(<ViewState loading error="Error!" />);
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
		expect(screen.queryByText('Error!')).not.toBeInTheDocument();
	});

	test('error takes priority over empty', () => {
		render(<ViewState error="Error!" empty emptyMessage="Nothing." />);
		expect(screen.getByText('Error!')).toBeInTheDocument();
		expect(screen.queryByText('Nothing.')).not.toBeInTheDocument();
	});
});
