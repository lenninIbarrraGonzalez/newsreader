import css from './NewsCard.module.less';

const PLACEHOLDER = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="%23333"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="11">No image</text></svg>';

const NewsCard = ({article, onSelect, style}) => (
	<div className={css.card} style={style} onClick={onSelect} tabIndex={0}>
		<div className={css.thumb}>
			<img
				className={css.img}
				src={article.imageUrl || PLACEHOLDER}
				alt=""
				onError={(e) => { e.target.src = PLACEHOLDER; }}
			/>
		</div>
		<div className={css.info}>
			<div className={css.title}>{article.title}</div>
			<div className={css.desc}>{article.description}</div>
			<div className={css.date}>{article.pubDate}</div>
		</div>
	</div>
);

export default NewsCard;
