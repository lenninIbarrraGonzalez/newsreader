import {useCallback} from 'react';
import Item from '@enact/sandstone/Item';
import css from './SourceItem.module.less';

const CATEGORY_COLORS = {
	World: '#2196f3',
	Tech: '#9c27b0',
	Reddit: '#ff5722',
	Science: '#4caf50',
};

const SourceItem = ({source, onSelect}) => {
	const handleClick = useCallback(() => onSelect(source), [onSelect, source]);

	return (
		<Item
			className={css.sourceItem}
			slotBefore={
				<span
					className={css.badge}
					style={{backgroundColor: CATEGORY_COLORS[source.category] || '#555'}}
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

export default SourceItem;
