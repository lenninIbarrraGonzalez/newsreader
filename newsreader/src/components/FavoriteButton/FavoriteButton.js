import PropTypes from 'prop-types';
import Button from '@enact/sandstone/Button';

const FavoriteButton = ({isFav, onToggle}) => (
	<span data-component="FavoriteButton">
		<Button
			icon={isFav ? 'star' : 'starhollow'}
			iconOnly
			onClick={onToggle}
			tooltipText={isFav ? 'Remove from Favorites' : 'Save to Favorites'}
		/>
	</span>
);

FavoriteButton.propTypes = {
	isFav: PropTypes.bool.isRequired,
	onToggle: PropTypes.func.isRequired,
};

export default FavoriteButton;
