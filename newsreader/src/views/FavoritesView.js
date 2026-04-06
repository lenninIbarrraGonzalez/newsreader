import {useCallback} from 'react';
import PropTypes from 'prop-types';
import {Header, Panel} from '@enact/sandstone/Panels';
import Scroller from '@enact/sandstone/Scroller';
import BodyText from '@enact/sandstone/BodyText';
import Button from '@enact/sandstone/Button';
import NewsCard from '../components/NewsCard/NewsCard';
import css from './Views.module.less';

const FavoritesView = ({favs, onSelectArticle, onBack}) => {
	const {favorites, clearAll} = favs || {favorites: [], clearAll: () => {}};

	const makeSelectHandler = useCallback((item) => {
		const source = {id: item.sourceId, label: item.sourceLabel};
		return () => onSelectArticle(item, source);
	}, [onSelectArticle]);

	return (
		<Panel noCloseButton>
			<Header
				title="My Favorites"
				subtitle={`${favorites.length} saved article${favorites.length !== 1 ? 's' : ''}`}
				slotBefore={
					<Button icon="arrowlargeleft" iconOnly onClick={onBack} tooltipText="Back" />
				}
				slotAfter={
					favorites.length > 0 ? (
						<Button icon="trash" onClick={clearAll}>
							Clear All
						</Button>
					) : null
				}
			/>
			{favorites.length === 0 ? (
				<BodyText className={css.emptyState}>
					No favorites saved yet. Press the star icon on any article to save it.
				</BodyText>
			) : (
				<Scroller className={css.scroller}>
					{favorites.map((item) => (
						<NewsCard
							key={item.id}
							article={item}
							onSelect={makeSelectHandler(item)}
						/>
					))}
				</Scroller>
			)}
		</Panel>
	);
};

FavoritesView.propTypes = {
	favs: PropTypes.shape({
		favorites: PropTypes.array,
		clearAll: PropTypes.func,
	}),
	onSelectArticle: PropTypes.func.isRequired,
	onBack: PropTypes.func.isRequired,
};

export default FavoritesView;
