import {Component} from 'react';
import ThemeDecorator from '@enact/sandstone/ThemeDecorator';
import Panels from '@enact/sandstone/Panels';
import BodyText from '@enact/sandstone/BodyText';
import Button from '@enact/sandstone/Button';
import {AppProvider, useAppContext} from '../context/AppContext';
import SourcesView from '../views/SourcesView';
import FeedView from '../views/FeedView';
import DetailView from '../views/DetailView';
import FavoritesView from '../views/FavoritesView';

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

const App = () => {
	const {panelIndex, goBack} = useAppContext();

	return (
		<ErrorBoundary>
			<Panels index={panelIndex} onBack={goBack}>
				<SourcesView />
				<FeedView />
				<DetailView />
				<FavoritesView />
			</Panels>
		</ErrorBoundary>
	);
};

const AppWithProvider = () => (
	<AppProvider>
		<App />
	</AppProvider>
);

export default ThemeDecorator(AppWithProvider);
