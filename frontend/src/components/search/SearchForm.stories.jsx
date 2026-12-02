// src/components/search/SearchForm.stories.jsx
import React from 'react';
import { SearchProvider } from '../../contexts/SearchContext';
import SearchForm from './SearchForm';

export default {
  title: 'Search/SearchForm',
  component: SearchForm,
  decorators: [
    (Story) => (
      <SearchProvider>
        <Story />
      </SearchProvider>
    )
  ],
  argTypes: {
    searchType: {
      control: 'select',
      options: ['vendor', 'package', 'lpse']
    },
    onSearch: { action: 'searchClicked' }
  }
};

const Template = (args) => <SearchForm {...args} />;

export const VendorSearch = Template.bind({});
VendorSearch.args = {
  searchType: 'vendor'
};

export const PackageSearch = Template.bind({});
PackageSearch.args = {
  searchType: 'package'
};

export const LPSESearch = Template.bind({});
LPSESearch.args = {
  searchType: 'lpse'
};