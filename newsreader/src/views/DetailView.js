import {useState, useCallback} from 'react';
import {Header, Panel} from '@enact/sandstone/Panels';
import Scroller from '@enact/sandstone/Scroller';
import Image from '@enact/sandstone/Image';
import BodyText from '@enact/sandstone/BodyText';
import Button from '@enact/sandstone/Button';
import FavoriteButton from '../components/FavoriteButton/FavoriteButton';
import TeleprompterScroller from '../components/TeleprompterScroller/TeleprompterScroller';
import {fetchArticleText} from '../services/articleFetcher';
import css from './Views.module.less';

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
		if (article) window.open(article.link, '_blank');
	}, [article]);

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

	const fav = isFavorite ? isFavorite(article.link, source?.id) : false;

	const handleToggleFav = () => {
		if (fav) {
			if (removeFavorite) removeFavorite(`${source?.id}::${article.link}`);
		} else {
			if (addFavorite) addFavorite(article, source?.id, source?.label);
		}
	};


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
						? <div className={css.teleprompterBody}>Cargando artículo completo…</div>
						: <div className={css.teleprompterBody}>{teleprompterText}</div>
					}
					{!loadingText && <div className={css.teleprompterEnd}>— Fin del artículo —</div>}
				</TeleprompterScroller>
			)}
		</Panel>
	);
};

export default DetailView;
