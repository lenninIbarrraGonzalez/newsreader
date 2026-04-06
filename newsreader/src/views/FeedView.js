import {useCallback} from 'react';
import {Header, Panel} from '@enact/sandstone/Panels';
import Scroller from '@enact/sandstone/Scroller';
import Spinner from '@enact/sandstone/Spinner';
import BodyText from '@enact/sandstone/BodyText';
import Button from '@enact/sandstone/Button';
import {useFeed} from '../hooks/useFeed';
import NewsCard from '../components/NewsCard/NewsCard';
import css from './Views.module.less';

const FeedView = ({source, onSelectArticle, onBack}) => {
	const {items, loading, error, reload} = useFeed(source);

	const makeSelectHandler = useCallback((item) => () => onSelectArticle(item, source),
		[onSelectArticle, source]
	);

	return (
		<Panel noCloseButton>
			<Header
				title={source ? source.label : 'News'}
				subtitle={!loading && !error ? `${items.length} articles` : ''}
				slotBefore={
					<Button icon="arrowlargeleft" iconOnly onClick={onBack} tooltipText="Back" />
				}
				slotAfter={
					<Button icon="refresh" iconOnly onClick={reload} tooltipText="Reload" />
				}
			/>
			{loading && <Spinner centered />}
			{error && (
				<div className={css.errorState}>
					<BodyText>Could not load feed: {error}</BodyText>
					<Button onClick={reload}>Try Again</Button>
				</div>
			)}
			{!loading && !error && items.length > 0 && (
				<Scroller className={css.scroller}>
					{items.map((item) => (
						<NewsCard
							key={item.id}
							article={item}
							onSelect={makeSelectHandler(item)}
						/>
					))}
				</Scroller>
			)}
			{!loading && !error && items.length === 0 && (
				<BodyText className={css.emptyState}>No articles found.</BodyText>
			)}
		</Panel>
	);
};

export default FeedView;
