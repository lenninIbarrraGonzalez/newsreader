import {useCallback} from 'react';
import PropTypes from 'prop-types';
import Item from '@enact/sandstone/Item';
import {CATEGORY_COLORS} from '../../constants';
import css from './SourceItem.module.less';

const SourceItem = ({source, onSelect}) => {
	const handleClick = useCallback(() => onSelect(source), [onSelect, source]);

	return (
		<Item
			className={css.sourceItem}
			slotBefore={
				<span
					className={css.badge}
					style={{backgroundColor: CATEGORY_COLORS[source.category] || CATEGORY_COLORS.default}}
				>
					{source.category}
				</span>
			}
			onClick={handleClick}
		>
			{source.label}
		</Item>
	);
};

SourceItem.propTypes = {
	source: PropTypes.shape({
		id: PropTypes.string.isRequired,
		label: PropTypes.string.isRequired,
		category: PropTypes.string.isRequired,
		rawUrl: PropTypes.string.isRequired,
	}).isRequired,
	onSelect: PropTypes.func.isRequired,
};

export default SourceItem;
