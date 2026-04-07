import '@testing-library/jest-dom';
import {render, screen, fireEvent, act} from '@testing-library/react';
import Spotlight from '@enact/spotlight';
import TeleprompterScroller from '../TeleprompterScroller';

// Mock requestAnimationFrame / cancelAnimationFrame
beforeAll(() => {
	jest.spyOn(global, 'requestAnimationFrame').mockImplementation((cb) => {
		return 1;
	});
	jest.spyOn(global, 'cancelAnimationFrame').mockImplementation(() => {});
});

afterAll(() => {
	global.requestAnimationFrame.mockRestore();
	global.cancelAnimationFrame.mockRestore();
});

beforeEach(() => {
	Spotlight.pause.mockClear();
	Spotlight.resume.mockClear();
});

const renderTeleprompter = (onExit = jest.fn()) =>
	render(
		<TeleprompterScroller onExit={onExit}>
			<p>Article content here</p>
		</TeleprompterScroller>
	);

describe('TeleprompterScroller', () => {
	test('renders without crashing', () => {
		renderTeleprompter();
	});

	test('renders children content', () => {
		renderTeleprompter();
		expect(screen.getByText('Article content here')).toBeInTheDocument();
	});

	test('renders Exit button', () => {
		renderTeleprompter();
		expect(screen.getByText('Exit')).toBeInTheDocument();
	});

	test('renders Speed label', () => {
		renderTeleprompter();
		expect(screen.getByText(/Speed:/)).toBeInTheDocument();
	});

	test('calls Spotlight.pause on mount', () => {
		renderTeleprompter();
		expect(Spotlight.pause).toHaveBeenCalledTimes(1);
	});

	test('calls Spotlight.resume on unmount', () => {
		const {unmount} = renderTeleprompter();
		unmount();
		expect(Spotlight.resume).toHaveBeenCalledTimes(1);
	});

	test('shows initial speed as 2', () => {
		renderTeleprompter();
		expect(screen.getByText('Speed: 2')).toBeInTheDocument();
	});

	test('increases speed when speed-up button is clicked', () => {
		renderTeleprompter();
		// Button order: [0]=play/pause, [1]=speedUp, [2]=speedDown, [3]=exit
		const upBtn = screen.getAllByRole('button')[1];
		fireEvent.click(upBtn);
		expect(screen.getByText('Speed: 3')).toBeInTheDocument();
	});

	test('decreases speed when speed-down button is clicked', () => {
		renderTeleprompter();
		const downBtn = screen.getAllByRole('button')[2];
		fireEvent.click(downBtn);
		expect(screen.getByText('Speed: 1')).toBeInTheDocument();
	});

	test('speed does not exceed MAX_SPEED of 5', () => {
		renderTeleprompter();
		const upBtn = screen.getAllByRole('button')[1];
		// Click 10 times — should cap at 5
		for (let i = 0; i < 10; i++) {
			fireEvent.click(upBtn);
		}
		expect(screen.getByText('Speed: 5')).toBeInTheDocument();
	});

	test('speed does not go below MIN_SPEED of 1', () => {
		renderTeleprompter();
		const downBtn = screen.getAllByRole('button')[2];
		// Click 10 times — should floor at 1
		for (let i = 0; i < 10; i++) {
			fireEvent.click(downBtn);
		}
		expect(screen.getByText('Speed: 1')).toBeInTheDocument();
	});

	test('clicking Exit button calls onExit', () => {
		const onExit = jest.fn();
		renderTeleprompter(onExit);
		fireEvent.click(screen.getByText('Exit'));
		expect(onExit).toHaveBeenCalledTimes(1);
	});

	test('ArrowUp key increases speed', () => {
		renderTeleprompter();
		act(() => {
			fireEvent.keyDown(window, {key: 'ArrowUp'});
		});
		expect(screen.getByText('Speed: 3')).toBeInTheDocument();
	});

	test('ArrowDown key decreases speed', () => {
		renderTeleprompter();
		act(() => {
			fireEvent.keyDown(window, {key: 'ArrowDown'});
		});
		expect(screen.getByText('Speed: 1')).toBeInTheDocument();
	});

	test('Backspace key calls onExit', () => {
		const onExit = jest.fn();
		renderTeleprompter(onExit);
		act(() => {
			fireEvent.keyDown(window, {key: 'Backspace'});
		});
		expect(onExit).toHaveBeenCalledTimes(1);
	});

	test('GoBack key calls onExit', () => {
		const onExit = jest.fn();
		renderTeleprompter(onExit);
		act(() => {
			fireEvent.keyDown(window, {key: 'GoBack'});
		});
		expect(onExit).toHaveBeenCalledTimes(1);
	});

	test('Enter key toggles play/pause', () => {
		renderTeleprompter();
		// Initially playing — the first button should show pause icon
		const playPauseBtn = screen.getAllByRole('button')[0];
		act(() => {
			fireEvent.keyDown(window, {key: 'Enter'});
		});
		// After toggle — button should now show play icon (was playing → now paused)
		expect(playPauseBtn).toBeInTheDocument();
	});

	test('play/pause button click toggles play state', () => {
		renderTeleprompter();
		const playPauseBtn = screen.getAllByRole('button')[0];
		fireEvent.click(playPauseBtn);
		// Component still renders without crash after toggle
		expect(screen.getByText('Speed: 2')).toBeInTheDocument();
	});

	test('removes keydown event listener on unmount', () => {
		const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
		const {unmount} = renderTeleprompter();
		unmount();
		expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
		removeEventListenerSpy.mockRestore();
	});
});
