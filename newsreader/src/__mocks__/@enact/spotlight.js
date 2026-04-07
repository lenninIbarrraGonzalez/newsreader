const Spotlight = {
	pause: jest.fn(),
	resume: jest.fn(),
	getCurrent: jest.fn().mockReturnValue(null),
	focus: jest.fn(),
	blur: jest.fn(),
	set: jest.fn(),
	move: jest.fn(),
	getLastContainer: jest.fn().mockReturnValue(null),
	setLastContainer: jest.fn(),
	isPaused: jest.fn().mockReturnValue(false),
	isSpottable: jest.fn().mockReturnValue(true),
};

export default Spotlight;
