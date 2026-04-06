import PropTypes from 'prop-types';
import {Header, Panel} from '@enact/sandstone/Panels';
import Scroller from '@enact/sandstone/Scroller';
import Button from '@enact/sandstone/Button';
import BodyText from '@enact/sandstone/BodyText';
import {SOURCES} from '../data/sources';
import SourceItem from '../components/SourceItem/SourceItem';
import css from './Views.module.less';

const SourcesView = ({onSelectSource, onOpenFavorites}) => (
	<Panel>
		<Header
			title="TV News Reader"
			subtitle="Select a news source"
			slotAfter={
				<Button icon="star" onClick={onOpenFavorites}>
					Favorites
				</Button>
			}
		/>
		<Scroller className={css.scroller}>
			{SOURCES.map(source => (
				<SourceItem
					key={source.id}
					source={source}
					onSelect={onSelectSource}
				/>
			))}
			<BodyText className={css.storageNote}>
				Note: Favorites are stored locally and will be lost if the app is uninstalled.
			</BodyText>
		</Scroller>
	</Panel>
);

SourcesView.propTypes = {
	onSelectSource: PropTypes.func.isRequired,
	onOpenFavorites: PropTypes.func.isRequired,
};

export default SourcesView;
