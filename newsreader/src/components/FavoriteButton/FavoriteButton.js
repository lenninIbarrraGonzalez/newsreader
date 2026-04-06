import Button from '@enact/sandstone/Button';

const FavoriteButton = ({isFav, onToggle}) => (
	<Button
		icon={isFav ? 'star' : 'starhollow'}
		iconOnly
		onClick={onToggle}
		tooltipText={isFav ? 'Remove from Favorites' : 'Save to Favorites'}
	/>
);

export default FavoriteButton;
