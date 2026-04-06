import {useState, useCallback} from 'react';
import ThemeDecorator from '@enact/sandstone/ThemeDecorator';
import Panels from '@enact/sandstone/Panels';
import SourcesView from '../views/SourcesView';
import FeedView from '../views/FeedView';
import DetailView from '../views/DetailView';
import FavoritesView from '../views/FavoritesView';
import {useFavorites} from '../hooks/useFavorites';

const PANEL_SOURCES = 0;
const PANEL_FEED = 1;
const PANEL_DETAIL = 2;
const PANEL_FAVORITES = 3;

const App = () => {
	const [panelIndex, setPanelIndex] = useState(PANEL_SOURCES);
	const [selectedSource, setSelectedSource] = useState(null);
	const [selectedArticle, setSelectedArticle] = useState(null);
	const [articleSource, setArticleSource] = useState(null);
	const favs = useFavorites();

	const handleSelectSource = useCallback((source) => {
		setSelectedSource(source);
		setPanelIndex(PANEL_FEED);
	}, []);

	const handleSelectArticle = useCallback((article, source) => {
		setSelectedArticle(article);
		setArticleSource(source);
		setPanelIndex(PANEL_DETAIL);
	}, []);

	const handleBack = useCallback(() => {
		setPanelIndex(i => Math.max(0, i - 1));
	}, []);

	const handleOpenFavorites = useCallback(() => {
		setPanelIndex(PANEL_FAVORITES);
	}, []);

	return (
		<Panels index={panelIndex} onBack={handleBack}>
			<SourcesView
				onSelectSource={handleSelectSource}
				onOpenFavorites={handleOpenFavorites}
			/>
			<FeedView
				source={selectedSource}
				onSelectArticle={handleSelectArticle}
				onBack={handleBack}
			/>
			<DetailView
				article={selectedArticle}
				source={articleSource}
				favs={favs}
				onBack={handleBack}
			/>
			<FavoritesView
				favs={favs}
				onSelectArticle={handleSelectArticle}
				onBack={handleBack}
			/>
		</Panels>
	);
};

export default ThemeDecorator(App);
