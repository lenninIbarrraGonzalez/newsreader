import Spinner from '@enact/sandstone/Spinner';
import BodyText from '@enact/sandstone/BodyText';
import Button from '@enact/sandstone/Button';
import PropTypes from 'prop-types';
import css from './ViewState.module.less';

const ViewState = ({loading, error, empty, emptyMessage, onRetry, children}) => {
	if (loading) { return <Spinner centered />; }
	if (error) {
		return (
			<div className={css.stateContainer}>
				<BodyText>{error}</BodyText>
				{onRetry && <Button onClick={onRetry}>Try Again</Button>}
			</div>
		);
	}
	if (empty) {
		return (
			<BodyText className={css.stateContainer}>{emptyMessage || 'No items found.'}</BodyText>
		);
	}
	return children;
};

ViewState.propTypes = {
	children: PropTypes.node,
	empty: PropTypes.bool,
	emptyMessage: PropTypes.string,
	error: PropTypes.string,
	loading: PropTypes.bool,
	onRetry: PropTypes.func,
};

export default ViewState;
