import React from 'react';
import { View, Input, Text } from '@tarojs/components';
import styles from './index.module.scss';

interface SearchBarProps {
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onSearch?: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, placeholder = '搜索物品名称、型号、位置...', onChange, onSearch }) => {
  return (
    <View className={styles.searchBar}>
      <View className={styles.searchIcon}>🔍</View>
      <Input
        className={styles.searchInput}
        value={value}
        placeholder={placeholder}
        placeholderClass={styles.placeholder}
        onInput={(e) => onChange(e.detail.value)}
        onConfirm={onSearch}
        confirmType="search"
      />
      {value && (
        <View className={styles.clearBtn} onClick={() => onChange('')}>
          ✕
        </View>
      )}
    </View>
  );
};

export default SearchBar;
