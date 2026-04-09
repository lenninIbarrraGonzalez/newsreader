import {useCallback} from 'react';
import {Header, Panel} from '@enact/sandstone/Panels';
import VirtualList from '@enact/sandstone/VirtualList';
import Button from '@enact/sandstone/Button';
import {useAppContext} from '../context/AppContext';
import {useFeed} from '../hooks/useFeed';
import NewsCard from '../components/NewsCard/NewsCard';
import ViewState from '../components/ViewState/ViewState';
import {ITEM_SIZE} from '../constants';
import css from './Views.module.less';

const FeedView = () => {
	const {selectedSource, selectArticle, goBack} = useAppContext();
	const {items, loading, error, reload} = useFeed(selectedSource);

	const handleSelect = useCallback((article) => selectArticle(article, selectedSource), [selectArticle, selectedSource]);

	const renderItem = useCallback(({index, ...rest}) => (
		<NewsCard
			{...rest}
			article={items[index]}
			onSelect={handleSelect}
		/>
	), [items, handleSelect]);

	return (
		<Panel noCloseButton>
			<Header
				title={selectedSource ? selectedSource.label : 'News'}
				subtitle={!loading && !error ? `${items.length} articles` : ''}
				slotBefore={
					<Button icon="arrowlargeleft" iconOnly onClick={goBack} tooltipText="Back" />
				}
				slotAfter={
					<Button icon="refresh" iconOnly onClick={reload} tooltipText="Reload" />
				}
			/>
			<ViewState
				loading={loading}
				error={error}
				empty={!loading && !error && items.length === 0}
				emptyMessage="No articles found."
				onRetry={reload}
			>
				<VirtualList
					className={css.scroller}
					dataSize={items.length}
					itemSize={ITEM_SIZE}
					itemRenderer={renderItem}
					spacing={8}
				/>
			</ViewState>
		</Panel>
	);
};

export default FeedView;
