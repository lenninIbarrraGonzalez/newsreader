import {useCallback} from 'react';
import {Header, Panel} from '@enact/sandstone/Panels';
import VirtualList from '@enact/sandstone/VirtualList';
import Button from '@enact/sandstone/Button';
import {useAppContext} from '../context/AppContext';
import NewsCard from '../components/NewsCard/NewsCard';
import ViewState from '../components/ViewState/ViewState';
import {ITEM_SIZE} from '../constants';
import css from './Views.module.less';

const FavoritesView = () => {
	const {favs, selectArticle, goBack} = useAppContext();
	const {favorites, clearAll} = favs || {favorites: [], clearAll: () => {}};

	const handleSelect = useCallback((article) => selectArticle(article, {id: article.sourceId, label: article.sourceLabel}), [selectArticle]);

	const renderItem = useCallback(({index, ...rest}) => (
		<NewsCard
			{...rest}
			article={favorites[index]}
			onSelect={handleSelect}
		/>
	), [favorites, handleSelect]);

	return (
		<Panel noCloseButton>
			<Header
				title="My Favorites"
				subtitle={`${favorites.length} saved article${favorites.length !== 1 ? 's' : ''}`}
				slotBefore={
					<Button icon="arrowlargeleft" iconOnly onClick={goBack} tooltipText="Back" />
				}
				slotAfter={
					favorites.length > 0 ? (
						<Button icon="trash" onClick={clearAll}>
							Clear All
						</Button>
					) : null
				}
			/>
			<ViewState
				empty={favorites.length === 0}
				emptyMessage="No favorites saved yet. Press the star icon on any article to save it."
			>
				<VirtualList
					className={css.scroller}
					dataSize={favorites.length}
					itemSize={ITEM_SIZE}
					itemRenderer={renderItem}
					spacing={8}
				/>
			</ViewState>
		</Panel>
	);
};

export default FavoritesView;
