import {useState, useCallback, Component} from 'react';
import ThemeDecorator from '@enact/sandstone/ThemeDecorator';
import Panels from '@enact/sandstone/Panels';
import BodyText from '@enact/sandstone/BodyText';
import Button from '@enact/sandstone/Button';
import SourcesView from '../views/SourcesView';
import FeedView from '../views/FeedView';
import DetailView from '../views/DetailView';
import FavoritesView from '../views/FavoritesView';
import {useFavorites} from '../hooks/useFavorites';

class ErrorBoundary extends Component {
	constructor (props) {
		super(props);
		this.state = {hasError: false, message: ''};
	}

	static getDerivedStateFromError (error) {
		return {hasError: true, message: error.message};
	}

	handleReset = () => {
		this.setState({hasError: false, message: ''});
	};

	render () {
		if (this.state.hasError) {
			return (
				<div style={{padding: '80px', color: '#f0f0f0', textAlign: 'center'}}>
					<BodyText>Something went wrong. Please restart the app.</BodyText>
					<BodyText style={{fontSize: '28px', color: '#888', marginTop: '16px'}}>
						{this.state.message}
					</BodyText>
					<Button onClick={this.handleReset} style={{marginTop: '40px'}}>Try Again</Button>
				</div>
			);
		}
		return this.props.children;
	}
}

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
		<ErrorBoundary>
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
		</ErrorBoundary>
	);
};

export default ThemeDecorator(App);
