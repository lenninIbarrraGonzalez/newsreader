import {useState, useCallback} from 'react';
import PropTypes from 'prop-types';
import {Header, Panel} from '@enact/sandstone/Panels';
import Scroller from '@enact/sandstone/Scroller';
import Image from '@enact/sandstone/Image';
import BodyText from '@enact/sandstone/BodyText';
import Button from '@enact/sandstone/Button';
import LS2Request from '@enact/webos/LS2Request';
import FavoriteButton from '../components/FavoriteButton/FavoriteButton';
import TeleprompterScroller from '../components/TeleprompterScroller/TeleprompterScroller';
import {fetchArticleText} from '../services/articleFetcher';
import css from './Views.module.less';

const openUrl = (url) => {
	if (window.PalmSystem) {
		new LS2Request().send({
			service: 'luna://com.webos.applicationManager',
			method: 'launch',
			parameters: {id: 'com.webos.app.browser', params: {target: url}},
			onSuccess: () => {},
			onFailure: () => {}
		});
	} else {
		window.open(url, '_blank');
	}
};

const DetailView = ({article, source, favs, onBack}) => {
	const [teleprompter, setTeleprompter] = useState(false);
	const [teleprompterText, setTeleprompterText] = useState('');
	const [loadingText, setLoadingText] = useState(false);
	const {addFavorite, removeFavorite, isFavorite} = favs || {};

	const handleOpenTeleprompter = useCallback(async () => {
		setTeleprompter(true);
		setLoadingText(true);
		const fetched = await fetchArticleText(article.link);
		setTeleprompterText(fetched || article.description || '');
		setLoadingText(false);
	}, [article]);

	const handleCloseTeleprompter = useCallback(() => {
		setTeleprompter(false);
		setTeleprompterText('');
	}, []);
	const handleOpenLink = useCallback(() => {
		if (article) openUrl(article.link);
	}, [article]);

	const fav = isFavorite ? isFavorite(article?.link, source?.id) : false;

	const handleToggleFav = useCallback(() => {
		if (fav) {
			if (removeFavorite) removeFavorite(`${source?.id}::${article?.link}`);
		} else {
			if (addFavorite) addFavorite(article, source?.id, source?.label);
		}
	}, [fav, removeFavorite, addFavorite, source, article]);

	if (!article) {
		return (
			<Panel noCloseButton>
				<Header
					title="Article"
					slotBefore={<Button icon="arrowlargeleft" iconOnly onClick={onBack} tooltipText="Back" />}
				/>
				<BodyText>No article selected.</BodyText>
			</Panel>
		);
	}


	return (
		<Panel noCloseButton>
			<Header
				title={article.title}
				slotBefore={
					<Button icon="arrowlargeleft" iconOnly onClick={onBack} tooltipText="Back" />
				}
				slotAfter={
					<FavoriteButton isFav={fav} onToggle={handleToggleFav} />
				}
			/>
			<Scroller className={css.detailScroller}>
				{article.imageUrl && (
					<Image
						className={css.detailImage}
						src={article.imageUrl}
						alt={article.title}
					/>
				)}
				<BodyText className={css.detailMeta}>
					{source?.label} &mdash; {article.pubDate}
				</BodyText>
				<BodyText className={css.detailDescription}>
					{article.description}
				</BodyText>
				<div className={css.detailActions}>
					<Button icon="playcircle" onClick={handleOpenTeleprompter}>
						Teleprompter Mode
					</Button>
					<Button icon="link" onClick={handleOpenLink}>
						Open Article
					</Button>
				</div>
			</Scroller>
			{teleprompter && (
				<TeleprompterScroller onExit={handleCloseTeleprompter}>
					<div className={css.teleprompterTitle}>{article.title}</div>
					<div className={css.teleprompterMeta}>{source?.label} &mdash; {article.pubDate}</div>
					<div className={css.teleprompterDivider} />
					{loadingText
						? <div className={css.teleprompterBody}>Loading full article…</div>
						: <div className={css.teleprompterBody}>{teleprompterText}</div>
					}
					{!loadingText && <div className={css.teleprompterEnd}>— Fin del artículo —</div>}
				</TeleprompterScroller>
			)}
		</Panel>
	);
};

DetailView.propTypes = {
	article: PropTypes.shape({
		title: PropTypes.string,
		description: PropTypes.string,
		pubDate: PropTypes.string,
		imageUrl: PropTypes.string,
		link: PropTypes.string,
	}),
	source: PropTypes.shape({
		id: PropTypes.string,
		label: PropTypes.string,
	}),
	favs: PropTypes.shape({
		addFavorite: PropTypes.func,
		removeFavorite: PropTypes.func,
		isFavorite: PropTypes.func,
	}),
	onBack: PropTypes.func.isRequired,
};

export default DetailView;
