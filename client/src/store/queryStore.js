import { create } from "zustand"

const useQueryStore = create((set) => ({
    search: '',
    selectedCategory: 'All',

    setSearch: (query)=>set({search: query}),
    setSelectedCategory: (category)=>set({selectedCategory: category}),

    resetFilters: ()=>set({search: '', selectedCategory: 'All'})
}));

export default useQueryStore;