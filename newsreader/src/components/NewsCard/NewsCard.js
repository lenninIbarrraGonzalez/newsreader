import {memo, useCallback} from 'react';
import PropTypes from 'prop-types';
import Spottable from '@enact/spotlight/Spottable';
import css from './NewsCard.module.less';

const PLACEHOLDER = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="%23333"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="11">No image</text></svg>';

const SpottableDiv = Spottable('div');

const handleImgError = (e) => { e.target.src = PLACEHOLDER; };

const NewsCard = ({article, onSelect, style}) => {
	const handleClick = useCallback(() => onSelect(article), [onSelect, article]);
	return (
		<SpottableDiv className={css.card} style={style} onClick={handleClick}>
			<div className={css.thumb}>
				<img
					className={css.img}
					src={article.imageUrl || PLACEHOLDER}
					alt=""
					loading="lazy"
					onError={handleImgError}
				/>
			</div>
			<div className={css.info}>
				<div className={css.title}>{article.title}</div>
				<div className={css.desc}>{article.description}</div>
				<div className={css.date}>{article.pubDate}</div>
			</div>
		</SpottableDiv>
	);
};

NewsCard.propTypes = {
	article: PropTypes.shape({
		title: PropTypes.string,
		description: PropTypes.string,
		pubDate: PropTypes.string,
		imageUrl: PropTypes.string,
		link: PropTypes.string,
	}).isRequired,
	onSelect: PropTypes.func.isRequired,
	style: PropTypes.object,
};

export default memo(NewsCard);
