import {useState, useCallback} from 'react';
import {Header, Panel} from '@enact/sandstone/Panels';
import Scroller from '@enact/sandstone/Scroller';
import Image from '@enact/sandstone/Image';
import BodyText from '@enact/sandstone/BodyText';
import Button from '@enact/sandstone/Button';
import LS2Request from '@enact/webos/LS2Request';
import {useAppContext} from '../context/AppContext';
import FavoriteButton from '../components/FavoriteButton/FavoriteButton';
import TeleprompterScroller from '../components/TeleprompterScroller/TeleprompterScroller';
import {fetchArticleText} from '../services/articleFetcher';
import {isValidHttpUrl} from '../utils/urlValidator';
import css from './Views.module.less';

const openUrl = (url) => {
	if (!isValidHttpUrl(url)) return;
	if (window.PalmSystem) {
		new LS2Request().send({
			service: 'luna://com.webos.applicationManager',
			method: 'launch',
			parameters: {id: 'com.webos.app.browser', params: {target: url}},
			onSuccess: () => {},
			onFailure: () => {}
		});
	} else {
		window.open(url, '_blank', 'noopener,noreferrer');
	}
};

const DetailView = () => {
	const {selectedArticle: article, articleSource: source, favs, goBack} = useAppContext();
	const [teleprompter, setTeleprompter] = useState(false);
	const [teleprompterText, setTeleprompterText] = useState('');
	const [loadingText, setLoadingText] = useState(false);
	const {addFavorite, removeFavorite, isFavorite, saveError} = favs || {};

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
		if (article && isValidHttpUrl(article.link)) openUrl(article.link);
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
					slotBefore={<Button icon="arrowlargeleft" iconOnly onClick={goBack} tooltipText="Back" />}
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
					<Button icon="arrowlargeleft" iconOnly onClick={goBack} tooltipText="Back" />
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
				{saveError && (
					<BodyText className={css.storageError}>{saveError}</BodyText>
				)}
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
					{!loadingText && <div className={css.teleprompterEnd}>— End of article —</div>}
				</TeleprompterScroller>
			)}
		</Panel>
	);
};

export default DetailView;
