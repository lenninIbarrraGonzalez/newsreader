import {createContext, useContext, useReducer, useCallback} from 'react';
import PropTypes from 'prop-types';
import {PANELS} from '../constants';
import {useFavorites} from '../hooks/useFavorites';

const initialState = {
	panelIndex: PANELS.SOURCES,
	navigationHistory: [],
	selectedSource: null,
	selectedArticle: null,
	articleSource: null,
};

function appReducer (state, action) {
	switch (action.type) {
		case 'SELECT_SOURCE':
			return {
				...state,
				navigationHistory: [...state.navigationHistory, state.panelIndex].slice(-10),
				selectedSource: action.source,
				panelIndex: PANELS.FEED,
			};
		case 'SELECT_ARTICLE':
			return {
				...state,
				navigationHistory: [...state.navigationHistory, state.panelIndex].slice(-10),
				selectedArticle: action.article,
				articleSource: action.source,
				panelIndex: PANELS.DETAIL,
			};
		case 'OPEN_FAVORITES':
			return {
				...state,
				navigationHistory: [...state.navigationHistory, state.panelIndex].slice(-10),
				panelIndex: PANELS.FAVORITES,
			};
		case 'GO_BACK': {
			const history = state.navigationHistory;
			const previous = history.length > 0 ? history[history.length - 1] : PANELS.SOURCES;
			return {
				...state,
				navigationHistory: history.slice(0, -1),
				panelIndex: previous,
			};
		}
		default:
			return state;
	}
}

const AppContext = createContext(null);

export function AppProvider ({children}) {
	const [state, dispatch] = useReducer(appReducer, initialState);
	const favs = useFavorites();

	const selectSource = useCallback(
		(source) => dispatch({type: 'SELECT_SOURCE', source}),
		[]
	);
	const selectArticle = useCallback(
		(article, source) => dispatch({type: 'SELECT_ARTICLE', article, source}),
		[]
	);
	const openFavorites = useCallback(
		() => dispatch({type: 'OPEN_FAVORITES'}),
		[]
	);
	const goBack = useCallback(
		() => dispatch({type: 'GO_BACK'}),
		[]
	);

	return (
		<AppContext.Provider value={{
			panelIndex: state.panelIndex,
			selectedSource: state.selectedSource,
			selectedArticle: state.selectedArticle,
			articleSource: state.articleSource,
			selectSource,
			selectArticle,
			openFavorites,
			goBack,
			favs,
		}}>
			{children}
		</AppContext.Provider>
	);
}

AppProvider.propTypes = {
	children: PropTypes.node.isRequired,
};

export function useAppContext () {
	const ctx = useContext(AppContext);
	if (!ctx) throw new Error('useAppContext must be used within AppProvider');
	return ctx;
}
