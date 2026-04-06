import {useEffect, useRef, useState, useCallback} from 'react';
import Spotlight from '@enact/spotlight';
import Button from '@enact/sandstone/Button';
import css from './TeleprompterScroller.module.less';

const MIN_SPEED = 1;
const MAX_SPEED = 5;
// Scroll interval in ms — 16ms ≈ 60fps ceiling regardless of RAF throttling
const TICK_INTERVAL = 16;

const TeleprompterScroller = ({children, onExit}) => {
	const containerRef = useRef(null);
	const intervalRef = useRef(null);
	const [playing, setPlaying] = useState(true);
	const [speed, setSpeed] = useState(2);
	const speedRef = useRef(speed);

	useEffect(() => {
		speedRef.current = speed;
	}, [speed]);

	useEffect(() => {
		Spotlight.pause();
		return () => Spotlight.resume();
	}, []);

	useEffect(() => {
		if (playing) {
			intervalRef.current = setInterval(() => {
				if (containerRef.current) {
					const el = containerRef.current;
					if (el.scrollTop < el.scrollHeight - el.clientHeight) {
						el.scrollTop += speedRef.current;
					} else {
						setPlaying(false);
					}
				}
			}, TICK_INTERVAL);
		} else {
			clearInterval(intervalRef.current);
		}

		return () => clearInterval(intervalRef.current);
	}, [playing]);

	const handleKeyDown = useCallback((e) => {
		switch (e.key) {
			case 'Enter':
				setPlaying(p => !p);
				e.preventDefault();
				break;
			case 'ArrowUp':
				setSpeed(s => Math.min(s + 1, MAX_SPEED));
				e.preventDefault();
				break;
			case 'ArrowDown':
				setSpeed(s => Math.max(s - 1, MIN_SPEED));
				e.preventDefault();
				break;
			case 'GoBack':
			case 'Backspace':
				onExit();
				e.preventDefault();
				break;
		}
	}, [onExit]);

	useEffect(() => {
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [handleKeyDown]);

	const handleTogglePlaying = useCallback(() => setPlaying(p => !p), []);
	const handleSpeedUp = useCallback(() => setSpeed(s => Math.min(s + 1, MAX_SPEED)), []);
	const handleSpeedDown = useCallback(() => setSpeed(s => Math.max(s - 1, MIN_SPEED)), []);

	return (
		<div className={css.overlay}>
			<div className={css.controls}>
				<Button icon={playing ? 'pause' : 'play'} iconOnly onClick={handleTogglePlaying} />
				<span className={css.speedLabel}>Speed: {speed}</span>
				<Button icon="arrowsmallup" iconOnly onClick={handleSpeedUp} />
				<Button icon="arrowsmalldown" iconOnly onClick={handleSpeedDown} />
				<Button onClick={onExit}>Exit</Button>
			</div>
			<div ref={containerRef} className={css.content}>
				{children}
			</div>
		</div>
	);
};

export default TeleprompterScroller;
